import { requireUser } from "@/lib/server/auth";
import { respond } from "@/lib/server/http";
import { parseId } from "@/lib/server/validation";
import { addToWishlist, removeFromWishlist } from "@/lib/server/wishlist";

type Context = { params: Promise<{ productId: string }> };

export async function PUT(_request: Request, { params }: Context) {
  return respond(async () => {
    const user = await requireUser("customer");
    await addToWishlist(user.id, parseId((await params).productId));
    return { ok: true };
  });
}

export async function DELETE(_request: Request, { params }: Context) {
  return respond(async () => {
    const user = await requireUser("customer");
    await removeFromWishlist(user.id, parseId((await params).productId));
    return { ok: true };
  });
}
