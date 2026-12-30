import { register } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { parseRegister } from "@/lib/server/validation";

export async function POST(request: Request) {
  return respond(async () => ({ user: await register(parseRegister(await readJson(request))) }), 201);
}
