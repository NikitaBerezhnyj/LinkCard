import { getTranslations } from "next-intl/server";
import { AuthCta } from "../AuthCta/AuthCta";
import { ScrollHint } from "../ScrollHint/ScrollHint";
import styles from "./HeroSection.module.scss";

export async function HeroSection() {
  const t = await getTranslations("Landing.hero");

  return (
    <section className={styles.section} aria-labelledby="hero-title">
      <div className={styles.inner}>
        <span className={styles.eyebrowLine} aria-hidden="true" />
        <h1 id="hero-title" className={styles.title}>
          {t("title")}
        </h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>
        <AuthCta variant="hero" />
      </div>
      <ScrollHint targetId="how-it-works" label={t("scrollHint")} ariaLabel={t("scrollAria")} />
    </section>
  );
}
