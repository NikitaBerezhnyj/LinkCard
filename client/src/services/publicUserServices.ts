import { serverApi } from "@/lib/serverApi";
import { IUser } from "@/types/user";
import { cache } from "react";

// Cached so the page and its metadata share one request.
export const getPublicUser = cache(async (username: string): Promise<IUser | null> => {
  const { data, status, ok } = await serverApi.get<IUser>(
    `/users/${encodeURIComponent(username)}`,
    {
      cache: "no-store"
    }
  );

  if (status === 404) {
    return null;
  }

  if (!ok) {
    throw new Error("Failed to load the card");
  }

  return data;
});
