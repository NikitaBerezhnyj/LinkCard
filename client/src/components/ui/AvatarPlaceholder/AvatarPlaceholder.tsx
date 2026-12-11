import { getInitials } from "@/utils/cardName";
import { CSSProperties } from "react";
import styles from "./AvatarPlaceholder.module.scss";

interface AvatarPlaceholderProps {
  username: string;
  size?: number;
  className?: string;
}

export function AvatarPlaceholder({ username, size = 84, className }: AvatarPlaceholderProps) {
  const initials = getInitials(username);

  return (
    <div
      className={`${styles.placeholder} ${className ?? ""}`}
      style={{ "--size": `${size}px` } as CSSProperties}
    >
      {initials}
    </div>
  );
}
