import { ConfirmEmail } from "@/components/auth/ConfirmEmail";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.confirm");
  return { title: t("pendingTitle") };
}

export default async function ConfirmEmailPage({
  params,
  searchParams
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ id?: string; email?: string }>;
}) {
  const [{ token }, { id = "", email = "" }] = await Promise.all([params, searchParams]);
  return <ConfirmEmail token={token} id={id} email={email} />;
}
