import { updateCurrentUser } from "@/services/userServices";
import { IUpdateUserPayload, IUser } from "@/types/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useApiError } from "@/hooks/useApiError";
import { setBackgroundImage, useDraftStore } from "@/stores/draftStore";

type UpdateStylesPayload = NonNullable<IUpdateUserPayload["styles"]>;

export function useUpdateStyles() {
  const apiError = useApiError();
  const t = useTranslations("Dashboard.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (styles: UpdateStylesPayload) => updateCurrentUser({ styles }),

    onSuccess: user => {
      queryClient.setQueryData<IUser>(["currentUser"], user);
      useDraftStore.setState({ styles: null });
      setBackgroundImage(null);
      toast.success(t("styles"));
    },

    onError: error => {
      toast.error(apiError(error));
    }
  });
}
