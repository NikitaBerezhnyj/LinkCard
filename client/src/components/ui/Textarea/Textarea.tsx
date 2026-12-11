import { TextareaHTMLAttributes, forwardRef } from "react";
import { Field, fieldErrorProps } from "../Field/Field";
import styles from "./Textarea.module.scss";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, ...rest }, ref) => (
    <Field id={id} label={label} error={error}>
      <textarea
        id={id}
        ref={ref}
        className={`${styles.textarea} ${error ? styles.textareaError : ""}`}
        {...fieldErrorProps(id, error)}
        {...rest}
      />
    </Field>
  )
);

Textarea.displayName = "Textarea";
