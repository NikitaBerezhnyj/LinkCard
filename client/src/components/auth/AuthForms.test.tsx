// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { NextIntlClientProvider } from "next-intl";
import { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockServer } from "@/test/server";
import messages from "../../../locales/en.json";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const server = mockServer();
afterEach(() => {
  cleanup();
  push.mockClear();
});

function show(form: ReactNode) {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale="en" messages={messages}>
        {form}
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
  return userEvent.setup();
}

async function fill(user: ReturnType<typeof userEvent.setup>, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) {
    await user.type(screen.getByLabelText(label, { selector: "input" }), value);
  }
}

const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const credentials = { Email: "alice@example.com", Password: "Passw0rd!" };

describe("LoginForm", () => {
  it("explains empty fields without calling the API", async () => {
    const user = show(<LoginForm />);

    await user.click(button(messages.Auth.login.submit));

    expect(await screen.findByText(messages.Validation.emailInvalid)).toBeTruthy();
    expect(screen.getByText(messages.Validation.passwordRequired)).toBeTruthy();
  });

  it("blocks the button while signing in, then opens the dashboard", async () => {
    server.use(
      http.post("*/api/auth/login", async () => {
        await delay(50);
        return HttpResponse.json({ accessToken: "token" });
      })
    );
    const user = show(<LoginForm />);

    await fill(user, credentials);
    await user.click(button(messages.Auth.login.submit));

    await waitFor(() => expect(button(messages.Auth.login.pending).disabled).toBe(true));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
  });

  it("shows the translated reason of a refusal", async () => {
    server.use(
      http.post("*/api/auth/login", () =>
        HttpResponse.json({ message: "InvalidCredentials" }, { status: 401 })
      )
    );
    const user = show(<LoginForm />);

    await fill(user, credentials);
    await user.click(button(messages.Auth.login.submit));

    expect(await screen.findByText(messages.Errors.InvalidCredentials)).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
  });

  it("offers to send the link again while the email is not confirmed", async () => {
    server.use(
      http.post("*/api/auth/login", () =>
        HttpResponse.json({ message: "EmailNotConfirmed" }, { status: 401 })
      ),
      http.post("*/api/auth/resend-confirmation", async ({ request }) => {
        expect(await request.json()).toEqual({ email: credentials.Email });
        return HttpResponse.json({});
      })
    );
    const user = show(<LoginForm />);

    await fill(user, credentials);
    await user.click(button(messages.Auth.login.submit));
    expect(await screen.findByText(messages.Errors.EmailNotConfirmed)).toBeTruthy();
    await user.click(button(messages.Auth.resend.action));

    expect(await screen.findByText(messages.Auth.resend.done)).toBeTruthy();
  });
});

describe("RegisterForm", () => {
  const account = { [messages.Auth.register.username]: "alice", ...credentials };

  it("explains a weak password", async () => {
    const user = show(<RegisterForm />);

    await fill(user, { ...account, Password: "password" });
    await user.click(button(messages.Auth.register.submit));

    expect(await screen.findByText(messages.Validation.passwordUpper)).toBeTruthy();
  });

  it("shows that the username is taken", async () => {
    server.use(
      http.post("*/api/auth/register", () =>
        HttpResponse.json({ errors: ["DuplicateUserName"] }, { status: 400 })
      )
    );
    const user = show(<RegisterForm />);

    await fill(user, account);
    await user.click(button(messages.Auth.register.submit));

    expect(await screen.findByText(messages.Errors.DuplicateUserName)).toBeTruthy();
  });

  it("asks to check the inbox instead of opening the dashboard", async () => {
    server.use(http.post("*/api/auth/register", () => HttpResponse.json({}, { status: 202 })));
    const user = show(<RegisterForm />);

    await fill(user, account);
    await user.click(button(messages.Auth.register.submit));

    expect(await screen.findByRole("heading", { name: messages.Auth.verify.title })).toBeTruthy();
    expect(screen.getByText(/alice@example\.com/)).toBeTruthy();
    expect(push).not.toHaveBeenCalled();
  });
});
