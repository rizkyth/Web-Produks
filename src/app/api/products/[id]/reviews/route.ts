import { respond } from "@/lib/server/http";
import { listReviews } from "@/lib/server/products";
import { parseId } from "@/lib/server/validation";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return respond(async () => listReviews(parseId((await params).id)));
}
