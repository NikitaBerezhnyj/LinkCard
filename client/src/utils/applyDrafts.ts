import { IDrafts } from "@/stores/draftStore";
import { IUser } from "@/types/user";
import { normalizeLinkUrl } from "./linkNormalize";

export function applyDrafts(user: IUser, { profile, links, styles, image }: IDrafts): IUser {
  const cardStyles = styles ?? user.styles;

  return {
    ...user,
    ...(profile && {
      displayName: profile.displayName,
      bio: profile.bio,
      username: profile.username || user.username
    }),
    links: links
      ? links
          .filter(link => link.title.trim())
          .map((link, order) => ({
            id: link.key,
            title: link.title,
            url: normalizeLinkUrl(link.url.trim()),
            order
          }))
      : user.links,
    styles: image
      ? { ...cardStyles, background: { ...cardStyles.background, image: image.url } }
      : cardStyles
  };
}
