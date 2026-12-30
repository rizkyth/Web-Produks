import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDetail } from "@/components/shop/order-detail";
import { getOrder } from "@/lib/server/orders";
import { orNull, requirePageUser } from "@/lib/server/page";
import { parseUuid } from "@/lib/server/validation";
import { orderNumber } from "@/lib/utils";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requirePageUser("admin", `/admin/orders/${id}`);
  const order = await orNull(async () => getOrder(parseUuid(id)));
  if (!order) notFound();
  return (
    <>
      <Link href="/admin/orders" className="text-sm font-medium underline">← Kelola pesanan</Link>
      <h1 className="mb-6 mt-3 text-3xl font-bold">Pesanan {orderNumber(order.id)}</h1>
      <OrderDetail order={order} />
    </>
  );
}
