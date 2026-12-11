"use client";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { useTranslations } from "next-intl";
import styles from "./AuthCta.module.scss";

interface AuthCtaProps {
  variant?: "header" | "hero" | "final";
}

const BUTTON_VARIANTS = {
  hero: { primary: "primary", secondary: "ghost" },
  final: { primary: "invertedPrimary", secondary: "invertedGhost" }
} as const;

export function AuthCta({ variant = "hero" }: AuthCtaProps) {
  const t = useTranslations("Landing.auth");
  const { data: user, isLoading } = useCurrentUser();
  const isAuthenticated = !isLoading && !!user;

  if (isAuthenticated && variant === "header") {
    return (
      <ButtonLink href="/dashboard" size="sm">
        {t("goToDashboard")}
      </ButtonLink>
    );
  }

  const buttons = BUTTON_VARIANTS[variant === "final" ? "final" : "hero"];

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

  if (variant === "header") {
    return (
      <ButtonLink href="/login" variant="ghost" size="sm">
        {t("login")}
      </ButtonLink>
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
