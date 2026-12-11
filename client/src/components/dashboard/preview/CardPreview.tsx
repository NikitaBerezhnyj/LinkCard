"use client";

import { PublicCard } from "@/components/card/PublicCard/PublicCard";
import { Dialog } from "@/components/ui/Dialog/Dialog";
import { IconButton } from "@/components/ui/IconButton/IconButton";
import { useDraftStore } from "@/stores/draftStore";
import { IUser } from "@/types/user";
import { applyDrafts } from "@/utils/applyDrafts";
import { useTranslations } from "next-intl";
import { FaXmark } from "react-icons/fa6";
import styles from "./CardPreview.module.scss";

const openAsModal = (dialog: HTMLDialogElement | null) => dialog?.showModal();

export function CardPreview({ user, flipped }: { user: IUser; flipped?: boolean }) {
  const drafts = useDraftStore();

  return (
    <PublicCard
      user={applyDrafts(user, drafts)}
      // The dashboard renders this only in the browser, after the user has been fetched.
      cardUrl={`${window.location.origin}/users/${user.username}`}
      defaultFlipped={flipped}
    />
  );
}

export function CardPreviewDialog({
  user,
  flipped,
  onClose
}: {
  user: IUser;
  flipped: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("Dashboard.preview");

  return (
    <Dialog ref={openAsModal} className={styles.dialog} onClose={onClose} aria-label={t("title")}>
      <form method="dialog" className={styles.bar}>
        <span>{t("title")}</span>
        <IconButton type="submit" aria-label={t("close")}>
          <FaXmark />
        </IconButton>
      </form>
      <div className={styles.stage}>
        <CardPreview user={user} flipped={flipped} />
      </div>
    </Dialog>
  );
}
