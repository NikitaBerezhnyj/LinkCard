"use client";

import { Button } from "@/components/ui/Button/Button";
import { FormCard } from "@/components/ui/FormCard/FormCard";
import { TextField } from "@/components/ui/TextField/TextField";
import { ResetPasswordFormValues, resetPasswordSchema } from "@/schemas/resetPasswordSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useResetPassword } from "../../hooks/auth/useResetPassword";
import styles from "./AuthForm.module.scss";
import { useApiError } from "@/hooks/useApiError";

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

  return (
    <FormCard title="Новий пароль" subtitle="Придумайте новий пароль для акаунту.">
      <form className={styles.form} onSubmit={handleSubmit(values => resetPassword.mutate(values))}>
        <TextField
          id="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          id="newPassword"
          type="password"
          label="Новий пароль"
          placeholder="••••••••"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        {resetPassword.isError && (
          <p className={styles.formError}>{apiError(resetPassword.error)}</p>
        )}
        <Button type="submit" fullWidth disabled={resetPassword.isPending}>
          {resetPassword.isPending ? "Збереження..." : "Зберегти новий пароль"}
        </Button>
      </form>
    </FormCard>
  );
}
