import { getCardFont } from "@/constants/cardFonts";
import { IUserStyles } from "@/types/styles";
import { shade, textColorOn } from "@/utils/color";
import { CSSProperties } from "react";

const DEFAULT_ACCENT = "#12211c";
const DEFAULT_SURFACE = "#ffffff";

export function buildCardStyle(styles: IUserStyles | undefined | null): CSSProperties {
  const accentColor = styles?.accentColor ?? DEFAULT_ACCENT;
  const cardColor = styles?.cardColor ?? DEFAULT_SURFACE;
  const background = styles?.background ?? { type: "color" as const };

  const vars: Record<string, string> = {
    "--card-font-family": getCardFont(styles?.font).family,
    "--card-accent-color": accentColor,
    "--card-accent-contrast": textColorOn(accentColor),
    "--card-surface": cardColor,
    "--card-ink": textColorOn(cardColor),
    "--page-bg-color": accentColor,
    "--page-bg-image": "none"
  };

  if (background.type === "color") {
    vars["--page-bg-color"] = background.color ?? accentColor;
  } else if (background.type === "gradient") {
    const base = background.gradientColor ?? accentColor;
    vars["--page-bg-color"] = shade(base, 55);
    vars["--page-bg-image"] = `linear-gradient(135deg, ${shade(base, 55)}, ${shade(base, -15)})`;
  } else if (background.type === "image" && background.image) {
    vars["--page-bg-image"] = `url(${background.image})`;
  }

  return vars as CSSProperties;
}
