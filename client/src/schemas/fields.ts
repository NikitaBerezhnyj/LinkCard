import { z } from "zod";

// Taken by the /users/me and /users/search API routes.
const RESERVED_USERNAMES = ["me", "search"];

export const usernameField = z
  .string()
  .min(3, "usernameMin")
  .max(32, "usernameMax")
  .regex(/^[a-zA-Z0-9_.-]*$/, "usernameChars")
  .refine(value => !RESERVED_USERNAMES.includes(value.toLowerCase()), "usernameReserved");

export const passwordField = z
  .string()
  .min(8, "passwordMin")
  .regex(/[A-Z]/, "passwordUpper")
  .regex(/[a-z]/, "passwordLower")
  .regex(/\d/, "passwordDigit")
  .regex(/[^a-zA-Z0-9]/, "passwordSymbol");
