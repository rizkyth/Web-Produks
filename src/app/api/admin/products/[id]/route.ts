import { updateProduct } from "@/lib/server/admin";
import { requireUser } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { parseId, parseProductChanges } from "@/lib/server/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return respond(async () => {
    await requireUser("admin");
    const id = parseId((await params).id);
    await updateProduct(id, parseProductChanges(await readJson(request)));
    return { ok: true };
  });
}
