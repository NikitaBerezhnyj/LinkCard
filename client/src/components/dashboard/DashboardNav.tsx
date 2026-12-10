"use client";

import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher/LanguageSwitcher";
import { Logo } from "@/components/ui/Logo/Logo";
import { useLogout } from "@/hooks/auth/useLogout";
import { useTranslations } from "next-intl";
import { FaArrowRightFromBracket } from "react-icons/fa6";
import styles from "./DashboardNav.module.scss";

export function DashboardNav() {
  const t = useTranslations("Dashboard.nav");
  const logout = useLogout();

  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <Logo href="/" />
        <div className={styles.actions}>
          <LanguageSwitcher />
          <button
            type="button"
            className={styles.logoutButton}
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            aria-label={t("logout")}
          >
            <FaArrowRightFromBracket />
          </button>
        </div>
      </div>
    </header>
  );
}
