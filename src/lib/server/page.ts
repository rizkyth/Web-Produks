import { redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "./auth";
import { ApiError } from "./http";

/** Penjaga halaman: pengunjung diarahkan masuk, peran yang salah ditolak. */
export async function requirePageUser(role: CurrentUser["role"], path: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  if (user.role !== role) redirect("/denied");
  return user;
}

/** Mengubah "tidak ditemukan" menjadi null; kesalahan lain tetap dilempar. */
export async function orNull<T>(run: () => Promise<T>): Promise<T | null> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
