import type { NextRequest } from "next/server";
import { respond } from "@/lib/server/http";
import { listProducts } from "@/lib/server/products";
import { parseProductQuery } from "@/lib/server/validation";

export async function GET(request: NextRequest) {
  return respond(async () => listProducts(parseProductQuery(request.nextUrl.searchParams)));
}
