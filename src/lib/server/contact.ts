import { getDb } from "./db";
import { ApiError } from "./http";
import type { ContactInput } from "./validation";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_EMAIL = 3;
const MAX_TOTAL = 50;

export async function createContactMessage(input: ContactInput, userId?: string): Promise<void> {
  const db = getDb();
  // Dihitung dari database karena memori server di Vercel tidak dipakai bersama.
  const createdAt = { gte: new Date(Date.now() - WINDOW_MS) };
  const [sameEmail, total] = await Promise.all([
    db.contactMessage.count({ where: { email: input.email, createdAt } }),
    db.contactMessage.count({ where: { createdAt } }),
  ]);
  if (sameEmail >= MAX_PER_EMAIL || total >= MAX_TOTAL) {
    throw new ApiError(429, "Terlalu banyak pesan. Silakan coba lagi dalam 10 menit.");
  }
  await db.contactMessage.create({ data: { ...input, userId } });
}
