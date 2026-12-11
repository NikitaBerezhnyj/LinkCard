import { hslToHex, hexToHsl } from "./color";

export interface IPalette {
  background: string;
  cardColor: string;
  accentColor: string;
}

export function buildPalettes(base: string): IPalette[] {
  const [h, s] = hexToHsl(base);
  const color = (turn: number, saturation: number, lightness: number) =>
    hslToHex(h + turn, saturation, lightness);

  return [
    { background: color(0, s * 0.5, 0.85), cardColor: "#ffffff", accentColor: color(0, s, 0.28) },
    {
      background: color(0, s * 0.5, 0.08),
      cardColor: color(0, s * 0.35, 0.14),
      accentColor: color(0, Math.max(s, 0.5), 0.65)
    },
    { background: color(180, s * 0.6, 0.8), cardColor: "#ffffff", accentColor: color(0, s, 0.35) },
    {
      background: color(120, s * 0.6, 0.28),
      cardColor: color(240, s * 0.5, 0.95),
      accentColor: color(0, s, 0.35)
    }
  ];
}
