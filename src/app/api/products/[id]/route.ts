import { respond } from "@/lib/server/http";
import { getProduct } from "@/lib/server/products";
import { parseId } from "@/lib/server/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return respond(async () => getProduct(parseId((await params).id)));
}
