import { useMutation } from "@tanstack/react-query";
import { resendConfirmationRequest } from "@/services/authServices";

export function useResendConfirmation() {
  return useMutation({ mutationFn: (email: string) => resendConfirmationRequest(email) });
}
