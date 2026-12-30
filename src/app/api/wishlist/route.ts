import { requireUser } from "@/lib/server/auth";
import { respond } from "@/lib/server/http";
import { getWishlist } from "@/lib/server/wishlist";

export async function GET() {
  return respond(async () => getWishlist((await requireUser("customer")).id));
}
