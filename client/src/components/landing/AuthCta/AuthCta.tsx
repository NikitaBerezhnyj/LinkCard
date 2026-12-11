"use client";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { useTranslations } from "next-intl";
import styles from "./AuthCta.module.scss";

export function AuthCta() {
  const t = useTranslations("Landing.auth");
  const { data: user, isLoading } = useCurrentUser();
  const isAuthenticated = !isLoading && !!user;

  if (isAuthenticated) {
    return (
      <div className={styles.wrapper}>
        <ButtonLink href="/dashboard">{t("goToDashboard")}</ButtonLink>
        <ButtonLink href={`/users/${user.username}`} variant="ghost">
          {t("myCard")}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <ButtonLink href="/register">{t("createCard")}</ButtonLink>
      <ButtonLink href="/login" variant="ghost">
        {t("login")}
      </ButtonLink>
    </div>
  );
}
