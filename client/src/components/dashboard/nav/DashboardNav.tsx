"use client";

import { useDraftStore } from "@/stores/draftStore";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaEye, FaGear, FaLink, FaPalette, FaUser } from "react-icons/fa6";
import styles from "./DashboardNav.module.scss";

const SECTIONS = [
  { id: "links", href: "/dashboard", icon: FaLink },
  { id: "design", href: "/dashboard/design", icon: FaPalette },
  { id: "profile", href: "/dashboard/profile", icon: FaUser },
  { id: "settings", href: "/dashboard/settings", icon: FaGear }
] as const;

export function DashboardNav({ onPreview }: { onPreview: () => void }) {
  const t = useTranslations("Dashboard.nav");
  const pathname = usePathname();
  const unsaved: Record<string, boolean> = {
    links: useDraftStore(state => state.links !== null),
    design: useDraftStore(state => state.styles !== null || state.image !== null),
    profile: useDraftStore(state => state.profile !== null)
  };

  return (
    <nav className={styles.nav} aria-label={t("sections")}>
      {SECTIONS.map(({ id, href, icon: Icon }) => (
        <Link
          key={id}
          href={href}
          className={styles.item}
          aria-current={pathname === href ? "page" : undefined}
        >
          <Icon aria-hidden />
          <span>{t(id)}</span>
          {unsaved[id] && (
            <span className={styles.unsaved}>
              <span className="visually-hidden">{t("unsaved")}</span>
            </span>
          )}
        </Link>
      ))}
      <button type="button" className={`${styles.item} ${styles.preview}`} onClick={onPreview}>
        <FaEye aria-hidden />
        <span>{t("preview")}</span>
      </button>
    </nav>
  );
}
