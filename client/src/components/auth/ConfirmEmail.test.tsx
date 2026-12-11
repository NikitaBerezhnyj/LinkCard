// @vitest-environment jsdom
import { mockServer } from "@/test/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it, vi } from "vitest";
import messages from "../../../locales/en.json";
import { ConfirmEmail } from "./ConfirmEmail";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const server = mockServer();
afterEach(() => {
  cleanup();
  replace.mockClear();
});

function show() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <ConfirmEmail token="abc" id="1" email="alice@example.com" />
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}

it("signs the new account in and opens the dashboard", async () => {
  server.use(
    http.post("*/api/auth/confirm-email/abc", async ({ request }) => {
      expect(await request.json()).toEqual({ id: "1", email: "alice@example.com" });
      return HttpResponse.json({ accessToken: "token" });
    })
  );

  show();

  await waitFor(() => expect(replace).toHaveBeenCalledWith("/dashboard"));
});

it("only confirms when the address was already confirmed or is a change", async () => {
  server.use(http.post("*/api/auth/confirm-email/abc", () => HttpResponse.json({})));

  show();

  expect(
    await screen.findByRole("heading", { name: messages.Auth.confirm.doneTitle })
  ).toBeTruthy();
  expect(replace).not.toHaveBeenCalled();
});

it("says that the link did not work", async () => {
  server.use(
    http.post("*/api/auth/confirm-email/abc", () =>
      HttpResponse.json({ errors: ["InvalidToken"] }, { status: 400 })
    )
  );

  show();

  expect(
    await screen.findByRole("heading", { name: messages.Auth.confirm.failedTitle })
  ).toBeTruthy();
});
