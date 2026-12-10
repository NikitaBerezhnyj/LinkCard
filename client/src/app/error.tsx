"use client";

import { Button } from "@/components/ui/Button/Button";
import { FormCard } from "@/components/ui/FormCard/FormCard";
import { useTranslations } from "next-intl";
import styles from "./(auth)/auth-layout.module.scss";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("ErrorPage");

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <FormCard title={t("title")} subtitle={t("text")}>
          <Button type="button" fullWidth onClick={reset}>
            {t("retry")}
          </Button>
        </FormCard>
      </main>
    </div>
  );
}
