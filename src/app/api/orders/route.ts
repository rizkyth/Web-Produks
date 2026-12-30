import { requireUser } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { createOrder, listOrders } from "@/lib/server/orders";
import { parseCheckout } from "@/lib/server/validation";

export async function GET() {
  return respond(async () => listOrders((await requireUser("customer")).id));
}

export async function POST(request: Request) {
  return respond(async () => {
    const user = await requireUser("customer");
    return createOrder(user.id, parseCheckout(await readJson(request)));
  }, 201);
}
