export const CARD_FONT_OPTIONS = [
  { id: "fira", name: "Fira Sans Condensed", family: "var(--font-fira), sans-serif" },
  { id: "piazzolla", name: "Piazzolla", family: "var(--font-piazzolla), serif" },
  { id: "shantell", name: "Shantell Sans", family: "var(--font-shantell), cursive" },
  { id: "unbounded", name: "Unbounded", family: "var(--font-unbounded), sans-serif" }
] as const;

export type ICardFont = (typeof CARD_FONT_OPTIONS)[number]["id"];

export function getCardFont(id: string | undefined) {
  return CARD_FONT_OPTIONS.find(option => option.id === id) ?? CARD_FONT_OPTIONS[0];
}
