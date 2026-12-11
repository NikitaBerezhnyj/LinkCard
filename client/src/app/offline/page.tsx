import { OfflineCard } from "@/components/OfflineCard";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { Panel } from "@/components/ui/Panel/Panel";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import styles from "../(auth)/auth-layout.module.scss";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Offline");
  return { title: t("title"), robots: { index: false } };
}

export default async function OfflinePage() {
  const t = await getTranslations("Offline");

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <Panel level={1} title={t("title")} description={t("text")}>
          <OfflineCard />
          <ButtonLink href="/" variant="ghost" fullWidth>
            {t("retry")}
          </ButtonLink>
        </Panel>
      </main>
    </div>
  );
}
