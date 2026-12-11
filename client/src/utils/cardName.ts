import { IUser } from "@/types/user";

export function getCardName(user: Pick<IUser, "username" | "displayName">): string {
  return user.displayName?.trim() || user.username;
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters =
    words.length > 1
      ? words.slice(0, 2).map(word => Array.from(word)[0])
      : Array.from(words[0]).slice(0, 2);
  return letters.join("").toUpperCase();
}
