"use client";

import { DeleteAccountSection } from "@/components/dashboard/account/DeleteAccountSection";
import { LinksSection } from "@/components/dashboard/links/LinksSection";
import { ProfileSection } from "@/components/dashboard/profile/ProfileSection";
import { ShareLink } from "@/components/dashboard/share/ShareLink";
import { StylesSection } from "@/components/dashboard/styles/StylesSection";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { useTranslations } from "next-intl";
import styles from "./dashboard-page.module.scss";

export default function DashboardPage() {
  const t = useTranslations("Dashboard.intro");
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading || !user) {
    return null;
  }

  return (
    <>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>{t("eyebrow")}</p>
        <h1 className={styles.title}>{t("title")}</h1>
        <p className={styles.subtitle}>{t("subtitle")}</p>
      </div>

      <div className={styles.sections}>
        <ShareLink username={user.username} />
        <ProfileSection user={user} />
        <LinksSection user={user} />
        <StylesSection user={user} />
        <DeleteAccountSection />
      </div>
    </>
  );
}
