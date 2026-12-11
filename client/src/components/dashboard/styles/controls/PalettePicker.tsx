import { ColorField } from "@/components/ui/ColorField/ColorField";
import { isValidHex } from "@/utils/color";
import { buildPalettes, IPalette } from "@/utils/palette";
import { useTranslations } from "next-intl";
import { useState } from "react";
import styles from "./PalettePicker.module.scss";

export function PalettePicker({
  initialColor,
  onSelect
}: {
  initialColor: string;
  onSelect: (palette: IPalette) => void;
}) {
  const t = useTranslations("Dashboard.palettes");
  const [base, setBase] = useState(initialColor);

  return (
    <details className={styles.picker}>
      <summary className={styles.summary}>{t("from")}</summary>
      <ColorField label={t("color")} value={base} onChange={setBase} />
      {isValidHex(base) && (
        <div className={styles.list}>
          {buildPalettes(base).map((palette, index) => (
            <button
              key={index}
              type="button"
              className={styles.palette}
              style={{ background: palette.background }}
              onClick={() => onSelect(palette)}
              aria-label={t("apply", { number: index + 1 })}
            >
              <span style={{ background: palette.cardColor }}>
                <span style={{ background: palette.accentColor }} />
              </span>
            </button>
          ))}
        </div>
      )}
    </details>
  );
}
