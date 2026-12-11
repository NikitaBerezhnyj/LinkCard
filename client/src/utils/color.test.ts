import { expect, it } from "vitest";
import { isLightColor, shade } from "./color";

it.each([
  ["#000000", 50, "#808080"],
  ["#ffffff", -50, "#808080"],
  ["#f00", 0, "#ff0000"]
])("shades %s by %i%% to %s", (color, percent, result) => {
  expect(shade(color, percent)).toBe(result);
});

it("falls back to the default accent for an invalid color", () => {
  expect(shade("tomato", 0)).toBe("#12211c");
});

it.each([
  ["#ffffff", true],
  ["#f6f1e6", true],
  ["#000000", false],
  ["#2c5f4a", false]
])("knows whether %s is light", (color, light) => {
  expect(isLightColor(color)).toBe(light);
});
