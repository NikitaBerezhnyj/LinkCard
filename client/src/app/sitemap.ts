import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.ORIGIN_WEBSITE;
  return [{ url: `${origin}/` }, { url: `${origin}/privacy` }];
}
