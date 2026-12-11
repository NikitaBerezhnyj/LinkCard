import { IEditableLink } from "@/types/links";
import { IUserStyles } from "@/types/styles";
import { create } from "zustand";

export interface IProfileDraft {
  displayName: string;
  username: string;
  email: string;
  bio: string;
}

export interface IDrafts {
  owner: string | null;
  profile: IProfileDraft | null;
  links: IEditableLink[] | null;
  styles: IUserStyles | null;
  image: { file: File; url: string } | null;
}

const EMPTY: IDrafts = { owner: null, profile: null, links: null, styles: null, image: null };

export const useDraftStore = create<IDrafts>(() => EMPTY);

export function keepIfChanged<T>(draft: T, saved: T): T | null {
  return JSON.stringify(draft) === JSON.stringify(saved) ? null : draft;
}

export function setBackgroundImage(file: File | null) {
  const { image } = useDraftStore.getState();
  if (image) URL.revokeObjectURL(image.url);
  useDraftStore.setState({ image: file && { file, url: URL.createObjectURL(file) } });
}

export function resetDrafts() {
  setBackgroundImage(null);
  useDraftStore.setState(EMPTY);
}

export function claimDrafts(owner: string) {
  if (useDraftStore.getState().owner === owner) return;
  resetDrafts();
  useDraftStore.setState({ owner });
}

const warnBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

useDraftStore.subscribe(({ profile, links, styles, image }) => {
  const method = profile || links || styles || image ? "addEventListener" : "removeEventListener";
  window[method]("beforeunload", warnBeforeUnload);
});
