"use client";

import { Panel } from "@/components/ui/Panel/Panel";
import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { useConfirmEmail } from "@/hooks/auth/useConfirmEmail";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import styles from "./AuthForm.module.scss";

export function ConfirmEmail({ token, id, email }: { token: string; id: string; email: string }) {
  const t = useTranslations("Auth.confirm");
  const confirm = useConfirmEmail();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    confirm.mutate({ token, id, email });
  }, [confirm, token, id, email]);

  const login = (
    <ButtonLink href="/login" fullWidth>
      {t("login")}
    </ButtonLink>
  );

  if (confirm.isError) {
    return (
      <Panel level={1} title={t("failedTitle")} footer={login}>
        <p className={styles.formError}>{t("failedText")}</p>
      </Panel>
    );
  }

  if (confirm.isSuccess && !confirm.data.accessToken) {
    return (
      <Panel level={1} title={t("doneTitle")} footer={login}>
        <p className={styles.success}>{t("doneText")}</p>
      </Panel>
    );
  }

  return <Panel level={1} title={t("pendingTitle")} />;
}
