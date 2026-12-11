import { CARD_THEMES } from "@/constants/cardThemes";
import { IUserStyles } from "@/types/styles";
import { useTranslations } from "next-intl";
import { CardSwatch } from "./CardSwatch";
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
    <div className={styles.grid}>
      {CARD_THEMES.map(theme => (
        <button
          key={theme.layout}
          type="button"
          className={styles.theme}
          aria-pressed={matches(theme, current)}
          onClick={() => onSelect(theme)}
        >
          <CardSwatch cardStyles={theme} name={t(theme.layout)} />
        </button>
      ))}
    </div>
  );
}
