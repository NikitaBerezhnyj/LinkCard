import { SiteHeader } from "@/components/ui/AppHeader/SiteHeader";
import styles from "./auth-layout.module.scss";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
