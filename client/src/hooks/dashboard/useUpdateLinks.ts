import { updateCurrentUser } from "@/services/userServices";
import { IUpdateUserPayload, IUser } from "@/types/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useApiError } from "@/hooks/useApiError";
import { useDraftStore } from "@/stores/draftStore";

type UpdateLinksPayload = NonNullable<IUpdateUserPayload["links"]>;

export function useUpdateLinks() {
  const apiError = useApiError();
  const t = useTranslations("Dashboard.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (links: UpdateLinksPayload) => updateCurrentUser({ links }),

    onSuccess: user => {
      queryClient.setQueryData<IUser>(["currentUser"], user);
      useDraftStore.setState({ links: null });
      toast.success(t("links"));
    },

    onError: error => {
      toast.error(apiError(error));
    }
  });
}
