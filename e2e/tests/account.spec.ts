import { expect, test } from "@playwright/test";
import { dashboard, logIn, newAccount, PASSWORD, signUp } from "./helpers";

test("register, stay signed in after a reload, log out and log in again", async ({ page }) => {
  const { username, email } = newAccount();

  await page.goto("/register");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(dashboard(page)).toBeVisible();

  await page.reload();
  await expect(dashboard(page)).toBeVisible();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?from=/);

  await logIn(page, email);
  await expect(dashboard(page)).toBeVisible();
});

test("reset a forgotten password from the email", async ({ page, context }) => {
  const { email } = await signUp(page);
  await context.clearCookies({ name: "refreshToken" });

  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();

  const mailpit = "http://mailpit:8025/api/v1";
  let id = "";
  await expect
    .poll(async () => {
      const found = await (await page.request.get(`${mailpit}/search?query=to:${email}`)).json();
      id = found.messages[0]?.ID ?? "";
      return id;
    })
    .not.toBe("");
  const message = await (await page.request.get(`${mailpit}/message/${id}`)).json();
  const link = /href="(http:\/\/localhost\/reset-password\/[^"]+)"/.exec(message.HTML)?.[1];

  await page.goto(link!);
  await expect(page.getByLabel("Email")).toHaveValue(email);
  await page.getByLabel("New password", { exact: true }).fill("N3w-password!");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page).toHaveURL("/login");

  await logIn(page, email, "N3w-password!");
  await expect(dashboard(page)).toBeVisible();
});

test("delete the account and its card", async ({ page }) => {
  const { username } = await signUp(page);
  await page.goto("/dashboard/settings");

  await page.getByRole("button", { name: "Delete account" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete account" }).click();
  await expect(page).toHaveURL("/");

  await page.goto(`/users/${username}`);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});
