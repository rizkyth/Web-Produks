import { requireUser } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { createReview, listReviews } from "@/lib/server/products";
import { parseId, parseReview } from "@/lib/server/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  return respond(async () => listReviews(parseId((await params).id)));
}

export async function POST(request: Request, { params }: Context) {
  return respond(async () => {
    const user = await requireUser("customer");
    const id = parseId((await params).id);
    await createReview(user, id, parseReview(await readJson(request)));
    return { ok: true };
  }, 201);
}
