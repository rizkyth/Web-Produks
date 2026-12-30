import { createContactMessage } from "@/lib/server/contact";
import { readJson, respond } from "@/lib/server/http";
import { parseContact } from "@/lib/server/validation";

export async function POST(request: Request) {
  return respond(async () => {
    await createContactMessage(parseContact(await readJson(request)));
    return { ok: true };
  }, 201);
}
