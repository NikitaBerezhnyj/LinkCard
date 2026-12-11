import { KeepOwnCard } from "@/components/card/KeepOwnCard";
import { PublicCard } from "@/components/card/PublicCard/PublicCard";
import { Logo } from "@/components/ui/Logo/Logo";
import { getPublicUser } from "@/services/publicUserServices";
import { getCardName } from "@/utils/cardName";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.scss";

export async function generateMetadata({
  params
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const user = await getPublicUser((await params).username);
  return user ? { title: getCardName(user), description: user.bio || undefined } : {};
}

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

  const tCard = await getTranslations("Card");

  const header = (
    <header className={styles.header}>
      <Logo />
      {!isAuthenticated && (
        <Link href="/register" className={styles.cta}>
          {tCard("createOwn")}
        </Link>
      )}
    </header>
  );

  return (
    <main className={styles.page}>
      <PublicCard user={user} cardUrl={cardUrl} header={header} heading="h1" />
      {isAuthenticated && <KeepOwnCard username={user.username} />}
    </main>
  );
}
