"use client";

import { useTranslations } from "next-intl";
import { InputHTMLAttributes, forwardRef, useState } from "react";
import { HiEye, HiEyeOff } from "react-icons/hi";
import { Field, fieldErrorProps } from "../Field/Field";
import styles from "./TextField.module.scss";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, id, type = "text", ...rest }, ref) => {
    const t = useTranslations("Common");
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";

    const getInputType = () => {
      if (!isPassword) return type;
      return showPassword ? "text" : "password";
    };

    const inputType = getInputType();

    return (
      <Field id={id} label={label} error={error}>
        <div className={styles.inputWrapper}>
          <input
            id={id}
            ref={ref}
            type={inputType}
            className={`${styles.input} ${error ? styles.inputError : ""} ${
              isPassword ? styles.inputWithIcon : ""
            }`}
            {...fieldErrorProps(id, error)}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              className={styles.toggleButton}
              onClick={() => setShowPassword(prev => !prev)}
              aria-label={showPassword ? t("hidePassword") : t("showPassword")}
            >
              {showPassword ? <HiEyeOff size={20} /> : <HiEye size={20} />}
            </button>
          )}
        </div>
      </Field>
    );
  }
);

TextField.displayName = "TextField";
