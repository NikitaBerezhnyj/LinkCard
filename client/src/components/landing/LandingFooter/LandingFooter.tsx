import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher/LanguageSwitcher";
import { Logo } from "@/components/ui/Logo/Logo";
import { useTranslations } from "next-intl";
import Link from "next/link";
import styles from "./LandingFooter.module.scss";

export function LandingFooter() {
  const t = useTranslations("Footer");

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.brand}>
          <Logo />
          <p className={styles.tagline}>{t("tagline")}</p>
        </div>
        <div className={styles.aside}>
          <nav className={styles.links} aria-label={t("legalNav")}>
            <Link href="/privacy">{t("privacy")}</Link>
          </nav>
          <LanguageSwitcher />
        </div>
      </div>
      <div className={styles.divider} />
      <p className={styles.copyright}>{t("rights", { year: String(new Date().getFullYear()) })}</p>
    </footer>
  );
}
