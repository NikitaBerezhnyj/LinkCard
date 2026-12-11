"use client";

import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";
import { keepOfflineCard } from "@/utils/offlineCard";
import { useLocale } from "next-intl";
import { useEffect } from "react";

export function KeepOwnCard({ username }: { username: string }) {
  const locale = useLocale();
  const { data: user } = useCurrentUser();
  const isOwner = user?.username === username;

  useEffect(() => {
    if (isOwner) keepOfflineCard(username);
  }, [isOwner, username, locale]);

  return null;
}
