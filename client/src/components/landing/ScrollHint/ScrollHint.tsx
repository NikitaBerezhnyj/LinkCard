"use client";

import styles from "./ScrollHint.module.scss";

interface ScrollHintProps {
  targetId: string;
  label: string;
  ariaLabel: string;
}

export function ScrollHint({ targetId, label, ariaLabel }: ScrollHintProps) {
  function handleClick() {
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <button
      type="button"
      className={styles.scrollHint}
      onClick={handleClick}
      aria-label={ariaLabel}
    >
      <span className={styles.scrollHintLine} />
      {label}
    </button>
  );
}
