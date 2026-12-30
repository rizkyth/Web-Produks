import { createProduct, listAdminProducts } from "@/lib/server/admin";
import { requireUser } from "@/lib/server/auth";
import { readJson, respond } from "@/lib/server/http";
import { parseNewProduct } from "@/lib/server/validation";

export async function GET() {
  return respond(async () => {
    await requireUser("admin");
    return listAdminProducts();
  });
}

export async function POST(request: Request) {
  return respond(async () => {
    await requireUser("admin");
    return createProduct(parseNewProduct(await readJson(request)));
  }, 201);
}
