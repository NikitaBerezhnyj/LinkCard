import { z } from "zod";

export const usernameField = z
  .string()
  .min(3, "usernameMin")
  .max(32, "usernameMax")
  .regex(/^[a-zA-Z0-9_.-]*$/, "usernameChars");

export const passwordField = z
  .string()
  .min(8, "passwordMin")
  .regex(/[A-Z]/, "passwordUpper")
  .regex(/[a-z]/, "passwordLower")
  .regex(/\d/, "passwordDigit")
  .regex(/[^a-zA-Z0-9]/, "passwordSymbol");
