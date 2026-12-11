import { PublicCard } from "@/components/card/PublicCard/PublicCard";
import { IUserStyles } from "@/types/styles";
import { IUser } from "@/types/user";
import { getTranslations } from "next-intl/server";
import styles from "./PreviewSection.module.scss";

const demoStyles: IUserStyles = {
  font: "fira",
  accentColor: "#12211c",
  cardColor: "#ffffff",
  background: {
    type: "color",
    color: "#bfd8cc"
  }
};

export async function PreviewSection() {
  const t = await getTranslations("Landing.preview");

  const demoUser: IUser = {
    id: "demo",
    username: "TestUser123",
    email: "demo@linkcard.app",
    bio: t("demoBio"),
    createdAt: new Date().toISOString(),
    links: [
      { id: "1", title: t("demoPortfolio"), url: "https://example.com", order: 0 },
      { id: "2", title: "GitHub", url: "https://github.com", order: 1 },
      { id: "3", title: "Telegram", url: "https://t.me", order: 2 }
    ],
    styles: demoStyles
  };

  return (
    <section className={styles.section} aria-labelledby="preview-title">
      <div className={styles.inner}>
        <div className={styles.text}>
          <span className={styles.eyebrow}>{t("eyebrow")}</span>
          <h2 id="preview-title" className={styles.title}>
            {t("title")}
          </h2>
          <p className={styles.subtitle}>{t("subtitle")}</p>
        </div>
        <div className={styles.cardWrapper}>
          <PublicCard
            user={demoUser}
            cardUrl="https://linkcard.app/users/TestUser123"
            className={styles.previewCard}
          />
        </div>
      </div>
    </section>
  );
}
