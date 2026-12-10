import { expect, it } from "vitest";
import { passwordField, usernameField } from "./fields";

const firstError = (schema: typeof usernameField | typeof passwordField, value: string) =>
  schema.safeParse(value).error?.issues[0].message;

it.each([
  ["abc", undefined],
  ["first.last_2-x", undefined],
  ["ab", "usernameMin"],
  ["a".repeat(33), "usernameMax"],
  ["with space", "usernameChars"],
  ["Search", "usernameReserved"]
])("username %j gives %s", (value, error) => {
  expect(firstError(usernameField, value)).toBe(error);
});

it.each([
  ["Passw0rd!", undefined],
  ["Pa0!", "passwordMin"],
  ["password0!", "passwordUpper"],
  ["PASSWORD0!", "passwordLower"],
  ["Password!!", "passwordDigit"],
  ["Password00", "passwordSymbol"]
])("password %j gives %s", (value, error) => {
  expect(firstError(passwordField, value)).toBe(error);
});
