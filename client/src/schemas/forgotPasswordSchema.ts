import z from "zod";

export const forgotPasswordSchema = z.object({
  email: z.string().email("emailInvalid")
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
