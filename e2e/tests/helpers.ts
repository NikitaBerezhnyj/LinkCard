import { expect, Page } from "@playwright/test";

export const PASSWORD = "Passw0rd!";

export function newAccount() {
  const username = `e2e${Math.random().toString(36).slice(2, 10)}`;
  return { username, email: `${username}@example.com` };
}

const mailpit = "http://mailpit:8025/api/v1";

// The link in the newest email to this address that points at the given page.
export async function emailedLink(page: Page, email: string, path: string) {
  let link = "";
  await expect
    .poll(async () => {
      const found = await (await page.request.get(`${mailpit}/search?query=to:${email}`)).json();
      for (const { ID } of found.messages) {
        const message = await (await page.request.get(`${mailpit}/message/${ID}`)).json();
        const match = new RegExp(`href="(http://localhost${path}/[^"]+)"`).exec(message.HTML);
        if (match) link = match[1].replaceAll("&amp;", "&");
        if (link) break;
      }
      return link;
    })
    .not.toBe("");
  return link;
}

// Registers and follows the emailed link, which also signs the page in.
export async function signUp(page: Page) {
  const account = newAccount();
  const response = await page.request.post("/api/auth/register", {
    data: { ...account, password: PASSWORD }
  });
  expect(response.ok()).toBeTruthy();

  const link = new URL(await emailedLink(page, account.email, "/confirm-email"));
  const confirmed = await page.request.post(
    `/api/auth/confirm-email/${link.pathname.split("/").pop()}`,
    {
      data: { id: link.searchParams.get("id"), email: link.searchParams.get("email") }
    }
  );
  expect(confirmed.ok()).toBeTruthy();
  return account;
}

export async function logIn(page: Page, email: string, password = PASSWORD) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

export const dashboard = (page: Page) =>
  page.getByRole("heading", { name: "Links", exact: true, level: 1 });
