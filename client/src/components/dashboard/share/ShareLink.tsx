"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { FaArrowUpRightFromSquare, FaCheck, FaQrcode, FaRegCopy } from "react-icons/fa6";
import styles from "./ShareLink.module.scss";

export function ShareLink({ username, onShowQr }: { username: string; onShowQr: () => void }) {
  const t = useTranslations("Dashboard.share");
  const [copied, setCopied] = useState(false);

  const path = `/users/${username}`;
  // The dashboard renders this only in the browser, after the user has been fetched.
  const cardUrl = `${window.location.origin}${path}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(cardUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard is unavailable (e.g. insecure context)
    }
  }

  return (
    <div className={styles.box}>
      <div className={styles.info}>
        <span className={styles.label}>{t("title")}</span>
        <span className={styles.url}>{cardUrl.replace(/^https?:\/\//, "")}</span>
      </div>

      <div className={styles.actions}>
        <button type="button" className={`${styles.action} ${styles.primary}`} onClick={handleCopy}>
          {copied ? <FaCheck /> : <FaRegCopy />}
          {copied ? t("copied") : t("copy")}
        </button>
        <button type="button" className={styles.action} onClick={onShowQr}>
          <FaQrcode /> {t("showQr")}
        </button>
        <Link href={path} target="_blank" className={styles.action}>
          {t("open")} <FaArrowUpRightFromSquare />
        </Link>
      </div>
    </div>
  );
}
