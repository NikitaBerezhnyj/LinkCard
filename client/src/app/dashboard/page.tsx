"use client";

import { LinksSection } from "@/components/dashboard/links/LinksSection";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";

export default function LinksPage() {
  const { data: user } = useCurrentUser();
  return user && <LinksSection user={user} />;
}
