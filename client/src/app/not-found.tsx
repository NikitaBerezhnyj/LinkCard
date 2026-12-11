import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { AuthCta } from "@/components/landing/AuthCta/AuthCta";
import { AppHeader } from "@/components/ui/AppHeader/AppHeader";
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
      <AppHeader>
        <AuthCta variant="header" />
      </AppHeader>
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
