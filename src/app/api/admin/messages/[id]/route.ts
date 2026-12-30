import { setMessageDone } from "@/lib/server/admin";
import { requireUser } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { parseId, parseMessageDone } from "@/lib/server/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return respond(async () => {
    await requireUser("admin");
    const id = parseId((await params).id, "Pesan");
    await setMessageDone(id, parseMessageDone(await readJson(request)));
    return { ok: true };
  });
}
