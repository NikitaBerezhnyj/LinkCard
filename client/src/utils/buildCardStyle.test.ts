import { describe, expect, it } from "vitest";
import { IUserStyles } from "@/types/styles";
import { buildCardStyle } from "./buildCardStyle";

const base: IUserStyles = {
  font: "piazzolla",
  accentColor: "#000000",
  cardColor: "#ffffff",
  layout: "draft",
  background: { type: "color", color: "#f6f1e6" }
};

describe("buildCardStyle", () => {
  it("uses the background color", () => {
    expect(buildCardStyle(base)).toMatchObject({
      "--card-font-family": "var(--font-piazzolla), serif",
      "--card-accent-contrast": "#ffffff",
      "--page-bg-color": "#f6f1e6",
      "--page-bg-image": "none"
    });
  });

  it("writes light text on a dark card", () => {
    expect(buildCardStyle({ ...base, cardColor: "#17141f" })).toMatchObject({
      "--card-surface": "#17141f",
      "--card-ink": "#ffffff"
    });
  });

  it("builds a gradient around its color", () => {
    const style = buildCardStyle({
      ...base,
      background: { type: "gradient", gradientColor: "#000000" }
    });

    expect(style).toMatchObject({
      "--page-bg-image": "linear-gradient(135deg, #8c8c8c, #000000)"
    });
  });

  it("shows the uploaded image", () => {
    const style = buildCardStyle({
      ...base,
      background: { type: "image", image: "https://example.com/a.png" }
    });

    expect(style).toMatchObject({ "--page-bg-image": "url(https://example.com/a.png)" });
  });

  it.each([
    [{ type: "color", color: "#0b0a0f" }, "#ffffff", "none"],
    [{ type: "color", color: "#ffd23f" }, "#000000", "none"],
    [{ type: "gradient", gradientColor: "#000000" }, "#000000", "none"],
    [{ type: "image", image: "a.png" }, "#ffffff", "0 0 4px #000000, 0 0 2px #000000"]
  ] as const)("keeps text on the page readable over %o", (background, ink, shadow) => {
    expect(buildCardStyle({ ...base, background })).toMatchObject({
      "--page-ink": ink,
      "--page-ink-shadow": shadow
    });
  });

  it("has defaults for a card without styles", () => {
    expect(buildCardStyle(null)).toMatchObject({
      "--card-accent-color": "#12211c",
      "--card-font-family": "var(--font-fira), sans-serif"
    });
  });
});
