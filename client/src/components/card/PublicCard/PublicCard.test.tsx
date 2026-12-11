// @vitest-environment jsdom
import { IUser } from "@/types/user";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it } from "vitest";
import messages from "../../../../locales/en.json";
import { PublicCard } from "./PublicCard";

const user: IUser = {
  id: "1",
  username: "olena",
  email: "olena@example.com",
  createdAt: "2026-01-01",
  links: [],
  styles: {
    font: "fira",
    accentColor: "#12211c",
    cardColor: "#ffffff",
    layout: "draft",
    background: { type: "color", color: "#bfd8cc" }
  }
};

function show(card: IUser = user) {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <PublicCard user={card} cardUrl="https://linkcard.app/users/olena" />
    </NextIntlClientProvider>
  );
}

const face = (button: string) => screen.getByRole("button", { name: button }).closest("[inert]");

afterEach(cleanup);

it("keeps the hidden side of the card out of reach", async () => {
  show();
  expect(face("Back to card")).not.toBeNull();
  expect(face("Show QR code")).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Show QR code" }));

  expect(face("Show QR code")).not.toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Back to card" }));
});
