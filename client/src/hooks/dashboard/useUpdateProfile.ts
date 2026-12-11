import { updateCurrentUser } from "@/services/userServices";
import { IUpdateUserPayload, IUser } from "@/types/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { useApiError } from "@/hooks/useApiError";
import { useDraftStore } from "@/stores/draftStore";

type UpdateProfilePayload = Pick<IUpdateUserPayload, "username" | "email" | "bio" | "displayName">;

export function useUpdateProfile() {
  const apiError = useApiError();
  const t = useTranslations("Dashboard.toasts");
  const queryClient = useQueryClient();
  const locale = useLocale();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateCurrentUser({ ...payload, locale }),

    onSuccess: (user, payload) => {
      queryClient.setQueryData<IUser>(["currentUser"], user);
      useDraftStore.setState({ profile: null });
      // The address changes only after the link sent to the new one is followed.
      const requested = payload.email ?? user.email;
      if (requested.toLowerCase() === user.email.toLowerCase()) {
        toast.success(t("profile"));
      } else {
        toast.success(t("emailPending", { email: requested }), { duration: 10000 });
      }
    },

    onError: error => {
      toast.error(apiError(error));
    }
  });
}
