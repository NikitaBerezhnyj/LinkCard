import { expect, test } from "@playwright/test";
import { dashboard, signUp } from "./helpers";

test("the site can be installed and shows a styled page when the connection is lost", async ({
  page,
  context,
  request
}) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons) {
    expect((await request.get(icon.src)).ok()).toBe(true);
  }

  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto("/privacy");

  await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(191, 216, 204)");
});

test("the owner can still show the card and its QR code without a connection", async ({
  page,
  context
}) => {
  const { username } = await signUp(page);
  await page.goto("/dashboard");
  await expect(dashboard(page)).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() =>
      page.evaluate(
        async () =>
          (await caches.has("card-v1")) && (await (await caches.open("card-v1")).keys()).length > 3
      )
    )
    .toBe(true);

  await context.setOffline(true);
  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Show my card" }).click();

  await expect(page.getByRole("heading", { name: username })).toBeVisible();
  await page.getByRole("button", { name: "Show QR code" }).click();
  await expect(page.getByRole("img", { name: "QR code of the card" })).toBeVisible();
});

test("opening the own card is enough to keep it for offline use", async ({ page, context }) => {
  const { username } = await signUp(page);
  await page.goto(`/users/${username}`);
  await expect(page.getByRole("heading", { name: username })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() =>
      page.evaluate(
        async () =>
          (await caches.has("card-v1")) && (await (await caches.open("card-v1")).keys()).length > 3
      )
    )
    .toBe(true);

  await context.setOffline(true);
  await page.goto("/privacy");
  await page.getByRole("link", { name: "Show my card" }).click();

  await expect(page.getByRole("heading", { name: username })).toBeVisible();
});
