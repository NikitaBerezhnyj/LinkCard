"use client";

import { ApiError, IErrorBody } from "@/lib/apiError";
import { isAxiosError } from "axios";
import { useTranslations } from "next-intl";
import { useCallback } from "react";

function getResponse(error: unknown) {
  if (isAxiosError<IErrorBody>(error)) return error.response;
  return error instanceof ApiError ? error : undefined;
}

export function useApiError() {
  const t = useTranslations("Errors");

  return useCallback(
    (error: unknown) => {
      const response = getResponse(error);
      const code = Array.isArray(response?.data?.errors)
        ? response.data.errors[0]
        : response?.data?.message;

      if (code && t.has(code as never)) return t(code as never);
      if (response?.status === 429) return t("TooManyRequests");
      if (response?.status === 400) return t("InvalidData");
      return t("Unknown");
    },
    [t]
  );
}
