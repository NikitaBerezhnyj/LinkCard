import { CARD_THEMES } from "@/constants/cardThemes";
import { expect, it } from "vitest";
import { blendsIntoCard, contrastRatio, fixAccent } from "./color";
import { buildPalettes } from "./palette";

const digits = "0369cf";
const colors = [...digits].flatMap(r =>
  [...digits].flatMap(g => [...digits].map(b => `#${r}${g}${b}`))
);

it("keeps the buttons visible in every palette", () => {
  const blended = colors
    .flatMap(buildPalettes)
    .filter(palette => blendsIntoCard(palette.accentColor, palette.cardColor));

  expect(blended).toEqual([]);
});

it("does not warn about a ready theme", () => {
  const blended = CARD_THEMES.filter(theme => blendsIntoCard(theme.accentColor, theme.cardColor));

  expect(blended).toEqual([]);
});

it("fixes any blending button color to a visible one", () => {
  const stillWeak = colors.flatMap(card =>
    colors.filter(accent => contrastRatio(fixAccent(accent, card), card) < 3)
  );

  expect(stillWeak).toEqual([]);
});
