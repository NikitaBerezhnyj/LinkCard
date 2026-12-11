import { getTranslations } from "next-intl/server";
import styles from "./HowItWorksSection.module.scss";

const steps = ["account", "setup", "share"] as const;

export async function HowItWorksSection() {
  const t = await getTranslations("Landing.howItWorks");

  return (
    <section className={styles.section} aria-labelledby="how-title">
      <h2 id="how-title" className={styles.title}>
        {t("title")}
      </h2>
      <ol className={styles.steps}>
        {steps.map((key, index) => (
          <li key={key} className={styles.step}>
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <h3 className={styles.stepTitle}>{t(`steps.${key}.title`)}</h3>
            <p className={styles.stepText}>{t(`steps.${key}.description`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
