import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().min(3, "usernameMin").max(32, "usernameMax"),
  email: z.string().email("emailInvalid"),
  password: z.string().min(8, "passwordMin")
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
