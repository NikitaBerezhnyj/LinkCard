import z from "zod";

export const resetPasswordSchema = z.object({
  email: z.string().email("emailInvalid"),
  newPassword: z.string().min(8, "passwordMin")
});

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
