import { useMutation } from "@tanstack/react-query";
import { registerRequest } from "@/services/authServices";
import { RegisterFormValues } from "@/schemas/registerSchema";

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterFormValues) => registerRequest(payload)
  });
}
