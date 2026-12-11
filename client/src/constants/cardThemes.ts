import { IUserStyles } from "@/types/styles";

export const CARD_THEMES = [
  {
    layout: "draft",
    font: "fira",
    accentColor: "#12211c",
    cardColor: "#ffffff",
    background: { type: "color", color: "#bfd8cc" }
  },
  {
    layout: "office",
    font: "piazzolla",
    accentColor: "#1e3a5f",
    cardColor: "#ffffff",
    background: { type: "color", color: "#1e2a3a" }
  },
  {
    layout: "comic",
    font: "shantell",
    accentColor: "#2456e6",
    cardColor: "#ffffff",
    background: { type: "color", color: "#ffd23f" }
  },
  {
    layout: "party",
    font: "unbounded",
    accentColor: "#7a1fa2",
    cardColor: "#fff4e0",
    background: { type: "gradient", gradientColor: "#e8336d" }
  },
  {
    layout: "midnight",
    font: "piazzolla",
    accentColor: "#8e1b2e",
    cardColor: "#17141f",
    background: { type: "color", color: "#0b0a0f" }
  },
  {
    layout: "neon",
    font: "unbounded",
    accentColor: "#c6ff3d",
    cardColor: "#101014",
    background: { type: "color", color: "#24055e" }
  }
] as const satisfies readonly IUserStyles[];
