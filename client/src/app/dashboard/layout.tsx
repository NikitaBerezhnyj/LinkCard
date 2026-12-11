"use client";

import { AppHeader } from "@/components/ui/AppHeader/AppHeader";
import { IconButton } from "@/components/ui/IconButton/IconButton";
import { useLogout } from "@/hooks/auth/useLogout";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { useAuthStore } from "@/stores/authStore";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FaArrowRightFromBracket } from "react-icons/fa6";
import styles from "./dashboard-layout.module.scss";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Common");
  const tNav = useTranslations("Dashboard.nav");
  const logout = useLogout();
  const router = useRouter();
  const clearAuth = useAuthStore(state => state.clearAuth);
  const { data: user, isLoading, isError } = useCurrentUser();

  useEffect(() => {
    if (isError) {
      clearAuth();
      router.replace("/login");
    }
  }, [isError, clearAuth, router]);

  if (isLoading) {
    return (
      <div className={styles.loading} role="status">
        <span className={styles.spinner} aria-hidden />
        {t("loading")}
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.page}>
      <AppHeader>
        <IconButton
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          aria-label={tNav("logout")}
        >
          <FaArrowRightFromBracket />
        </IconButton>
      </AppHeader>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
