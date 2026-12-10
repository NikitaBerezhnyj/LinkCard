import { getTranslations } from "next-intl/server";
import styles from "./HowItWorksSection.module.scss";

const steps = [
  { key: "account", number: "01" },
  { key: "setup", number: "02" },
  { key: "share", number: "03" }
] as const;

export async function HowItWorksSection() {
  const t = await getTranslations("Landing.howItWorks");

  return (
    <section id="how-it-works" className={styles.section} aria-labelledby="how-title">
      <div className={styles.inner}>
        <span className={styles.eyebrow}>{t("eyebrow")}</span>
        <h2 id="how-title" className={styles.title}>
          {t("title")}
        </h2>
        <ol className={styles.steps}>
          {steps.map(({ key, number }) => (
            <li key={key} className={styles.step}>
              <span className={styles.number}>{number}</span>
              <h3 className={styles.stepTitle}>{t(`steps.${key}.title`)}</h3>
              <p className={styles.stepText}>{t(`steps.${key}.description`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
