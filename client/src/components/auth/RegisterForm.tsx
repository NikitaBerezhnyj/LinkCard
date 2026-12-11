"use client";

import { Button } from "@/components/ui/Button/Button";
import { Panel } from "@/components/ui/Panel/Panel";
import { TextField } from "@/components/ui/TextField/TextField";
import { RegisterFormValues, registerSchema } from "@/schemas/registerSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRegister } from "../../hooks/auth/useRegister";
import styles from "./AuthForm.module.scss";
import { ResendConfirmation } from "./ResendConfirmation";
import { useApiError } from "@/hooks/useApiError";
import { useValidationError } from "@/hooks/useValidationError";

export function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });
  const registerMutation = useRegister();
  const apiError = useApiError();
  const errText = useValidationError();
  const t = useTranslations("Auth.register");
  const tAuth = useTranslations("Auth");

  if (registerMutation.isSuccess) {
    return (
      <Panel
        level={1}
        title={tAuth("verify.title")}
        footer={<Link href="/login">{tAuth("backToLogin")}</Link>}
      >
        <p className={styles.success}>
          {tAuth("verify.text", { email: registerMutation.variables.email })}
        </p>
        <ResendConfirmation email={registerMutation.variables.email} />
      </Panel>
    );
  }

  return (
    <Panel
      level={1}
      title={t("title")}
      description={t("subtitle")}
      footer={
        <>
          <p>
            {t("haveAccount")} <Link href="/login">{t("login")}</Link>
          </p>
        </>
      }
    >
      <form
        className={styles.form}
        onSubmit={handleSubmit(values => registerMutation.mutate(values))}
      >
        <TextField
          id="username"
          autoComplete="username"
          label={t("username")}
          placeholder="yourname"
          error={errText(errors.username?.message)}
          {...register("username")}
        />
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
          autoComplete="new-password"
          label={tAuth("password")}
          placeholder="••••••••"
          error={errText(errors.password?.message)}
          {...register("password")}
        />
        {registerMutation.isError && (
          <p className={styles.formError}>{apiError(registerMutation.error)}</p>
        )}
        <Button type="submit" fullWidth disabled={registerMutation.isPending}>
          {registerMutation.isPending ? t("pending") : t("submit")}
        </Button>

        <p className={styles.consent}>
          {t.rich("consent", {
            link: chunks => (
              <Link href="/privacy" target="_blank">
                {chunks}
              </Link>
            )
          })}
        </p>
      </form>
    </Panel>
  );
}
