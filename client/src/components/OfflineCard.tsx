"use client";

import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { findOfflineCard } from "@/utils/offlineCard";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export function OfflineCard() {
  const t = useTranslations("Offline");
  const [path, setPath] = useState<string | null>(null);

  useEffect(() => {
    findOfflineCard().then(setPath);
  }, []);

  return (
    path && (
      <ButtonLink href={path} fullWidth>
        {t("showCard")}
      </ButtonLink>
    )
  );
}
