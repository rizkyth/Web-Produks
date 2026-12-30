import { requireUser } from "@/lib/server/auth";
import { respond } from "@/lib/server/http";
import { listAllOrders } from "@/lib/server/orders";

export async function GET() {
  return respond(async () => {
    await requireUser("admin");
    return listAllOrders();
  });
}
