"use client";

import { ColorField } from "@/components/ui/ColorField/ColorField";
import { ToggleGroup } from "@/components/ui/ToggleGroup/ToggleGroup";
import { BACKGROUND_COLOR_PRESETS } from "@/constants/colorPresets";
import { IBackground, IBackgroundType } from "@/types/styles";
import { useTranslations } from "next-intl";
import { BackgroundImagePicker } from "./BackgroundImagePicker";
import styles from "./Controls.module.scss";

const BACKGROUND_TYPES: IBackgroundType[] = ["color", "gradient", "image"];

interface BackgroundControlsProps {
  value: IBackground;
  accentColor: string;
  isUploading: boolean;
  onTypeChange: (type: IBackgroundType) => void;
  onChange: (patch: Partial<IBackground>) => void;
  onSelectImage: (file: File) => void;
}

export function BackgroundControls({
  value,
  accentColor,
  isUploading,
  onTypeChange,
  onChange,
  onSelectImage
}: BackgroundControlsProps) {
  const t = useTranslations("Dashboard.background");
  const typeOptions = BACKGROUND_TYPES.map(type => ({ value: type, label: t(type) }));

  return (
    <div className={styles.stack}>
      <div className={styles.selectField}>
        <span className={styles.label}>{t("type")}</span>
        <ToggleGroup options={typeOptions} value={value.type} onChange={onTypeChange} />
      </div>

      {value.type === "color" && (
        <ColorField
          label={t("colorLabel")}
          value={value.color ?? accentColor}
          onChange={color => onChange({ color })}
          presets={BACKGROUND_COLOR_PRESETS}
        />
      )}

      {value.type === "gradient" && (
        <ColorField
          label={t("gradientLabel")}
          value={value.gradientColor ?? accentColor}
          onChange={gradientColor => onChange({ gradientColor })}
          presets={BACKGROUND_COLOR_PRESETS}
        />
      )}

      {value.type === "image" && (
        <BackgroundImagePicker
          imageUrl={value.image}
          isUploading={isUploading}
          onSelect={onSelectImage}
        />
      )}
    </div>
  );
}
