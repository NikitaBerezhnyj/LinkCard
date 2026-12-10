import { expect, it } from "vitest";
import en from "../../locales/en.json";
import es from "../../locales/es.json";
import fr from "../../locales/fr.json";
import uk from "../../locales/uk.json";

// Lists such as meta keywords may differ in length between languages.
function keys(messages: object, prefix = ""): string[] {
  return Object.entries(messages)
    .flatMap(([key, value]) =>
      typeof value === "string" || Array.isArray(value)
        ? [prefix + key]
        : keys(value, `${prefix}${key}.`)
    )
    .sort((a, b) => a.localeCompare(b));
}

it.each([
  ["uk", uk],
  ["es", es],
  ["fr", fr]
])("%s has the same messages as en", (_, messages) => {
  expect(keys(messages)).toEqual(keys(en));
});
