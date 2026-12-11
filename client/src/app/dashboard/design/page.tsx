"use client";

import { StylesSection } from "@/components/dashboard/styles/StylesSection";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";

export default function DesignPage() {
  const { data: user } = useCurrentUser();
  return user && <StylesSection user={user} />;
}
