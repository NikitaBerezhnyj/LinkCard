import "@/styles/globals.scss";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Caveat,
  Fira_Sans_Condensed,
  JetBrains_Mono,
  Manrope,
  Piazzolla,
  Rubik,
  Unbounded
} from "next/font/google";
import { Providers } from "./providers";

const fira = Fira_Sans_Condensed({
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-fira",
  display: "swap"
});

const piazzolla = Piazzolla({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-piazzolla",
  display: "swap"
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-manrope",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-jetbrains-mono",
  display: "swap"
});

const unbounded = Unbounded({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-unbounded",
  display: "swap"
});

const caveat = Caveat({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-caveat",
  display: "swap"
});

const rubik = Rubik({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-rubik",
  display: "swap"
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta");

  return {
    title: { template: "%s · LinkCard", default: "LinkCard" },
    description: t("description")
  };
}

const fontVariables = [
  piazzolla.variable,
  manrope.variable,
  fira.variable,
  jetbrainsMono.variable,
  unbounded.variable,
  caveat.variable,
  rubik.variable
].join(" ");

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <NextIntlClientProvider>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
