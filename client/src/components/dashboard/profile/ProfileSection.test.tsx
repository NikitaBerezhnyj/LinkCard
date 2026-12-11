// @vitest-environment jsdom
import { mockServer } from "@/test/server";
import { IUser } from "@/types/user";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it } from "vitest";
import messages from "../../../../locales/en.json";
import { ProfileSection } from "./ProfileSection";

const user = {
  id: "1",
  username: "olena",
  email: "olena@example.com",
  bio: "Old bio",
  links: [],
  styles: { font: "fira" }
} as unknown as IUser;

const server = mockServer();
afterEach(cleanup);

it("sends an emptied bio so the server clears it", async () => {
  let body: unknown;
  server.use(
    http.patch("*/users/me", async ({ request }) => {
      body = await request.json();
      return HttpResponse.json({ ...user, bio: "" });
    })
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <ProfileSection user={user} />
      </NextIntlClientProvider>
    </QueryClientProvider>
  );

  await userEvent.clear(screen.getByLabelText("About you"));
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

  await waitFor(() => expect(body).toMatchObject({ bio: "" }));
});
