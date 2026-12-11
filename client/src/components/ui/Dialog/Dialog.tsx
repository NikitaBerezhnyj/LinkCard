import { ComponentProps } from "react";
import styles from "./Dialog.module.scss";

export function Dialog({ className = "", ...rest }: ComponentProps<"dialog">) {
  return <dialog className={`${styles.dialog} ${className}`} {...rest} />;
}
