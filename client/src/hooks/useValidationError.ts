"use client";

import { useTranslations } from "next-intl";

export function useValidationError() {
  const t = useTranslations("Validation");

  return (message?: string) => {
    if (!message) return undefined;
    return t.has(message as never) ? t(message as never) : message;
  };
}
