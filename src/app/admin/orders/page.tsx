import { OrdersAdmin } from "@/components/admin/orders-admin";
import { listAllOrders } from "@/lib/server/orders";
import { requirePageUser } from "@/lib/server/page";

export default async function AdminOrdersPage() {
  await requirePageUser("admin", "/admin/orders");
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Kelola pesanan</h1>
      <OrdersAdmin orders={await listAllOrders()} />
    </>
  );
}
