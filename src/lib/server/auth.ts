import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { ApiError } from "./http";
import { hashPassword, verifyPassword } from "./password";
import type { LoginInput, RegisterInput } from "./validation";

const COOKIE = "shophub_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const MAX_FAILED_LOGINS = 5;
const REGISTER_WINDOW_MS = 10 * 60 * 1000;
const MAX_REGISTRATIONS = 50;

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
}

const publicFields = { id: true, name: true, email: true, role: true } as const;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

async function startSession(userId: string): Promise<void> {
  const db = getDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await db.session.deleteMany({ where: { userId, expiresAt: { lte: new Date() } } });
  await db.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function register(input: RegisterInput): Promise<CurrentUser> {
  const db = getDb();
  const [existing, recent] = await Promise.all([
    db.user.findUnique({ where: { email: input.email }, select: { id: true } }),
    db.user.count({ where: { createdAt: { gte: new Date(Date.now() - REGISTER_WINDOW_MS) } } }),
  ]);
  if (existing) throw new ApiError(409, "Email sudah terdaftar.");
  if (recent >= MAX_REGISTRATIONS) {
    throw new ApiError(429, "Terlalu banyak pendaftaran. Silakan coba lagi dalam 10 menit.");
  }

  // Peran tidak diambil dari input; akun baru selalu pelanggan.
  const passwordHash = await hashPassword(input.password);
  const user = await db.user
    .create({ data: { name: input.name, email: input.email, passwordHash }, select: publicFields })
    .catch((error: { code?: string }) => {
      // Dua pendaftaran bersamaan dengan email yang sama.
      if (error.code === "P2002") throw new ApiError(409, "Email sudah terdaftar.");
      throw error;
    });
  await startSession(user.id);
  return user;
}

export async function login({ email, password }: LoginInput): Promise<CurrentUser> {
  const db = getDb();
  const user = await db.user.findUnique({
    where: { email },
    select: { ...publicFields, passwordHash: true },
  });
  if (!user) {
    // Waktu respons dibuat sama agar email terdaftar tidak mudah ditebak.
    await hashPassword(password);
    throw new ApiError(401, "Email atau password salah.");
  }

  // Percobaan dihitung sebelum password diperiksa, sehingga permintaan
  // yang dikirim bersamaan tidak dapat melewati batas.
  const now = new Date();
  await db.user.updateMany({
    where: { id: user.id, loginWindowEndsAt: { lte: now } },
    data: { failedLogins: 0, loginWindowEndsAt: null },
  });
  const attempt = await db.user.updateMany({
    where: { id: user.id, failedLogins: { lt: MAX_FAILED_LOGINS } },
    data: {
      failedLogins: { increment: 1 },
      loginWindowEndsAt: new Date(now.getTime() + LOGIN_WINDOW_MS),
    },
  });
  if (attempt.count === 0) {
    throw new ApiError(429, "Terlalu banyak percobaan masuk. Silakan coba lagi dalam 5 menit.");
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    throw new ApiError(401, "Email atau password salah.");
  }

  await db.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, loginWindowEndsAt: null },
  });
  await startSession(user.id);
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function logout(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  store.delete(COOKIE);
  if (token) await getDb().session.deleteMany({ where: { tokenHash: hashToken(token) } });
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await getDb().session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, user: { select: publicFields } },
  });
  return session && session.expiresAt > new Date() ? session.user : null;
}

/** Pengguna yang sedang masuk dengan peran tertentu; selain itu permintaan ditolak. */
export async function requireUser(role: CurrentUser["role"]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Silakan masuk lebih dulu.");
  if (user.role !== role) {
    throw new ApiError(
      403,
      role === "admin" ? "Halaman ini hanya untuk admin." : "Akun admin tidak dipakai untuk berbelanja."
    );
  }
  return user;
}
