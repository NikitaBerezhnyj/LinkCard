"use client";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { useTranslations } from "next-intl";
import styles from "./AuthCta.module.scss";

interface AuthCtaProps {
  variant?: "hero" | "final";
}

const BUTTON_VARIANTS = {
  hero: { primary: "primary", secondary: "ghost" },
  final: { primary: "invertedPrimary", secondary: "invertedGhost" }
} as const;

export function AuthCta({ variant = "hero" }: AuthCtaProps) {
  const t = useTranslations("Landing.auth");
  const { data: user, isLoading } = useCurrentUser();
  const isAuthenticated = !isLoading && !!user;

  const buttons = BUTTON_VARIANTS[variant];

  if (isAuthenticated) {
    return (
      <div className={`${styles.wrapper} ${styles[variant]}`}>
        <ButtonLink href="/dashboard" variant={buttons.primary}>
          {t("goToDashboard")}
        </ButtonLink>
        <ButtonLink href={`/users/${user.username}`} variant={buttons.secondary}>
          {t("myCard")}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className={`${styles.wrapper} ${styles[variant]}`}>
      <ButtonLink href="/register" variant={buttons.primary}>
        {t("createCard")}
      </ButtonLink>
      <ButtonLink href="/login" variant={buttons.secondary}>
        {t("login")}
      </ButtonLink>
    </div>
  );
}
