import { requireUser } from "@/lib/server/auth";
import { removeCartItem, setCartItem } from "@/lib/server/cart";
import { readJson, respond } from "@/lib/server/http";
import { parseId, parseQuantity } from "@/lib/server/validation";

type Context = { params: Promise<{ productId: string }> };

export async function PUT(request: Request, { params }: Context) {
  return respond(async () => {
    const user = await requireUser("customer");
    const productId = parseId((await params).productId);
    await setCartItem(user.id, productId, parseQuantity(await readJson(request)));
    return { ok: true };
  });
}

export async function DELETE(_request: Request, { params }: Context) {
  return respond(async () => {
    const user = await requireUser("customer");
    await removeCartItem(user.id, parseId((await params).productId));
    return { ok: true };
  });
}
