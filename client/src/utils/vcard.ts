import { IUser } from "@/types/user";
import { getCardName } from "./cardName";

const escape = (value: string) => value.replace(/[\\,;]/g, "\\$&").replace(/\r?\n/g, "\\n");

function address(url: string): string {
  const value = url.slice(url.indexOf(":") + 1).split("?")[0];
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function buildVCard(user: IUser, cardUrl: string): string {
  const name = escape(getCardName(user));
  const contacts = user.links.flatMap(({ url }) => {
    if (url.startsWith("mailto:")) return `EMAIL:${escape(address(url))}`;
    if (url.startsWith("tel:")) return `TEL:${escape(address(url))}`;
    return [];
  });

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:;${name};;;`,
    `FN:${name}`,
    ...contacts,
    `URL:${cardUrl}`,
    "END:VCARD",
    ""
  ].join("\r\n");
}
