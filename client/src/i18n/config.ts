export const locales = ["en", "uk", "es", "fr"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  uk: "Українська",
  es: "Español",
  fr: "Français"
};

export const LOCALE_SHORT_LABELS: Record<Locale, string> = {
  uk: "UA",
  en: "EN",
  es: "ES",
  fr: "FR"
};
