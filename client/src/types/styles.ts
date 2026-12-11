import { ICardFont } from "@/constants/cardFonts";

export type ICardLayout = "draft" | "office" | "comic" | "party" | "midnight" | "neon";

export type IBackgroundType = "color" | "gradient" | "image";

export interface IBackground {
  type: IBackgroundType;
  color?: string;
  gradientColor?: string;
  image?: string;
}

export interface IUserStyles {
  font: ICardFont;
  accentColor: string;
  cardColor: string;
  layout: ICardLayout;
  background: IBackground;
}
