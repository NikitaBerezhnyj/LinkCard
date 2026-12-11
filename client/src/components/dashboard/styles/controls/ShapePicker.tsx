import { CARD_THEMES } from "@/constants/cardThemes";
import { ICardLayout, IUserStyles } from "@/types/styles";
import { useTranslations } from "next-intl";
import { CardSwatch } from "./CardSwatch";
import styles from "./ThemePicker.module.scss";

export function ShapePicker({
  current,
  onSelect
}: {
  current: IUserStyles;
  onSelect: (layout: ICardLayout) => void;
}) {
  const t = useTranslations("Dashboard");

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{t("styles.shape")}</legend>
      <div className={styles.grid}>
        {CARD_THEMES.map(({ layout }) => (
          <label key={layout} className={styles.theme}>
            <input
              type="radio"
              name="card-layout"
              className="visually-hidden"
              checked={current.layout === layout}
              onChange={() => onSelect(layout)}
            />
            <CardSwatch cardStyles={{ ...current, layout }} name={t(`themes.${layout}`)} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
