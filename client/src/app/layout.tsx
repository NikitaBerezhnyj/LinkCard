import "@/styles/globals.scss";
import { ServiceWorker } from "@/components/ServiceWorker";
import type { Metadata, Viewport } from "next";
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
    metadataBase: new URL(process.env.ORIGIN_WEBSITE ?? "http://localhost"),
    applicationName: "LinkCard",
    title: { template: "%s · LinkCard", default: "LinkCard" },
    description: t("description"),
    appleWebApp: { capable: true, title: "LinkCard" }
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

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
        <ServiceWorker />
      </body>
    </html>
  );
}
