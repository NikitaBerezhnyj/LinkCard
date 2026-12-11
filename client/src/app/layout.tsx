import "@/styles/globals.scss";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Fira_Sans_Condensed, Piazzolla, Shantell_Sans, Unbounded } from "next/font/google";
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

const shantell = Shantell_Sans({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-shantell",
  display: "swap"
});

const unbounded = Unbounded({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  variable: "--font-unbounded",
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
  fira.variable,
  shantell.variable,
  unbounded.variable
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
