import { IUser } from "@/types/user";

export function getCardName(user: Pick<IUser, "username" | "displayName">): string {
  return user.displayName?.trim() || user.username;
}
