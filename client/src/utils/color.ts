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
