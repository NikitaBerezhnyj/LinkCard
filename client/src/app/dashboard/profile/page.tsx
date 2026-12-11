"use client";

import { ProfileSection } from "@/components/dashboard/profile/ProfileSection";
import { useCurrentUser } from "@/hooks/dashboard/useCurrentUser";

export default function ProfilePage() {
  const { data: user } = useCurrentUser();
  return user && <ProfileSection user={user} />;
}
