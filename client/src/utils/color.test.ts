import { expect, it } from "vitest";
import { contrastRatio, hexToHsl, hslToHex, shade, textColorOn } from "./color";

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
  ["#ffffff", "#000000"],
  ["#f6f1e6", "#000000"],
  ["#ff0000", "#000000"],
  ["#2c5f4a", "#ffffff"],
  ["#000000", "#ffffff"]
])("writes on %s in %s", (surface, text) => {
  expect(textColorOn(surface)).toBe(text);
});

it("keeps text readable on any solid color", () => {
  const digits = "0123456789abcdef";
  let worst = Infinity;

  for (const r of digits)
    for (const g of digits)
      for (const b of digits) {
        const surface = `#${r}${g}${b}`;
        worst = Math.min(worst, contrastRatio(surface, textColorOn(surface)));
      }

  expect(worst).toBeGreaterThanOrEqual(4.5);
});

it.each(["#ff0000", "#00ff00", "#0000ff", "#bfd8cc", "#17141f", "#808080"])(
  "round-trips %s through HSL",
  color => {
    expect(hslToHex(...hexToHsl(color))).toBe(color);
  }
);
