import { uploadBackgroundImage } from "@/services/userServices";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useApiError } from "@/hooks/useApiError";

export function useUploadBackground() {
  const apiError = useApiError();
  return useMutation({
    mutationFn: (file: File) => uploadBackgroundImage(file),
    onError: error => {
      toast.error(apiError(error));
    }
  });
}
