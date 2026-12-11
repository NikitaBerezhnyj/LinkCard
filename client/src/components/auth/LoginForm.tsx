"use client";

import { Button } from "@/components/ui/Button/Button";
import { Panel } from "@/components/ui/Panel/Panel";
import { TextField } from "@/components/ui/TextField/TextField";
import { LoginFormValues, loginSchema } from "@/schemas/loginSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useLogin } from "../../hooks/auth/useLogin";
import styles from "./AuthForm.module.scss";
import { ResendConfirmation } from "./ResendConfirmation";
import { ApiError } from "@/lib/apiError";
import { useApiError } from "@/hooks/useApiError";
import { useValidationError } from "@/hooks/useValidationError";

export function LoginForm() {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });
  const login = useLogin();
  const apiError = useApiError();
  const errText = useValidationError();
  const t = useTranslations("Auth.login");
  const tAuth = useTranslations("Auth");

  return (
    <Panel
      level={1}
      title={t("title")}
      description={t("subtitle")}
      footer={
        <>
          {t("noAccount")} <Link href="/register">{t("register")}</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit(values => login.mutate(values))}>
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
          id="password"
          type="password"
          autoComplete="current-password"
          label={tAuth("password")}
          placeholder="••••••••"
          error={errText(errors.password?.message)}
          {...register("password")}
        />
        <Link href="/forgot-password" className={styles.forgotLink}>
          {t("forgot")}
        </Link>
        {login.isError && <p className={styles.formError}>{apiError(login.error)}</p>}
        {login.error instanceof ApiError && login.error.data.message === "EmailNotConfirmed" && (
          <ResendConfirmation email={getValues("email")} />
        )}
        <Button type="submit" fullWidth disabled={login.isPending}>
          {login.isPending ? t("pending") : t("submit")}
        </Button>
      </form>
    </Panel>
  );
}
