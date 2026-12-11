import { ButtonHTMLAttributes } from "react";
import styles from "./IconButton.module.scss";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
}

export function IconButton({ className = "", ...rest }: IconButtonProps) {
  return <button type="button" className={`${styles.button} ${className}`} {...rest} />;
}
