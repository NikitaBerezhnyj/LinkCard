import { getTranslations } from "next-intl/server";
import { FaBolt, FaImage, FaLink, FaPalette, FaQrcode, FaUserPen } from "react-icons/fa6";
import styles from "./FeaturesSection.module.scss";

const features = [
  { key: "links", Icon: FaLink },
  { key: "style", Icon: FaPalette },
  { key: "qr", Icon: FaQrcode },
  { key: "profile", Icon: FaUserPen },
  { key: "background", Icon: FaImage },
  { key: "fast", Icon: FaBolt }
] as const;

export async function FeaturesSection() {
  const t = await getTranslations("Landing.features");

  return (
    <section id="features" className={styles.section} aria-labelledby="features-title">
      <div className={styles.inner}>
        <span className={styles.eyebrow}>{t("eyebrow")}</span>
        <h2 id="features-title" className={styles.title}>
          {t("title")}
        </h2>
        <div className={styles.grid}>
          {features.map(({ key, Icon }) => (
            <article key={key} className={styles.card}>
              <Icon className={styles.icon} aria-hidden="true" />
              <h3 className={styles.cardTitle}>{t(`items.${key}.title`)}</h3>
              <p className={styles.cardText}>{t(`items.${key}.description`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
