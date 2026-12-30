import { login } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { parseLogin } from "@/lib/server/validation";

export async function POST(request: Request) {
  return respond(async () => ({ user: await login(parseLogin(await readJson(request))) }));
}
