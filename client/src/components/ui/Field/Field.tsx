import { ReactNode } from "react";
import styles from "./Field.module.scss";

interface FieldProps {
  id?: string;
  label: string;
  error?: string;
  children: ReactNode;
}

export const fieldErrorProps = (id?: string, error?: string) =>
  error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

export function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
