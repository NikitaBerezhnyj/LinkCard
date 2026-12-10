import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { FormCard } from "@/components/ui/FormCard/FormCard";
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
      <main className={styles.main}>
        <FormCard title={t("title")} subtitle={t("text")}>
          <ButtonLink href="/" fullWidth>
            {t("home")}
          </ButtonLink>
        </FormCard>
      </main>
    </div>
  );
}
