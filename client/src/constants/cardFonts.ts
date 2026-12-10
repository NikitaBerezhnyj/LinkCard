export const CARD_FONT_OPTIONS = [
  {
    value: "var(--font-manrope), sans-serif",
    id: "manrope",
    name: "Manrope",
    previewFamily: "var(--font-manrope), sans-serif"
  },
  {
    value: "var(--font-piazzolla), serif",
    id: "piazzolla",
    name: "Piazzolla",
    previewFamily: "var(--font-piazzolla), serif"
  },
  {
    value: "var(--font-jetbrains-mono), monospace",
    id: "jetbrains",
    name: "JetBrains Mono",
    previewFamily: "var(--font-jetbrains-mono), monospace"
  },
  {
    value: "var(--font-unbounded), sans-serif",
    id: "unbounded",
    name: "Unbounded",
    previewFamily: "var(--font-unbounded), sans-serif"
  },
  {
    value: "var(--font-caveat), cursive",
    id: "caveat",
    name: "Caveat",
    previewFamily: "var(--font-caveat), cursive"
  },
  {
    value: "var(--font-rubik), sans-serif",
    id: "rubik",
    name: "Rubik",
    previewFamily: "var(--font-rubik), sans-serif"
  }
] as const;

export const DEFAULT_CARD_FONT: string = CARD_FONT_OPTIONS[0].value;
