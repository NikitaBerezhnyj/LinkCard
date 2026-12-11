"use client";

import { Button } from "@/components/ui/Button/Button";
import { Dialog } from "@/components/ui/Dialog/Dialog";
import { Panel } from "@/components/ui/Panel/Panel";
import { useDeleteAccount } from "@/hooks/dashboard/useDeleteAccount";
import { useApiError } from "@/hooks/useApiError";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import styles from "./DeleteAccountSection.module.scss";

export function DeleteAccountSection() {
  const t = useTranslations("Dashboard.account");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteAccount = useDeleteAccount();
  const apiError = useApiError();

  return (
    <Panel pageTitle title={t("title")} description={t("description")}>
      <Button
        type="button"
        variant="ghost"
        className={styles.trigger}
        onClick={() => dialogRef.current?.showModal()}
      >
        {t("delete")}
      </Button>

      <Dialog ref={dialogRef} className={styles.dialog} aria-labelledby="delete-account-title">
        <h2 id="delete-account-title">{t("confirmTitle")}</h2>
        <p>{t("confirmText")}</p>
        {deleteAccount.isError && (
          <p className={styles.error} role="alert">
            {apiError(deleteAccount.error)}
          </p>
        )}
        <form method="dialog" className={styles.actions}>
          <Button variant="ghost" autoFocus>
            {t("cancel")}
          </Button>
          <Button
            type="button"
            className={styles.confirm}
            onClick={() => deleteAccount.mutate()}
            disabled={deleteAccount.isPending || deleteAccount.isSuccess}
          >
            {t("delete")}
          </Button>
        </form>
      </Dialog>
    </Panel>
  );
}
