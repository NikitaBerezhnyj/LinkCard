import { uploadAvatar } from "@/services/userServices";
import { IUser } from "@/types/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useApiError } from "@/hooks/useApiError";

export function useUploadAvatar() {
  const apiError = useApiError();
  const t = useTranslations("Dashboard.toasts");
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File | Blob) => uploadAvatar(file),
    onSuccess: ({ avatarUrl }) => {
      queryClient.setQueryData<IUser | undefined>(["currentUser"], current =>
        current ? { ...current, avatar: avatarUrl } : current
      );
      toast.success(t("avatar"));
    },
    onError: error => {
      toast.error(apiError(error));
    }
  });
}
