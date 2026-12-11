import { IDrafts } from "@/stores/draftStore";
import { IUser } from "@/types/user";
import { expect, it } from "vitest";
import { applyDrafts } from "./applyDrafts";

const user = {
  username: "olena",
  bio: "Saved",
  links: [{ id: "1", title: "Old", url: "https://old.example", order: 0 }],
  styles: { font: "fira", background: { type: "color" } }
} as unknown as IUser;

const none: IDrafts = { owner: "1", profile: null, links: null, styles: null, image: null };

it("shows the saved card without drafts", () => {
  expect(applyDrafts(user, none)).toEqual(user);
});

it("shows unsaved profile, links and background image", () => {
  const card = applyDrafts(user, {
    ...none,
    profile: { displayName: "Olena K", username: "", email: "a@b.co", bio: "" },
    links: [
      { key: "a", title: " ", url: "" },
      { key: "b", title: "Site", url: "example.com" }
    ],
    image: { file: new File([], "a.png"), url: "blob:a" }
  });

  expect(card).toMatchObject({ username: "olena", displayName: "Olena K", bio: "" });
  expect(card.links).toEqual([{ id: "b", title: "Site", url: "https://example.com", order: 0 }]);
  expect(card.styles.background.image).toBe("blob:a");
});
