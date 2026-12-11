"use client";

import { PublicCard } from "@/components/card/PublicCard/PublicCard";
import { Button } from "@/components/ui/Button/Button";
import { ColorField } from "@/components/ui/ColorField/ColorField";
import { Panel } from "@/components/ui/Panel/Panel";
import { CARD_FONT_OPTIONS, getCardFont, ICardFont } from "@/constants/cardFonts";
import { ACCENT_COLOR_PRESETS } from "@/constants/colorPresets";
import { useUpdateStyles } from "@/hooks/dashboard/useUpdateStyles";
import { useUploadBackground } from "@/hooks/dashboard/useUploadBackground";
import { IBackground, IBackgroundType, IUserStyles } from "@/types/styles";
import { IUser } from "@/types/user";
import { getObjectDiff } from "@/utils/diff";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BackgroundControls } from "./controls/BackgroundControls";
import styles from "./StylesSection.module.scss";

interface PendingBackgroundImage {
  file: File;
  previewUrl: string;
}

export function StylesSection({ user }: { user: IUser }) {
  const t = useTranslations("Dashboard.styles");
  const tCommon = useTranslations("Common");
  const [draft, setDraft] = useState<IUserStyles>(user.styles);
  const [pendingImage, setPendingImage] = useState<PendingBackgroundImage | null>(null);
  const updateStyles = useUpdateStyles();
  const uploadBackground = useUploadBackground();

  function updateFont(font: ICardFont) {
    setDraft(prev => ({ ...prev, font }));
  }

  function updateAccentColor(accentColor: string) {
    setDraft(prev => ({ ...prev, accentColor }));
  }

  function updateBackgroundType(type: IBackgroundType) {
    setDraft(prev => ({ ...prev, background: { ...prev.background, type } }));
  }

  function updateBackground(patch: Partial<IBackground>) {
    setDraft(prev => ({ ...prev, background: { ...prev.background, ...patch } }));
  }

  function handleSelectBackgroundImage(file: File) {
    if (pendingImage) URL.revokeObjectURL(pendingImage.previewUrl);

    const previewUrl = URL.createObjectURL(file);
    setPendingImage({ file, previewUrl });
    setDraft(prev => ({ ...prev, background: { ...prev.background, type: "image" } }));
  }

  async function handleSave() {
    if (pendingImage) {
      try {
        await uploadBackground.mutateAsync(pendingImage.file);
      } catch {
        return;
      }
    }

    // The upload has already stored the image, and the API accepts no image field here.
    const diff = getObjectDiff(
      user.styles as unknown as Record<string, unknown>,
      draft as unknown as Record<string, unknown>
    ) as Partial<IUserStyles>;

    updateStyles.mutate(diff, { onSuccess: updated => handleReset(updated.styles) });
  }

  function handleReset(saved: IUserStyles) {
    if (pendingImage) URL.revokeObjectURL(pendingImage.previewUrl);
    setPendingImage(null);
    setDraft(saved);
  }

  const isDirty = pendingImage !== null || JSON.stringify(draft) !== JSON.stringify(user.styles);
  const isSaving = updateStyles.isPending || uploadBackground.isPending;

  return (
    <Panel
      pageTitle
      title={t("title")}
      description={t("description")}
      hint={isDirty ? tCommon("unsaved") : undefined}
      footer={
        <>
          <Button
            type="button"
            variant="ghost"
            onClick={() => handleReset(user.styles)}
            disabled={!isDirty}
          >
            {t("cancel")}
          </Button>
          <Button type="button" onClick={handleSave} disabled={!isDirty || isSaving}>
            {isSaving ? tCommon("saving") : t("save")}
          </Button>
        </>
      }
    >
      <div className={styles.layout}>
        <div className={styles.controls}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="card-font">
              {t("font")}
            </label>
            <select
              id="card-font"
              className={styles.select}
              value={draft.font}
              onChange={e => updateFont(e.target.value as ICardFont)}
              style={{ fontFamily: getCardFont(draft.font).family }}
            >
              {CARD_FONT_OPTIONS.map(option => (
                <option key={option.id} value={option.id} style={{ fontFamily: option.family }}>
                  {option.name} — {t(`fonts.${option.id}`)}
                </option>
              ))}
            </select>
          </div>

          <ColorField
            label={t("accent")}
            value={draft.accentColor}
            onChange={updateAccentColor}
            presets={ACCENT_COLOR_PRESETS}
          />

          <BackgroundControls
            value={{
              ...draft.background,
              image: pendingImage?.previewUrl ?? draft.background.image
            }}
            accentColor={draft.accentColor}
            isUploading={uploadBackground.isPending}
            onTypeChange={updateBackgroundType}
            onChange={updateBackground}
            onSelectImage={handleSelectBackgroundImage}
          />
        </div>

        <div className={styles.previewSlot}>
          <span className={styles.label}>{t("preview")}</span>
          <div className={styles.preview}>
            <PublicCard
              user={{
                ...user,
                styles: pendingImage
                  ? {
                      ...draft,
                      background: { ...draft.background, image: pendingImage.previewUrl }
                    }
                  : draft
              }}
              cardUrl={`${window.location.origin}/users/${user.username}`}
            />
          </div>
        </div>
      </div>
    </Panel>
  );
}
