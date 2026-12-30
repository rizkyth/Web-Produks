import { getCurrentUser } from "@/lib/server/auth";
import { respond } from "@/lib/server/http";

export async function GET() {
  return respond(async () => ({ user: await getCurrentUser() }));
}
