import { getTranslations } from "next-intl/server";
import { AuthCta } from "../AuthCta/AuthCta";
import { ExampleCard } from "../ExampleCard/ExampleCard";
import { UserSearch } from "../UserSearch/UserSearch";
import styles from "./HeroSection.module.scss";

export async function HeroSection() {
  const t = await getTranslations("Landing.hero");

  return (
    <section className={styles.section} aria-labelledby="hero-title">
      <div className={styles.intro}>
        <h1 id="hero-title" className={styles.title}>
          {t("title")}
        </h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>
        <AuthCta />
        <UserSearch />
      </div>
      <ExampleCard siteUrl={process.env.ORIGIN_WEBSITE ?? ""} />
    </section>
  );
}
