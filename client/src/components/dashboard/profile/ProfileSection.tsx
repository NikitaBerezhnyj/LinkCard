"use client";

import { Button } from "@/components/ui/Button/Button";
import { SectionCard } from "@/components/ui/SectionCard/SectionCard";
import { TextField } from "@/components/ui/TextField/TextField";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import { useUpdateProfile } from "@/hooks/dashboard/useUpdateProfile";
import { useValidationError } from "@/hooks/useValidationError";
import { ProfileFormValues, profileSchema } from "@/schemas/profileSchema";
import { IUser } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { AvatarUploader } from "./AvatarUploader";
import styles from "./ProfileSection.module.scss";

export function ProfileSection({ user }: { user: IUser }) {
  const t = useTranslations("Dashboard.profile");
  const tCommon = useTranslations("Common");
  const errText = useValidationError();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty }
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      username: user.username,
      email: user.email,
      bio: user.bio ?? ""
    }
  });
  const updateProfile = useUpdateProfile();

  return (
    <SectionCard
      title={t("title")}
      description={t("description")}
      hint={isDirty ? tCommon("unsaved") : undefined}
      footer={
        <Button type="submit" form="profile-form" disabled={!isDirty || updateProfile.isPending}>
          {updateProfile.isPending ? tCommon("saving") : t("save")}
        </Button>
      }
    >
      <AvatarUploader avatarUrl={user.avatar} username={user.username} />

      <form
        id="profile-form"
        className={styles.form}
        onSubmit={handleSubmit(values => {
          const payload = {
            ...values,
            bio: values.bio?.trim() || undefined
          };

          updateProfile.mutate(payload);
        })}
      >
        <div className={styles.row}>
          <TextField
            id="username"
            label={t("username")}
            error={errText(errors.username?.message)}
            {...register("username")}
          />
          <TextField
            id="email"
            type="email"
            label={t("email")}
            error={errText(errors.email?.message)}
            {...register("email")}
          />
        </div>

        <Textarea
          id="bio"
          label={t("bio")}
          placeholder={t("bioPlaceholder")}
          rows={3}
          error={errText(errors.bio?.message)}
          {...register("bio")}
        />
      </form>
    </SectionCard>
  );
}
