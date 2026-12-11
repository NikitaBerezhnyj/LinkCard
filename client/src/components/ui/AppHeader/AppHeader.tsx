import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher/LanguageSwitcher";
import { Logo } from "@/components/ui/Logo/Logo";
import { ReactNode } from "react";
import styles from "./AppHeader.module.scss";

export function AppHeader({ nav, children }: { nav?: ReactNode; children: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Logo />
        {nav}
        <div className={styles.actions}>
          <LanguageSwitcher />
          {children}
        </div>
      </div>
    </header>
  );
}
