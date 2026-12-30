import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDetail } from "@/components/shop/order-detail";
import { getOrder } from "@/lib/server/orders";
import { orNull, requirePageUser } from "@/lib/server/page";
import { parseUuid } from "@/lib/server/validation";
import { orderNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail pesanan" };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { id } = await params;
  const user = await requirePageUser("customer", `/orders/${id}`);
  const order = await orNull(async () => getOrder(parseUuid(id), user.id));
  if (!order) notFound();
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 md:px-6">
      <Link href="/orders" className="text-sm font-medium underline">← Riwayat pesanan</Link>
      <h1 className="mb-6 mt-3 text-3xl font-bold">Pesanan {orderNumber(order.id)}</h1>
      {(await searchParams).new && (
        <p role="status" className="mb-6 max-w-2xl rounded-xl border border-primary bg-muted p-4 font-medium">
          Pesanan berhasil dibuat.
        </p>
      )}
      <OrderDetail order={order} />
    </div>
  );
}
