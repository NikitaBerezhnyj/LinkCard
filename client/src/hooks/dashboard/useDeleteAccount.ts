import { useApiError } from "@/hooks/useApiError";
import { logoutRequest } from "@/services/authServices";
import { deleteCurrentUser } from "@/services/userServices";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export function useDeleteAccount() {
  const apiError = useApiError();

  return useMutation({
    mutationFn: async () => {
      await deleteCurrentUser();
      // Removes the refresh cookie, otherwise the proxy still treats the browser as signed in.
      await logoutRequest();
    },
    // A full load drops the token and every cached query at once.
    onSuccess: () => window.location.replace("/"),
    onError: error => {
      toast.error(apiError(error));
    }
  });
}
