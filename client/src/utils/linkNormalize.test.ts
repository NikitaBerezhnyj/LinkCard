import { describe, expect, it } from "vitest";
import { denormalizeLinkUrl, normalizeLinkUrl } from "./linkNormalize";

describe("normalizeLinkUrl", () => {
  it.each([
    ["example.com", "https://example.com"],
    ["sub.example.com/path?q=1", "https://sub.example.com/path?q=1"],
    ["user@example.com", "mailto:user@example.com"],
    ["+38 (050) 123-45-67", "tel:+380501234567"],
    ["http://example.com", "http://example.com"],
    ["mailto:user@example.com", "mailto:user@example.com"],
    ["tel:+380501234567", "tel:+380501234567"],
    ["  example.com  ", "https://example.com"],
    ["not a link", "not a link"],
    ["", ""]
  ])("turns %j into %j", (typed, saved) => {
    expect(normalizeLinkUrl(typed)).toBe(saved);
  });
});

describe("denormalizeLinkUrl", () => {
  it.each([
    ["mailto:user@example.com", "user@example.com"],
    ["tel:+380501234567", "+380501234567"],
    ["https://example.com", "https://example.com"]
  ])("shows %j as %j", (saved, shown) => {
    expect(denormalizeLinkUrl(saved)).toBe(shown);
  });
});
