import { z } from "zod";
import { passwordField, usernameField } from "./fields";

export const registerSchema = z.object({
  username: usernameField,
  email: z.string().email("emailInvalid"),
  password: passwordField
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
