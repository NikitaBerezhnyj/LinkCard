import type { Locale } from "@/i18n/config";
import en from "../locales/en.json";

declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof en;
  }
}
