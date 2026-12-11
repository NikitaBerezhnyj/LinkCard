import { expect, it } from "vitest";
import { getInitials } from "./cardName";

it.each([
  ["Max Doodle", "MD"],
  ["Андрій Мельник", "АМ"],
  ["olena.dev", "OL"],
  ["🎧 DJ", "🎧D"]
])("takes the initials of %s", (name, initials) => {
  expect(getInitials(name)).toBe(initials);
});
