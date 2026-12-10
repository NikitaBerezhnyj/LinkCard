import { z } from "zod";

export const profileSchema = z.object({
  username: z.string().min(3, "usernameMin").max(32, "usernameMax"),
  email: z.string().email("emailInvalid"),
  bio: z.string().max(280, "bioMax").optional()
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
