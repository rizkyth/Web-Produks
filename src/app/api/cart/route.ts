import { requireUser } from "@/lib/server/auth";
import { getCart } from "@/lib/server/cart";
import { respond } from "@/lib/server/http";

export async function GET() {
  return respond(async () => getCart((await requireUser("customer")).id));
}
