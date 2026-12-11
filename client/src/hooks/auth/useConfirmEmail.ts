import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { confirmEmailRequest } from "@/services/authServices";
import { useAuthStore } from "@/stores/authStore";

interface ConfirmEmailPayload {
  token: string;
  id: string;
  email: string;
}

export function useConfirmEmail() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setAccessToken = useAuthStore(state => state.setAccessToken);

  return useMutation({
    mutationFn: ({ token, ...payload }: ConfirmEmailPayload) => confirmEmailRequest(token, payload),
    onSuccess: data => {
      if (!data.accessToken) return;
      setAccessToken(data.accessToken);
      if (data.user) queryClient.setQueryData(["currentUser"], data.user);
      router.replace("/dashboard");
    }
  });
}
