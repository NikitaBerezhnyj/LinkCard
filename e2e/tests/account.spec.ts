import { expect, test } from "@playwright/test";
import { dashboard, emailedLink, logIn, newAccount, PASSWORD, signUp } from "./helpers";

test("register, confirm the email, stay signed in after a reload, log out and log in again", async ({
  page
}) => {
  const { username, email } = newAccount();

  await page.goto("/register");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();

  await page.goto(await emailedLink(page, email, "/confirm-email"));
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

test("log in is refused until the email is confirmed, and the link can be sent again", async ({
  page
}) => {
  const { username, email } = newAccount();
  await page.request.post("/api/auth/register", { data: { username, email, password: PASSWORD } });

  await page.goto("/login");
  await logIn(page, email);
  await expect(page.getByText("Confirm your email first", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Send the link again" }).click();
  await expect(page.getByText("Sent. Check your inbox", { exact: false })).toBeVisible();

  await page.goto(await emailedLink(page, email, "/confirm-email"));
  await expect(dashboard(page)).toBeVisible();
});

test("a changed email replaces the old one only after its link is followed", async ({ page }) => {
  const { email } = await signUp(page);
  const newEmail = newAccount().email;

  await page.goto("/dashboard/profile");
  await page.getByLabel("Email").fill(newEmail);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Follow the link we sent", { exact: false })).toBeVisible();

  await page.goto(await emailedLink(page, newEmail, "/confirm-email"));
  await expect(page.getByRole("heading", { name: "Email confirmed" })).toBeVisible();

  await page.context().clearCookies({ name: "refreshToken" });
  await page.goto("/login");
  await logIn(page, email);
  await expect(page.getByText("Wrong email or password")).toBeVisible();
  await page.getByLabel("Email").fill(newEmail);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(dashboard(page)).toBeVisible();
});

test("reset a forgotten password from the email", async ({ page, context }) => {
  const { email } = await signUp(page);
  await context.clearCookies({ name: "refreshToken" });

  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();

  const link = await emailedLink(page, email, "/reset-password");

  await page.goto(link);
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
