"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaGear, FaLink, FaPalette, FaUser } from "react-icons/fa6";
import styles from "./DashboardNav.module.scss";

const SECTIONS = [
  { id: "links", href: "/dashboard", icon: FaLink },
  { id: "design", href: "/dashboard/design", icon: FaPalette },
  { id: "profile", href: "/dashboard/profile", icon: FaUser },
  { id: "settings", href: "/dashboard/settings", icon: FaGear }
] as const;

export function DashboardNav() {
  const t = useTranslations("Dashboard.nav");
  const pathname = usePathname();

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
        </Link>
      ))}
    </nav>
  );
}
