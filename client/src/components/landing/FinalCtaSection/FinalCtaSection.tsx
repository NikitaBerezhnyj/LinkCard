import { getTranslations } from "next-intl/server";
import { AuthCta } from "../AuthCta/AuthCta";
import styles from "./FinalCtaSection.module.scss";

export async function FinalCtaSection() {
  const t = await getTranslations("Landing.finalCta");

  return (
    <section className={styles.section} aria-labelledby="final-cta-title">
      <div className={styles.inner}>
        <h2 id="final-cta-title" className={styles.title}>
          {t("title")}
        </h2>
        <p className={styles.subtitle}>{t("subtitle")}</p>
        <AuthCta variant="final" />
      </div>
    </section>
  );
}
