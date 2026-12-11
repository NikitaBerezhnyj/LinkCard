"use client";

import { Button } from "@/components/ui/Button/Button";
import { ColorField } from "@/components/ui/ColorField/ColorField";
import { Panel } from "@/components/ui/Panel/Panel";
import { CARD_FONT_OPTIONS } from "@/constants/cardFonts";
import { ACCENT_COLOR_PRESETS, CARD_COLOR_PRESETS } from "@/constants/colorPresets";
import { useUpdateStyles } from "@/hooks/dashboard/useUpdateStyles";
import { useUploadBackground } from "@/hooks/dashboard/useUploadBackground";
import { keepIfChanged, setBackgroundImage, useDraftStore } from "@/stores/draftStore";
import { IBackground, IUserStyles } from "@/types/styles";
import { IUser } from "@/types/user";
import { blendsIntoCard, fixAccent, isValidHex } from "@/utils/color";
import { getObjectDiff } from "@/utils/diff";
import { useTranslations } from "next-intl";
import { BackgroundControls } from "./controls/BackgroundControls";
import { PalettePicker } from "./controls/PalettePicker";
import { ShapePicker } from "./controls/ShapePicker";
import { ThemePicker } from "./controls/ThemePicker";
import styles from "./StylesSection.module.scss";

export function StylesSection({ user }: { user: IUser }) {
  const t = useTranslations("Dashboard.styles");
  const tCommon = useTranslations("Common");
  const tThemes = useTranslations("Dashboard.themes");
  const tPalettes = useTranslations("Dashboard.palettes");
  const draft = useDraftStore(state => state.styles);
  const image = useDraftStore(state => state.image);
  const current = draft ?? user.styles;
  const updateStyles = useUpdateStyles();
  const uploadBackground = useUploadBackground();

  const update = (next: IUserStyles) =>
    useDraftStore.setState({ styles: keepIfChanged(next, user.styles) });

  function updateBackground(patch: Partial<IBackground>) {
    update({ ...current, background: { ...current.background, ...patch } });
  }

  function handleSelectBackgroundImage(file: File) {
    setBackgroundImage(file);
    updateBackground({ type: "image" });
  }

  async function handleSave() {
    if (image) {
      try {
        await uploadBackground.mutateAsync(image.file);
      } catch {
        return;
      }
    }

    // The upload has already stored the image, and the API accepts no image field here.
    const diff = getObjectDiff(
      user.styles as unknown as Record<string, unknown>,
      current as unknown as Record<string, unknown>
    ) as Partial<IUserStyles>;

    updateStyles.mutate(diff);
  }

  function handleCancel() {
    setBackgroundImage(null);
    useDraftStore.setState({ styles: null });
  }

  const isDirty = draft !== null || image !== null;
  const isSaving = updateStyles.isPending || uploadBackground.isPending;
  const { color, gradientColor } = current.background;
  const hasBadColor = [current.accentColor, current.cardColor, color, gradientColor].some(
    value => value != null && !isValidHex(value)
  );

  let hint = isDirty ? tCommon("unsaved") : undefined;
  if (hasBadColor) hint = t("badColor");

  return (
    <Panel
      pageTitle
      title={t("title")}
      description={t("description")}
      hint={hint}
      footer={
        <>
          {!hasBadColor && blendsIntoCard(current.accentColor, current.cardColor) && (
            <div className={styles.warning} role="status">
              <span>{t("blends")}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  update({
                    ...current,
                    accentColor: fixAccent(current.accentColor, current.cardColor)
                  })
                }
              >
                {t("fix")}
              </Button>
            </div>
          )}
          <Button type="button" variant="ghost" onClick={handleCancel} disabled={!isDirty}>
            {t("cancel")}
          </Button>
          <Button type="button" onClick={handleSave} disabled={!isDirty || isSaving || hasBadColor}>
            {isSaving ? tCommon("saving") : t("save")}
          </Button>
        </>
      }
    >
      <div className={styles.controls}>
        <div>
          <details className={styles.helper} name="card-helpers">
            <summary>{tThemes("title")}</summary>
            <ThemePicker
              current={current}
              onSelect={({ layout, font, accentColor, cardColor, background }) => {
                setBackgroundImage(null);
                update({
                  ...current,
                  layout,
                  font,
                  accentColor,
                  cardColor,
                  background: { ...current.background, ...background }
                });
              }}
            />
          </details>
          <details className={styles.helper} name="card-helpers">
            <summary>{tPalettes("from")}</summary>
            <PalettePicker
              initialColor={user.styles.accentColor}
              onSelect={({ background, cardColor, accentColor }) => {
                setBackgroundImage(null);
                update({
                  ...current,
                  accentColor,
                  cardColor,
                  background: { ...current.background, type: "color", color: background }
                });
              }}
            />
          </details>
        </div>

        <ShapePicker current={current} onSelect={layout => update({ ...current, layout })} />

        <fieldset className={styles.field}>
          <legend className={styles.label}>{t("font")}</legend>
          <div className={styles.fonts}>
            {CARD_FONT_OPTIONS.map(option => (
              <label key={option.id} className={styles.font}>
                <input
                  type="radio"
                  name="card-font"
                  checked={current.font === option.id}
                  onChange={() => update({ ...current, font: option.id })}
                />
                <span style={{ fontFamily: option.family }}>{option.name}</span>
                <span className={styles.mood}>{t(`fonts.${option.id}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <ColorField
          label={t("cardColor")}
          value={current.cardColor}
          onChange={cardColor => update({ ...current, cardColor })}
          presets={CARD_COLOR_PRESETS}
        />

        <ColorField
          label={t("accent")}
          value={current.accentColor}
          onChange={accentColor => update({ ...current, accentColor })}
          presets={ACCENT_COLOR_PRESETS}
        />

        <BackgroundControls
          value={{
            ...current.background,
            image: image?.url ?? current.background.image
          }}
          accentColor={current.accentColor}
          isUploading={uploadBackground.isPending}
          onTypeChange={type => updateBackground({ type })}
          onChange={updateBackground}
          onSelectImage={handleSelectBackgroundImage}
        />
      </div>
    </Panel>
  );
}
