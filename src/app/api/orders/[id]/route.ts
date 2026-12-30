import { requireUser } from "@/lib/server/auth";
import { respond } from "@/lib/server/http";
import { getOrder } from "@/lib/server/orders";
import { parseUuid } from "@/lib/server/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return respond(async () => {
    const user = await requireUser("customer");
    return getOrder(parseUuid((await params).id), user.id);
  });
}
