import { requireUser } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { updateOrderStatus } from "@/lib/server/orders";
import { parseOrderStatus, parseUuid } from "@/lib/server/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return respond(async () => {
    await requireUser("admin");
    const id = parseUuid((await params).id);
    await updateOrderStatus(id, parseOrderStatus(await readJson(request)));
    return { ok: true };
  });
}
