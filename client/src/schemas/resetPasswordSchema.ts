import z from "zod";
import { passwordField } from "./fields";

export const resetPasswordSchema = z.object({
  email: z.string().email("emailInvalid"),
  newPassword: passwordField
});

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
