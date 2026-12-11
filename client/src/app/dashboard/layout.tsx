"use client";

import {
  CardPreview,
  CardPreviewDialog,
  QrDialog
} from "@/components/dashboard/preview/CardPreview";
import { DashboardNav } from "@/components/dashboard/nav/DashboardNav";
import { ShareLink } from "@/components/dashboard/share/ShareLink";
import { AppHeader } from "@/components/ui/AppHeader/AppHeader";
import { IconButton } from "@/components/ui/IconButton/IconButton";
import { useLogout } from "@/hooks/auth/useLogout";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { useAuthStore } from "@/stores/authStore";
import { claimDrafts, resetDrafts } from "@/stores/draftStore";
import { keepOfflineCard } from "@/utils/offlineCard";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaArrowRightFromBracket } from "react-icons/fa6";
import styles from "./dashboard-layout.module.scss";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const t = useTranslations("Common");
  const tNav = useTranslations("Dashboard.nav");
  const logout = useLogout();
  const router = useRouter();
  const clearAuth = useAuthStore(state => state.clearAuth);
  const { data: user, isLoading, isError } = useCurrentUser();

  const [dialog, setDialog] = useState<"preview" | "qr" | null>(null);

  useEffect(() => {
    if (user) claimDrafts(user.id);
  }, [user]);

  useEffect(() => {
    if (user) keepOfflineCard(user.username);
  }, [user, locale]);

  useEffect(() => {
    if (isError) {
      resetDrafts();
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
      <AppHeader nav={<DashboardNav onPreview={() => setDialog("preview")} />}>
        <IconButton
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          aria-label={tNav("logout")}
        >
          <FaArrowRightFromBracket />
        </IconButton>
      </AppHeader>
      <main className={styles.main}>
        <div className={styles.editor}>
          <ShareLink username={user.username} onShowQr={() => setDialog("qr")} />
          {children}
        </div>
        <aside className={styles.preview}>
          <CardPreview user={user} />
        </aside>
      </main>
      {dialog === "preview" && <CardPreviewDialog user={user} onClose={() => setDialog(null)} />}
      {dialog === "qr" && <QrDialog user={user} onClose={() => setDialog(null)} />}
    </div>
  );
}
