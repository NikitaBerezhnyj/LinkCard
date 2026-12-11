"use client";

import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import styles from "./CardQr.module.scss";

export function CardQr({ value }: { value: string }) {
  const t = useTranslations("Card");
  const [caption, setCaption] = useState("");

  useEffect(() => {
    const captions = t.raw("qrCaptions") as string[];
    setCaption(captions[Math.floor(Math.random() * captions.length)]);
  }, [t]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.frame}>
        <QRCodeSVG
          aria-label={t("qrAria")}
          value={value}
          size={176}
          bgColor="#ffffff"
          fgColor="#22201b"
          level="M"
        />
      </div>
      <p className={styles.caption}>{caption}</p>
    </div>
  );
}
