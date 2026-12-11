"use client";

import { PublicCard } from "@/components/card/PublicCard/PublicCard";
import { CARD_THEMES } from "@/constants/cardThemes";
import { IUser } from "@/types/user";
import { useTranslations } from "next-intl";
import { useState } from "react";
import styles from "./ExampleSection.module.scss";

export function ExampleSection({ siteUrl }: { siteUrl: string }) {
  const t = useTranslations("Landing.example");
  const tThemes = useTranslations("Dashboard.themes");
  const [theme, setTheme] = useState<(typeof CARD_THEMES)[number]>(CARD_THEMES[0]);

  const user: IUser = {
    id: "example",
    username: "olena",
    displayName: "Olena Koval",
    email: "olena@example.com",
    bio: t("demoBio"),
    createdAt: "",
    links: [
      { id: "1", title: t("demoPortfolio"), url: "https://example.com", order: 0 },
      { id: "2", title: "GitHub", url: "https://github.com", order: 1 },
      { id: "3", title: "Telegram", url: "https://t.me", order: 2 }
    ],
    styles: theme
  };

  return (
    <section className={styles.section} aria-labelledby="example-title">
      <div className={styles.text}>
        <h2 id="example-title" className={styles.title}>
          {t("title")}
        </h2>
        <p className={styles.description}>{t("description")}</p>
        <fieldset className={styles.themes}>
          <legend className="visually-hidden">{t("themes")}</legend>
          <div className={styles.options}>
            {CARD_THEMES.map(option => (
              <label key={option.layout} className={styles.theme}>
                <input
                  type="radio"
                  name="example-theme"
                  className="visually-hidden"
                  checked={option === theme}
                  onChange={() => setTheme(option)}
                />
                {tThemes(option.layout)}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className={styles.card}>
        <PublicCard user={user} cardUrl={siteUrl} />
      </div>
    </section>
  );
}
