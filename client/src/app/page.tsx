import { FeaturesSection } from "@/components/landing/FeaturesSection/FeaturesSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection/FinalCtaSection";
import { HeroSection } from "@/components/landing/HeroSection/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection/HowItWorksSection";
import { LandingFooter } from "@/components/landing/LandingFooter/LandingFooter";
import { AuthCta } from "@/components/landing/AuthCta/AuthCta";
import { PreviewSection } from "@/components/landing/PreviewSection/PreviewSection";
import { SearchSection } from "@/components/landing/SearchSection/SearchSection";
import { AppHeader } from "@/components/ui/AppHeader/AppHeader";
import type { Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

const siteUrl = process.env.ORIGIN_WEBSITE;

const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  uk: "uk_UA",
  es: "es_ES",
  fr: "fr_FR"
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Landing.meta");

  return {
    title: { absolute: t("title") },
    description: t("description"),
    keywords: t.raw("keywords") as string[],
    alternates: { canonical: siteUrl },
    openGraph: {
      type: "website",
      locale: OG_LOCALES[locale],
      url: siteUrl,
      title: t("title"),
      description: t("ogDescription"),
      siteName: "LinkCard"
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("twitterDescription")
    }
  };
}

export default async function Home() {
  const t = await getTranslations("Landing.meta");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "LinkCard",
    url: siteUrl,
    applicationCategory: "SocialNetworkingApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: t("jsonLdDescription")
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AppHeader>
        <AuthCta variant="header" />
      </AppHeader>
      <main>
        <HeroSection />
        <HowItWorksSection />
        <PreviewSection />
        <SearchSection />
        <FeaturesSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </>
  );
}
