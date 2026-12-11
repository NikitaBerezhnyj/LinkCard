import { ReactNode } from "react";
import styles from "./Panel.module.scss";

interface PanelProps {
  title: string;
  level?: 1 | 2;
  description?: string;
  hint?: string;
  footer?: ReactNode;
  children?: ReactNode;
}

export function Panel({ title, level = 2, description, hint, footer, children }: PanelProps) {
  const Heading = level === 1 ? "h1" : "h2";

  return (
    <section className={`${styles.panel} ${level === 1 ? styles.standalone : ""}`}>
      <header className={styles.header}>
        <Heading className={styles.title}>{title}</Heading>
        {description && <p className={styles.description}>{description}</p>}
      </header>

      {children && <div className={styles.body}>{children}</div>}

      {footer && (
        <footer className={styles.footer}>
          {hint && <span className={styles.hint}>{hint}</span>}
          <div className={styles.actions}>{footer}</div>
        </footer>
      )}
    </section>
  );
}
