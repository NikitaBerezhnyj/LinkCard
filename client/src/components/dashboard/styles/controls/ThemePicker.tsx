import { CARD_THEMES } from "@/constants/cardThemes";
import { IUserStyles } from "@/types/styles";
import { buildCardStyle } from "@/utils/buildCardStyle";
import { useTranslations } from "next-intl";
import styles from "./ThemePicker.module.scss";

type Theme = (typeof CARD_THEMES)[number];

const matches = (theme: Theme, current: IUserStyles) =>
  theme.layout === current.layout &&
  theme.font === current.font &&
  theme.accentColor === current.accentColor &&
  theme.cardColor === current.cardColor &&
  theme.background.type === current.background.type &&
  Object.entries(theme.background).every(
    ([key, value]) => current.background[key as keyof IUserStyles["background"]] === value
  );

export function ThemePicker({
  current,
  onSelect
}: {
  current: IUserStyles;
  onSelect: (theme: Theme) => void;
}) {
  const t = useTranslations("Dashboard.themes");

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{t("title")}</legend>
      <div className={styles.grid}>
        {CARD_THEMES.map(theme => (
          <button
            key={theme.layout}
            type="button"
            className={styles.theme}
            style={buildCardStyle(theme)}
            aria-pressed={matches(theme, current)}
            onClick={() => onSelect(theme)}
          >
            <span className={styles.swatch} aria-hidden>
              <span className={styles.card} data-layout={theme.layout}>
                <span className={styles.photo} />
                <span className={styles.row} />
                <span className={styles.row} />
              </span>
            </span>
            <span className={styles.name}>{t(theme.layout)}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}
