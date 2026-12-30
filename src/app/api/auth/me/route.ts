import { getCurrentUser } from "@/lib/server/auth";
import { countCart } from "@/lib/server/cart";
import { respond } from "@/lib/server/http";

export async function GET() {
  return respond(async () => {
    const user = await getCurrentUser();
    return { user, cartCount: user?.role === "customer" ? await countCart(user.id) : 0 };
  });
}
