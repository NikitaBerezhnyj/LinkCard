import { normalizeLinkUrl } from "@/utils/linkNormalize";
import { z } from "zod";

// eslint-disable-next-line sonarjs/super-linear-regex
const MAILTO = /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/i;
const TEL = /^tel:\+?[0-9\-\s()]{6,20}$/i;

// Mirrors IsLinkUrl on the API.
function isLinkUrl(url: string) {
  if (/^https?:\/\//i.test(url)) return URL.canParse(url);
  return MAILTO.test(url) || TEL.test(url);
}

export const linkSchema = z.object({
  title: z.string().trim().min(1, "linkTitleRequired").max(100, "linkTitleMax"),
  url: z
    .string()
    .trim()
    .min(1, "linkUrlRequired")
    .transform(normalizeLinkUrl)
    .pipe(z.string().max(2048, "linkUrlMax").refine(isLinkUrl, "linkUrlInvalid"))
});
