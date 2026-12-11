"use client";

import { Button } from "@/components/ui/Button/Button";
import { Panel } from "@/components/ui/Panel/Panel";
import { TextField } from "@/components/ui/TextField/TextField";
import { ForgotPasswordFormValues, forgotPasswordSchema } from "@/schemas/forgotPasswordSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useForgotPassword } from "../../hooks/auth/useForgotPassword";
import styles from "./AuthForm.module.scss";
import { useApiError } from "@/hooks/useApiError";
import { useValidationError } from "@/hooks/useValidationError";

export function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ForgotPasswordFormValues>({ resolver: zodResolver(forgotPasswordSchema) });
  const forgotPassword = useForgotPassword();
  const apiError = useApiError();
  const errText = useValidationError();
  const t = useTranslations("Auth.forgot");
  const tAuth = useTranslations("Auth");

  if (forgotPassword.isSuccess) {
    return (
      <Panel
        level={1}
        title={t("sentTitle")}
        footer={<Link href="/login">{tAuth("backToLogin")}</Link>}
      >
        <p className={styles.success}>{t("sentText")}</p>
      </Panel>
    );
  }

  return (
    <Panel
      level={1}
      title={t("title")}
      description={t("subtitle")}
      footer={<Link href="/login">{tAuth("backToLogin")}</Link>}
    >
      <form
        className={styles.form}
        onSubmit={handleSubmit(values => forgotPassword.mutate(values))}
      >
        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={tAuth("email")}
          placeholder="you@example.com"
          error={errText(errors.email?.message)}
          {...register("email")}
        />
        {forgotPassword.isError && (
          <p className={styles.formError}>{apiError(forgotPassword.error)}</p>
        )}
        <Button type="submit" fullWidth disabled={forgotPassword.isPending}>
          {forgotPassword.isPending ? t("pending") : t("submit")}
        </Button>
      </form>
    </Panel>
  );
}
