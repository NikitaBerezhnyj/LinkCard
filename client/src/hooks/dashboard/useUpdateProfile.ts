import { updateCurrentUser } from "@/services/userServices";
import { IUpdateUserPayload, IUser } from "@/types/user";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApiError } from "@/hooks/useApiError";

type UpdateProfilePayload = Pick<IUpdateUserPayload, "username" | "email" | "bio">;

export function useUpdateProfile() {
  const apiError = useApiError();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateCurrentUser(payload),

    onSuccess: user => {
      queryClient.setQueryData<IUser>(["currentUser"], user);
      toast.success("Профіль оновлено");
    },

    onError: error => {
      toast.error(apiError(error));
    }
  });
}
