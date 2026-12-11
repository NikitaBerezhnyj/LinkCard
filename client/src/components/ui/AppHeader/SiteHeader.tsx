import { ButtonLink } from "@/components/ui/Button/ButtonLink";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { AppHeader } from "./AppHeader";

export async function SiteHeader() {
  const t = await getTranslations("Landing.auth");
  const signedIn = (await cookies()).has("refreshToken");

  return (
    <AppHeader>
      {signedIn ? (
        <ButtonLink href="/dashboard" size="sm">
          {t("goToDashboard")}
        </ButtonLink>
      ) : (
        <ButtonLink href="/login" variant="ghost" size="sm">
          {t("login")}
        </ButtonLink>
      )}
    </AppHeader>
  );
}
