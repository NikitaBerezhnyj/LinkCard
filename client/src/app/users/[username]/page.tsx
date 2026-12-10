import { PublicCard } from "@/components/card/PublicCard/PublicCard";
import { getPublicUser } from "@/services/publicUserServices";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export default async function PublicCardPage({
  params
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = await getPublicUser(username);

  if (!user) {
    notFound();
  }

  const isAuthenticated = Boolean((await cookies()).get("refreshToken")?.value);
  const cardUrl = `${process.env.ORIGIN_WEBSITE}/users/${username}`;

  return <PublicCard user={user} cardUrl={cardUrl} withHeader showCta={!isAuthenticated} />;
}
