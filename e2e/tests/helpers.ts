import { expect, Page } from "@playwright/test";

export const PASSWORD = "Passw0rd!";

export function newAccount() {
  const username = `e2e${Math.random().toString(36).slice(2, 10)}`;
  return { username, email: `${username}@example.com` };
}

// Registers through the app's own route, which also signs the page in.
export async function signUp(page: Page) {
  const account = newAccount();
  const response = await page.request.post("/api/auth/register", {
    data: { ...account, password: PASSWORD }
  });
  expect(response.ok()).toBeTruthy();
  return account;
}

export async function logIn(page: Page, email: string, password = PASSWORD) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

export const dashboard = (page: Page) => page.getByRole("heading", { name: "Links", exact: true, level: 1 });
