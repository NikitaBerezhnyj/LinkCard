import { expect, it } from "vitest";
import { getObjectDiff } from "./diff";

it("keeps only the changed values, however deep", () => {
  const original = { font: "a", accent: "#000", background: { type: "color", color: "#fff" } };
  const draft = { font: "a", accent: "#111", background: { type: "gradient", color: "#fff" } };

  expect(getObjectDiff(original, draft)).toEqual({
    accent: "#111",
    background: { type: "gradient" }
  });
});

it("is empty when nothing changed", () => {
  expect(getObjectDiff({ a: { b: 1 } }, { a: { b: 1 } })).toEqual({});
});

it("sends a changed array whole", () => {
  expect(getObjectDiff({ tags: [1, 2] }, { tags: [2, 1] })).toEqual({ tags: [2, 1] });
});
