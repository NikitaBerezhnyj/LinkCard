const FALLBACK_COLOR = "#12211c";

function hexToRgb(hex: string | undefined | null): [number, number, number] {
  const value = isValidHex(hex) ? hex! : FALLBACK_COLOR;
  const normalized = value.replace("#", "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map(c => c + c)
          .join("")
      : normalized;

  const num = parseInt(expanded, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function isValidHex(hex: string | undefined | null): hex is string {
  return typeof hex === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex);
}

function clamp(value: number): number {
  return Math.min(255, Math.max(0, value));
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map(c => clamp(Math.round(c)).toString(16).padStart(2, "0")).join("");
}

export function shade(hex: string | undefined, percent: number): string {
  const [r, g, b] = hexToRgb(hex);
  const factor = percent / 100;
  const mix = factor > 0 ? [255, 255, 255] : [0, 0, 0];
  const amount = Math.abs(factor);

  return rgbToHex([
    r + (mix[0] - r) * amount,
    g + (mix[1] - g) * amount,
    b + (mix[2] - b) * amount
  ]);
}

function relativeLuminance(hex: string | undefined): number {
  const [r, g, b] = hexToRgb(hex).map(channel => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string | undefined, b: string | undefined): number {
  const [low, high] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

export function textColorOn(hex: string | undefined): "#000000" | "#ffffff" {
  return contrastRatio(hex, "#000000") >= contrastRatio(hex, "#ffffff") ? "#000000" : "#ffffff";
}

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map(channel => channel / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  const lightness = max - delta / 2;
  if (delta === 0) return [0, 0, lightness];

  let sixth = (r - g) / delta + 4;
  if (max === r) sixth = (g - b) / delta;
  else if (max === g) sixth = (b - r) / delta + 2;

  return [sixth * 60, delta / (1 - Math.abs(2 * lightness - 1)), lightness];
}

export function hslToHex(hue: number, saturation: number, lightness: number): string {
  const amount = saturation * Math.min(lightness, 1 - lightness);
  const channel = (n: number) => {
    const k = (n + (((hue % 360) + 360) % 360) / 30) % 12;
    return 255 * (lightness - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return rgbToHex([channel(0), channel(8), channel(4)]);
}

export function blendsIntoCard(accent: string, card: string): boolean {
  return contrastRatio(accent, card) < 1.5;
}

export function fixAccent(accent: string, card: string): string {
  const direction = textColorOn(card) === "#000000" ? -1 : 1;
  let fixed = accent;
  for (let step = 5; step <= 100 && contrastRatio(fixed, card) < 3; step += 5) {
    fixed = shade(accent, direction * step);
  }
  return fixed;
}
