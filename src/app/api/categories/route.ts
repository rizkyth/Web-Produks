import { connection } from "next/server";
import { respond } from "@/lib/server/http";
import { listCategories } from "@/lib/server/products";

export async function GET() {
  // Tanpa ini, Next.js dapat menjalankannya saat build, ketika database belum tentu ada.
  await connection();
  return respond(listCategories);
}
