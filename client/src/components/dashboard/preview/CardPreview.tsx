"use client";

import { PublicCard } from "@/components/card/PublicCard/PublicCard";
import { CardQr } from "@/components/card/CardQr/CardQr";
import { Dialog } from "@/components/ui/Dialog/Dialog";
import { IconButton } from "@/components/ui/IconButton/IconButton";
import { useDraftStore } from "@/stores/draftStore";
import { IUser } from "@/types/user";
import { applyDrafts } from "@/utils/applyDrafts";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import { FaXmark } from "react-icons/fa6";
import styles from "./CardPreview.module.scss";

const openAsModal = (dialog: HTMLDialogElement | null) => dialog?.showModal();

// The dashboard renders these only in the browser, after the user has been fetched.
const cardUrl = (user: IUser) => `${window.location.origin}/users/${user.username}`;

export function CardPreview({ user }: { user: IUser }) {
  const drafts = useDraftStore();

  return <PublicCard user={applyDrafts(user, drafts)} cardUrl={cardUrl(user)} />;
}

function TitledDialog({
  title,
  className,
  onClose,
  children
}: {
  title: string;
  className?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const t = useTranslations("Dashboard.preview");

  return (
    <Dialog
      ref={openAsModal}
      className={`${styles.dialog} ${className ?? ""}`}
      onClose={onClose}
      aria-label={title}
    >
      <form method="dialog" className={styles.bar}>
        <span>{title}</span>
        <IconButton type="submit" aria-label={t("close")}>
          <FaXmark />
        </IconButton>
      </form>
      {children}
    </Dialog>
  );
}

export function CardPreviewDialog({ user, onClose }: { user: IUser; onClose: () => void }) {
  const t = useTranslations("Dashboard.preview");

  return (
    <TitledDialog title={t("title")} className={styles.preview} onClose={onClose}>
      <div className={styles.stage}>
        <CardPreview user={user} />
      </div>
    </TitledDialog>
  );
}

export function QrDialog({ user, onClose }: { user: IUser; onClose: () => void }) {
  const t = useTranslations("Dashboard.share");

  return (
    <TitledDialog title={t("showQr")} onClose={onClose}>
      <div className={styles.qr}>
        <CardQr value={cardUrl(user)} />
      </div>
    </TitledDialog>
  );
}
