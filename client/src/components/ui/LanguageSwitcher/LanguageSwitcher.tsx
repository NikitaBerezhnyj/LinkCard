"use client";

import { setLocale } from "@/i18n/actions";
import { LOCALE_SHORT_LABELS, Locale, locales } from "@/i18n/config";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useId, useTransition } from "react";
import styles from "./LanguageSwitcher.module.scss";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("Common");
  const router = useRouter();
  const menuId = useId();
  const [isPending, startTransition] = useTransition();

  function select(next: Locale) {
    if (next === locale) return;
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        popoverTarget={menuId}
        disabled={isPending}
        aria-label={`${t("language")}: ${LOCALE_SHORT_LABELS[locale]}`}
      >
        {LOCALE_SHORT_LABELS[locale]}
      </button>
      <div id={menuId} popover="auto" className={styles.menu}>
        {locales.map(l => (
          <button
            key={l}
            type="button"
            className={styles.option}
            popoverTarget={menuId}
            popoverTargetAction="hide"
            aria-current={l === locale || undefined}
            onClick={() => select(l)}
          >
            {LOCALE_SHORT_LABELS[l]}
          </button>
        ))}
      </div>
    </>
  );
}
