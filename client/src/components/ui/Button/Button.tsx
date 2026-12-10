import { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.scss";

export interface ButtonStyleProps {
  variant?: "primary" | "ghost" | "invertedPrimary" | "invertedGhost";
  size?: "md" | "sm";
  fullWidth?: boolean;
  className?: string;
}

export function getButtonClassName({
  variant = "primary",
  size = "md",
  fullWidth,
  className
}: ButtonStyleProps) {
  return [
    styles.button,
    styles[variant],
    size === "sm" ? styles.sm : "",
    fullWidth ? styles.fullWidth : "",
    className
  ]
    .filter(Boolean)
    .join(" ");
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonStyleProps {}

export function Button({ variant, size, fullWidth, className, ...rest }: ButtonProps) {
  return (
    <button className={getButtonClassName({ variant, size, fullWidth, className })} {...rest} />
  );
}
