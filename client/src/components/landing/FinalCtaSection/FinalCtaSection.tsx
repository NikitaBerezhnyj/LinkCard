import { getTranslations } from "next-intl/server";
import { AuthCta } from "../AuthCta/AuthCta";
import { UserSearch } from "../UserSearch/UserSearch";
import styles from "./FinalCtaSection.module.scss";

export async function FinalCtaSection() {
  const t = await getTranslations("Landing");

  return (
    <section className={styles.section} aria-labelledby="final-cta-title">
      <div className={styles.cell}>
        <h2 id="final-cta-title" className={styles.title}>
          {t("finalCta.title")}
        </h2>
        <p className={styles.subtitle}>{t("finalCta.subtitle")}</p>
        <AuthCta />
      </div>
      <div id="find" className={styles.cell}>
        <h2 className={styles.title}>{t("search.title")}</h2>
        <p className={styles.subtitle}>{t("search.subtitle")}</p>
        <UserSearch />
      </div>
    </section>
  );
}
