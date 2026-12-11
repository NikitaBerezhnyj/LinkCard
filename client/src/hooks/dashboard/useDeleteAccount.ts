import { logoutRequest } from "@/services/authServices";
import { resetDrafts } from "@/stores/draftStore";
import { forgetOfflineCard } from "@/utils/offlineCard";
import { deleteCurrentUser } from "@/services/userServices";
import { useMutation } from "@tanstack/react-query";

export function useDeleteAccount() {
  return useMutation({
    mutationFn: async () => {
      await deleteCurrentUser();
      // Removes the refresh cookie, otherwise the proxy still treats the browser as signed in.
      await logoutRequest();
    },
    // A full load drops the token and every cached query at once.
    onSuccess: () => {
      resetDrafts();
      forgetOfflineCard();
      window.location.replace("/");
    }
  });
}
