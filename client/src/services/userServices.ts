import { ApiError } from "@/lib/apiError";
import { clientApi } from "@/lib/clientApi";
import { IUpdateUserPayload, IUser, IUserSearchResult } from "@/types/user";

export async function searchUsers(username?: string): Promise<IUserSearchResult[]> {
  const { data } = await clientApi.get<IUserSearchResult[]>("/users/search", {
    params: username?.trim() ? { username: username.trim() } : undefined
  });

  return data;
}

export async function getCurrentUser(): Promise<IUser> {
  const { data } = await clientApi.get<IUser>("/users/me");
  return data;
}

export async function deleteCurrentUser(): Promise<void> {
  await clientApi.delete("/users/me");
}

export async function updateCurrentUser(payload: IUpdateUserPayload): Promise<IUser> {
  const { data } = await clientApi.patch<IUser>("/users/me", payload);
  return data;
}

export async function uploadAvatar(file: File | Blob): Promise<{ avatarUrl: string }> {
  const formData = new FormData();
  formData.append("file", file, "avatar.jpg");

  const { data } = await clientApi.put<{ avatarUrl: string }>("/users/me/avatar", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return data;
}

export async function uploadBackgroundImage(file: File): Promise<{ backgroundUrl: string }> {
  // The API rejects a bigger request before it can name the reason.
  if (file.size > 10 * 1024 * 1024) {
    throw new ApiError(400, { message: "FileTooLarge" });
  }

  const formData = new FormData();
  formData.append("file", file);

  const { data } = await clientApi.put<{ backgroundUrl: string }>(
    "/users/me/background",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return data;
}
