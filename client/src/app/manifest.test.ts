import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("web manifest", () => {
  const { icons = [], ...rest } = manifest();

  it("opens as a standalone app inside the site", () => {
    expect(rest).toMatchObject({ display: "standalone", scope: "/", start_url: "/dashboard" });
  });

  it("points every icon at a file in public", () => {
    for (const icon of icons) {
      expect(existsSync(path.join(process.cwd(), "public", icon.src))).toBe(true);
    }
  });

  it("has the sizes and the maskable icon that installation needs", () => {
    expect(icons.map(icon => `${icon.sizes}:${icon.purpose}`)).toEqual([
      "192x192:any",
      "512x512:any",
      "512x512:maskable"
    ]);
  });
});
