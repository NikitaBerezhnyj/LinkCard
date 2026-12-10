import { expect, it } from "vitest";
import { toEditableLinks } from "./toEditableLinks";

it("orders the links and shows addresses the way they were typed", () => {
  const links = [
    { id: "2", title: "Site", url: "https://example.com", order: 1 },
    { id: "1", title: "Mail", url: "mailto:a@example.com", order: 0 }
  ];

  expect(toEditableLinks(links)).toEqual([
    { key: "1", id: "1", title: "Mail", url: "a@example.com" },
    { key: "2", id: "2", title: "Site", url: "https://example.com" }
  ]);
});
