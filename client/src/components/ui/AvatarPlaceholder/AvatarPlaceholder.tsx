import styles from "./AvatarPlaceholder.module.scss";

interface AvatarPlaceholderProps {
  username: string;
  size?: number;
  className?: string;
}

export function AvatarPlaceholder({ username, size = 84, className }: AvatarPlaceholderProps) {
  const words = username.trim().split(/\s+/);
  const initials = (
    words.length > 1
      ? words.slice(0, 2).map(word => Array.from(word)[0])
      : Array.from(words[0]).slice(0, 2)
  )
    .join("")
    .toUpperCase();

  return (
    <div
      className={`${styles.placeholder} ${className ?? ""}`}
      style={{ width: size, height: size, fontSize: size * 0.32 }}
    >
      {initials}
    </div>
  );
}
