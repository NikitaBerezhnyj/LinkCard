import { RegisterForm } from "@/components/auth/RegisterForm";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.register");
  return { title: t("title") };
}

export default function RegisterPage() {
  return <RegisterForm />;
}
