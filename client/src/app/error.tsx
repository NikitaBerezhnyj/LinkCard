"use client";

import { Button } from "@/components/ui/Button/Button";
import { AuthCta } from "@/components/landing/AuthCta/AuthCta";
import { AppHeader } from "@/components/ui/AppHeader/AppHeader";
import { Panel } from "@/components/ui/Panel/Panel";
import { useTranslations } from "next-intl";
import styles from "./(auth)/auth-layout.module.scss";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("ErrorPage");

  return (
    <div className={styles.page}>
      <AppHeader>
        <AuthCta variant="header" />
      </AppHeader>
      <main className={styles.main}>
        <Panel level={1} title={t("title")} description={t("text")}>
          <Button type="button" fullWidth onClick={reset}>
            {t("retry")}
          </Button>
        </Panel>
      </main>
    </div>
  );
}
