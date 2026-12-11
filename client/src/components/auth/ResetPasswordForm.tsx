"use client";

import { Button } from "@/components/ui/Button/Button";
import { Panel } from "@/components/ui/Panel/Panel";
import { TextField } from "@/components/ui/TextField/TextField";
import { ResetPasswordFormValues, resetPasswordSchema } from "@/schemas/resetPasswordSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useResetPassword } from "../../hooks/auth/useResetPassword";
import styles from "./AuthForm.module.scss";
import { useApiError } from "@/hooks/useApiError";
import { useValidationError } from "@/hooks/useValidationError";

export function ResetPasswordForm({ token, email }: { token: string; email?: string }) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email }
  });
  const resetPassword = useResetPassword(token);
  const apiError = useApiError();
  const errText = useValidationError();
  const t = useTranslations("Auth.reset");
  const tAuth = useTranslations("Auth");
  const tCommon = useTranslations("Common");

  return (
    <Panel
      level={1}
      title={t("title")}
      description={t("subtitle")}
      footer={<Link href="/login">{tAuth("backToLogin")}</Link>}
    >
      <form className={styles.form} onSubmit={handleSubmit(values => resetPassword.mutate(values))}>
        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={tAuth("email")}
          placeholder="you@example.com"
          error={errText(errors.email?.message)}
          {...register("email")}
        />
        <TextField
          id="newPassword"
          type="password"
          autoComplete="new-password"
          label={t("title")}
          placeholder="••••••••"
          error={errText(errors.newPassword?.message)}
          {...register("newPassword")}
        />
        {resetPassword.isError && (
          <p className={styles.formError}>{apiError(resetPassword.error)}</p>
        )}
        <Button type="submit" fullWidth disabled={resetPassword.isPending}>
          {resetPassword.isPending ? tCommon("saving") : t("submit")}
        </Button>
      </form>
    </Panel>
  );
}
