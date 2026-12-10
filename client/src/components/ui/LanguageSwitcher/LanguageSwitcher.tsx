"use client";

import { setLocale } from "@/i18n/actions";
import { LOCALE_SHORT_LABELS, Locale, locales } from "@/i18n/config";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { ChangeEvent, useTransition } from "react";
import styles from "./LanguageSwitcher.module.scss";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as Locale;
    if (next === locale) return;
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  return (
    <select
      className={styles.select}
      value={locale}
      onChange={handleChange}
      disabled={isPending}
      aria-label="Language"
    >
      {locales.map(l => (
        <option key={l} value={l}>
          {LOCALE_SHORT_LABELS[l]}
        </option>
      ))}
    </select>
  );
}
