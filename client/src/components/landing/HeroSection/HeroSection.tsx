import { getTranslations } from "next-intl/server";
import { AuthCta } from "../AuthCta/AuthCta";
import styles from "./HeroSection.module.scss";

export async function HeroSection() {
  const t = await getTranslations("Landing.hero");

  return (
    <section className={styles.section} aria-labelledby="hero-title">
      <h1 id="hero-title" className={styles.title}>
        {t("title")}
      </h1>
      <p className={styles.subtitle}>{t("subtitle")}</p>
      <AuthCta />
      <a href="#find" className={styles.find}>
        {t("find")}
      </a>
    </section>
  );
}
