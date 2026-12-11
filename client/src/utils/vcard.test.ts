import { IUser } from "@/types/user";
import { expect, it } from "vitest";
import { buildVCard } from "./vcard";

const link = (url: string) => ({ id: url, title: "Link", url, order: 0 });

const user = {
  username: "olena",
  displayName: "Koval, Olena; PE",
  links: [
    link("mailto:olena%2Bwork@example.com?subject=Hi"),
    link("tel:+380501234567"),
    link("https://example.com")
  ]
} as IUser;

it("holds the name, the mail and phone links and the card address", () => {
  expect(buildVCard(user, "https://linkcard.app/users/olena").split("\r\n")).toEqual([
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:;Koval\\, Olena\\; PE;;;",
    "FN:Koval\\, Olena\\; PE",
    "EMAIL:olena+work@example.com",
    "TEL:+380501234567",
    "URL:https://linkcard.app/users/olena",
    "END:VCARD",
    ""
  ]);
});

it("uses the username without a display name", () => {
  expect(buildVCard({ ...user, displayName: " " }, "https://a.example")).toContain("FN:olena\r\n");
});
