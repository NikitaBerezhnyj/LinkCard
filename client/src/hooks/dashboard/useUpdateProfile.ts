import { updateCurrentUser } from "@/services/userServices";
import { IUpdateUserPayload, IUser } from "@/types/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useApiError } from "@/hooks/useApiError";
import { useDraftStore } from "@/stores/draftStore";

type UpdateProfilePayload = Pick<IUpdateUserPayload, "username" | "email" | "bio" | "displayName">;

export function useUpdateProfile() {
  const apiError = useApiError();
  const t = useTranslations("Dashboard.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateCurrentUser(payload),

    onSuccess: user => {
      queryClient.setQueryData<IUser>(["currentUser"], user);
      useDraftStore.setState({ profile: null });
      toast.success(t("profile"));
    },

    onError: error => {
      toast.error(apiError(error));
    }
  });
}
