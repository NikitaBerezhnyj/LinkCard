import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { SiteHeader } from "@/components/ui/AppHeader/SiteHeader";
import { Panel } from "@/components/ui/Panel/Panel";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import styles from "./(auth)/auth-layout.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");
  return { title: t("title") };
}

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <Panel level={1} title={t("title")} description={t("text")}>
          <ButtonLink href="/" fullWidth>
            {t("home")}
          </ButtonLink>
        </Panel>
      </main>
    </div>
  );
}
