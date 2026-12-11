"use client";

import { Button } from "@/components/ui/Button/Button";
import { useResendConfirmation } from "@/hooks/auth/useResendConfirmation";
import { useApiError } from "@/hooks/useApiError";
import { useTranslations } from "next-intl";
import styles from "./AuthForm.module.scss";

export function ResendConfirmation({ email }: { email: string }) {
  const t = useTranslations("Auth.resend");
  const resend = useResendConfirmation();
  const apiError = useApiError();

  if (resend.isSuccess) return <p className={styles.success}>{t("done")}</p>;

  return (
    <>
      {resend.isError && <p className={styles.formError}>{apiError(resend.error)}</p>}
      <Button
        type="button"
        variant="ghost"
        fullWidth
        disabled={resend.isPending}
        onClick={() => resend.mutate(email)}
      >
        {resend.isPending ? t("pending") : t("action")}
      </Button>
    </>
  );
}
