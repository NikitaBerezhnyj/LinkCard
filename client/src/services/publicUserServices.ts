import { serverApi } from "@/lib/serverApi";
import { IUser } from "@/types/user";

export async function getPublicUser(username: string): Promise<IUser | null> {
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
    throw new Error("Не вдалося завантажити картку");
  }

  return data;
}
