import { getCurrentUser } from "@/lib/server/auth";
import { createContactMessage } from "@/lib/server/contact";
import { readJson, respond } from "@/lib/server/http";
import { parseContact } from "@/lib/server/validation";

export async function POST(request: Request) {
  return respond(async () => {
    const input = parseContact(await readJson(request));
    await createContactMessage(input, (await getCurrentUser())?.id);
    return { ok: true };
  }, 201);
}
