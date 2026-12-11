"use client";

import { Button } from "@/components/ui/Button/Button";
import { Panel } from "@/components/ui/Panel/Panel";
import { TextField } from "@/components/ui/TextField/TextField";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import { useUpdateProfile } from "@/hooks/dashboard/useUpdateProfile";
import { useValidationError } from "@/hooks/useValidationError";
import { profileSchema } from "@/schemas/profileSchema";
import { IProfileDraft, keepIfChanged, useDraftStore } from "@/stores/draftStore";
import { IUser } from "@/types/user";
import { getCardName } from "@/utils/cardName";
import { useTranslations } from "next-intl";
import { ChangeEvent, FormEvent, useState } from "react";
import { AvatarUploader } from "./AvatarUploader";
import styles from "./ProfileSection.module.scss";

export function ProfileSection({ user }: { user: IUser }) {
  const t = useTranslations("Dashboard.profile");
  const tCommon = useTranslations("Common");
  const errText = useValidationError();

  const draft = useDraftStore(state => state.profile);
  const saved = {
    displayName: user.displayName ?? "",
    username: user.username,
    email: user.email,
    bio: user.bio ?? ""
  };
  const values = draft ?? saved;
  const [showErrors, setShowErrors] = useState(false);
  const updateProfile = useUpdateProfile();

  const issues = showErrors ? profileSchema.safeParse(values).error?.issues : undefined;
  const field = (name: keyof IProfileDraft) => ({
    id: name,
    value: values[name],
    error: errText(issues?.find(issue => issue.path[0] === name)?.message),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      useDraftStore.setState({
        profile: keepIfChanged({ ...values, [name]: event.target.value }, saved)
      })
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = profileSchema.safeParse(values);
    if (!result.success) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    updateProfile.mutate({
      ...result.data,
      displayName: values.displayName.trim(),
      bio: values.bio.trim()
    });
  }

  return (
    <Panel
      pageTitle
      title={t("title")}
      description={t("description")}
      hint={draft ? tCommon("unsaved") : undefined}
      footer={
        <Button type="submit" form="profile-form" disabled={!draft || updateProfile.isPending}>
          {updateProfile.isPending ? tCommon("saving") : t("save")}
        </Button>
      }
    >
      <AvatarUploader avatarUrl={user.avatar} username={getCardName(user)} />

      <form id="profile-form" className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField label={t("displayName")} autoComplete="name" {...field("displayName")} />

        <div className={styles.row}>
          <TextField label={t("username")} {...field("username")} />
          <TextField type="email" label={t("email")} {...field("email")} />
        </div>

        <Textarea label={t("bio")} placeholder={t("bioPlaceholder")} rows={3} {...field("bio")} />
      </form>
    </Panel>
  );
}
