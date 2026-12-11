import { z } from "zod";
import { usernameField } from "./fields";

export const profileSchema = z.object({
  displayName: z.string().max(64, "displayNameMax"),
  username: usernameField,
  email: z.string().email("emailInvalid"),
  bio: z.string().max(280, "bioMax").optional()
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
