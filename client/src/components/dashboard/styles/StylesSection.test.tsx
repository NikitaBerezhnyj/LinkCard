// @vitest-environment jsdom
import { useDraftStore } from "@/stores/draftStore";
import { IUser } from "@/types/user";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, expect, it } from "vitest";
import messages from "../../../../locales/en.json";
import { StylesSection } from "./StylesSection";

const user = {
  styles: {
    layout: "draft",
    font: "fira",
    accentColor: "#12211c",
    cardColor: "#ffffff",
    background: { type: "color", color: "#bfd8cc" }
  }
} as unknown as IUser;

afterEach(() => {
  cleanup();
  useDraftStore.setState({ styles: null });
});

function renderSection() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        <StylesSection user={user} />
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}

it("takes the layout, font and colors from a theme", async () => {
  renderSection();

  await userEvent.click(screen.getByText("Themes"));
  await userEvent.click(screen.getByRole("button", { name: "Neon" }));

  expect(useDraftStore.getState().styles).toMatchObject({
    layout: "neon",
    font: "unbounded",
    accentColor: "#c6ff3d"
  });
});

it("changes only the shape from the shape picker", async () => {
  renderSection();

  await userEvent.click(screen.getByRole("radio", { name: "Comic" }));

  expect(useDraftStore.getState().styles).toEqual({ ...user.styles, layout: "comic" });
});
