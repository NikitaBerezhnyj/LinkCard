import { IUserStyles } from "@/types/styles";
import { buildCardStyle } from "@/utils/buildCardStyle";
import styles from "./CardSwatch.module.scss";

export function CardSwatch({ cardStyles, name }: { cardStyles: IUserStyles; name: string }) {
  return (
    <span className={styles.tile} style={buildCardStyle(cardStyles)}>
      <span className={styles.swatch} aria-hidden>
        <span className={styles.card} data-layout={cardStyles.layout}>
          <span className={styles.photo} />
          <span className={styles.row} />
          <span className={styles.row} />
        </span>
      </span>
      <span className={styles.name}>{name}</span>
    </span>
  );
}
