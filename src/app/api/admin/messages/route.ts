import { listMessages } from "@/lib/server/admin";
import { requireUser } from "@/lib/server/auth";
import { respond } from "@/lib/server/http";

export async function GET() {
  return respond(async () => {
    await requireUser("admin");
    return listMessages();
  });
}
