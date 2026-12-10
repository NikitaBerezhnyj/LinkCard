"use client";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { useTranslations } from "next-intl";
import styles from "./AuthCta.module.scss";

interface AuthCtaProps {
  variant?: "header" | "hero" | "final";
}

const BUTTON_VARIANTS = {
  header: { primary: "primary", secondary: "ghost" },
  hero: { primary: "primary", secondary: "ghost" },
  final: { primary: "invertedPrimary", secondary: "invertedGhost" }
} as const;

export function AuthCta({ variant = "hero" }: AuthCtaProps) {
  const t = useTranslations("Landing.auth");
  const { data: user, isLoading } = useCurrentUser();
  const isAuthenticated = !isLoading && !!user;
  const buttons = BUTTON_VARIANTS[variant];
  const size = variant === "header" ? "sm" : "md";

  if (isAuthenticated) {
    return (
      <div className={`${styles.wrapper} ${styles[variant]}`}>
        <ButtonLink href="/dashboard" variant={buttons.primary} size={size}>
          {t("goToDashboard")}
        </ButtonLink>
        {variant !== "header" && (
          <ButtonLink href={`/users/${user.username}`} variant={buttons.secondary}>
            {t("myCard")}
          </ButtonLink>
        )}
      </div>
    );
  }

  return (
    <div className={`${styles.wrapper} ${styles[variant]}`}>
      <ButtonLink href="/register" variant={buttons.primary} size={size}>
        {t("createCard")}
      </ButtonLink>
      <ButtonLink href="/login" variant={buttons.secondary} size={size}>
        {t("login")}
      </ButtonLink>
    </div>
  );
}
