import { AuthCta } from "@/components/landing/AuthCta/AuthCta";
import { AppHeader } from "@/components/ui/AppHeader/AppHeader";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import styles from "./PrivacyPage.module.scss";

const LAST_UPDATED = new Date("2026-12-10");
const CONTACT_EMAIL = "nikita.berezhnyj@gmail.com";

const DATA_ITEMS = ["account", "profile", "links", "settings", "images"] as const;
const PURPOSES = ["account", "security", "card", "settings", "search", "recovery"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Privacy");
  return { title: t("title") };
}

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");
  const format = await getFormatter();
  const date = format.dateTime(LAST_UPDATED, { dateStyle: "long", timeZone: "UTC" });

  return (
    <>
      <AppHeader>
        <AuthCta variant="header" />
      </AppHeader>
      <main className={styles.page}>
        <article className={styles.container}>
          <header className={styles.header}>
            <h1>{t("title")}</h1>

            <p className={styles.updated}>{t("updated", { date })}</p>
          </header>

          <div className={styles.content}>
            <section>
              <h2>{t("general.title")}</h2>
              <p>{t("general.p1")}</p>
              <p>{t("general.p2")}</p>
            </section>

            <section>
              <h2>{t("data.title")}</h2>
              <p>{t("data.intro")}</p>
              <ul>
                {DATA_ITEMS.map(item => (
                  <li key={item}>
                    {t.rich(`data.${item}`, { b: chunks => <strong>{chunks}</strong> })}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2>{t("purpose.title")}</h2>
              <p>{t("purpose.intro")}</p>
              <ul>
                {PURPOSES.map(item => (
                  <li key={item}>{t(`purpose.${item}`)}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2>{t("public.title")}</h2>
              <p>{t("public.p1")}</p>
              <p>{t("public.p2")}</p>
              <p>{t("public.p3")}</p>
            </section>

            <section>
              <h2>{t("storage.title")}</h2>
              <p>{t("storage.p1")}</p>
              <p>{t("storage.p2")}</p>
            </section>

            <section>
              <h2>{t("cookies.title")}</h2>
              <p>{t("cookies.p1")}</p>
              <p>{t("cookies.p2")}</p>
            </section>

            <section>
              <h2>{t("sharing.title")}</h2>
              <p>{t("sharing.p1")}</p>
              <p>{t("sharing.p2")}</p>
            </section>

            <section>
              <h2>{t("deletion.title")}</h2>
              <p>{t("deletion.p1")}</p>
              <p>{t("deletion.p2")}</p>
            </section>

            <section>
              <h2>{t("changes.title")}</h2>
              <p>{t("changes.p1")}</p>
            </section>

            <section>
              <h2>{t("contacts.title")}</h2>
              <p>
                {t.rich("contacts.p1", {
                  address: CONTACT_EMAIL,
                  email: chunks => <a href={`mailto:${CONTACT_EMAIL}`}>{chunks}</a>
                })}
              </p>
            </section>
          </div>
        </article>
      </main>
    </>
  );
}
