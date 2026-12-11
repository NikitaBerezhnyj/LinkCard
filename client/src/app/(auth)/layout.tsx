import { AuthCta } from "@/components/landing/AuthCta/AuthCta";
import { AppHeader } from "@/components/ui/AppHeader/AppHeader";
import styles from "./auth-layout.module.scss";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <AppHeader>
        <AuthCta variant="header" />
      </AppHeader>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
