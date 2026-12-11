import { expect, Page, test } from "@playwright/test";
import { text } from "node:stream/consumers";
import { crc32, deflateSync } from "node:zlib";
import { signUp } from "./helpers";

function png(width: number, height: number) {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const size = Buffer.alloc(4);
    const crc = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([size, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, 0x66)]);

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(Array<Buffer>(height).fill(row)))),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

async function chooseImage(page: Page, button: string) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: button }).click();
  await (await chooser).setFiles({ name: "image.png", mimeType: "image/png", buffer: png(600, 400) });
}

test("edit the card, then see it as a visitor", async ({ page, browser }) => {
  const { username } = await signUp(page);
  await page.goto("/dashboard/profile");

  await page.getByLabel("About you").fill(`Written by a test ${"x".repeat(120)}`);
  await page.getByLabel("Display name").fill(`Card of ${username}`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Profile updated")).toBeVisible();

  await chooseImage(page, "Upload photo");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("Photo updated")).toBeVisible();

  await page.getByRole("link", { name: "Links" }).click();
  await page.getByRole("button", { name: "Add link" }).click();
  await page.getByLabel("Title").last().fill("My site");
  await page.getByLabel("Link", { exact: true }).last().fill("example.com");
  await page.getByRole("button", { name: "Save links" }).click();
  await expect(page.getByText("Links saved")).toBeVisible();

  await page.getByRole("link", { name: "Design" }).click();
  await page.getByText("Themes", { exact: true }).click();
  await page.getByRole("button", { name: "Comic" }).click();
  await expect(page.getByRole("radio", { name: "Comic" })).toBeChecked();
  await page.getByRole("radio", { name: "Image" }).click();
  await chooseImage(page, "Choose a background image");
  await page.getByRole("button", { name: "Save styles" }).click();
  await expect(page.getByText("Card style updated")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save styles" })).toBeDisabled();

  const cardUrl = `http://localhost/users/${username}`;
  await page.getByRole("button", { name: "Copy link" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(cardUrl);

  await page.getByRole("button", { name: "Show my QR" }).click();
  await expect(
    page.getByRole("dialog").getByRole("img", { name: "QR code of the card" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  const visitor = await browser.newPage();
  await visitor.goto(cardUrl);
  await expect(visitor.getByRole("heading", { name: `Card of ${username}` })).toBeVisible();
  await expect(visitor.getByText("Written by a test")).toBeVisible();
  await expect(visitor.getByRole("link", { name: "My site" })).toHaveAttribute(
    "href",
    "https://example.com"
  );
  // The images come from storage through Caddy.
  await expect(visitor.getByRole("img", { name: `Card of ${username}` })).toHaveJSProperty(
    "naturalWidth",
    512
  );
  const background = await visitor.evaluate(async () => {
    const element = document.querySelector<HTMLElement>('[style*="/linkcard/backgrounds/"]');
    const url = /url\(([^)]+)\)/.exec(element?.style.getPropertyValue("--page-bg-image") ?? "")?.[1];
    return url ? (await fetch(url)).status : null;
  });
  expect(background).toBe(200);
  const download = visitor.waitForEvent("download");
  await visitor.getByRole("link", { name: "Save contact" }).click();
  expect((await download).suggestedFilename()).toBe(`${username}.vcf`);
  expect(await text(await (await download).createReadStream())).toContain(`FN:Card of ${username}`);

  await visitor.setViewportSize({ width: 320, height: 568 });
  expect(
    await visitor.getByText("Written by a test").evaluate(bio => bio.scrollWidth - bio.clientWidth)
  ).toBe(0);
  await visitor.close();
});

test("keep an unsaved draft while switching sections", async ({ page }) => {
  await signUp(page);
  await page.goto("/dashboard/profile");

  await page.getByLabel("About you").fill("Not saved yet");
  await expect(page.getByRole("complementary").getByText("Not saved yet")).toBeVisible();
  await page.getByRole("link", { name: "Links" }).click();
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByLabel("About you")).toHaveValue("Not saved yet");

  const warning = page.waitForEvent("dialog");
  await page.close({ runBeforeUnload: true });
  expect((await warning).type()).toBe("beforeunload");
});

test("find a card from the landing page", async ({ page }) => {
  const { username } = await signUp(page);

  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search users" }).fill(username);
  await page.getByRole("button", { name: username }).click();

  await expect(page).toHaveURL(`/users/${username}`);
  await expect(page.getByRole("heading", { name: username })).toBeVisible();
});

for (const path of ["/no-such-page", "/users/nobody-here"]) {
  test(`${path} shows the not found page`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });
}
