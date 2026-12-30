import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/shop/empty-state";
import { StatusBadge } from "@/components/shop/order-status";
import { listOrders } from "@/lib/server/orders";
import { requirePageUser } from "@/lib/server/page";
import { formatDate, formatPrice, orderNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Riwayat pesanan" };

export default async function OrdersPage() {
  const user = await requirePageUser("customer", "/orders");
  const orders = await listOrders(user.id);
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 md:px-6">
      <h1 className="mb-8 text-3xl font-bold">Riwayat pesanan</h1>
      {orders.length === 0 ? (
        <EmptyState message="Anda belum memiliki pesanan." />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`} className="block rounded-xl border p-5 hover:border-primary">
                <span className="flex items-center justify-between gap-3">
                  <strong>Pesanan {orderNumber(order.id)}</strong>
                  <StatusBadge status={order.status} />
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {formatDate(order.createdAt)} | {order.itemCount} produk | {formatPrice(order.total)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
