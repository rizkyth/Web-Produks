import { OrderItems } from "@/components/shop/order-items";
import { STATUS_LABEL, StatusBadge } from "@/components/shop/order-status";
import type { Order } from "@/lib/server/orders";
import { cn, formatDate } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const STEPS: OrderStatus[] = ["pending", "processing", "shipped", "completed"];

export function OrderDetail({ order }: { order: Order }) {
  const current = STEPS.indexOf(order.status);
  return (
    <div className="max-w-2xl space-y-6 rounded-xl border p-5">
      <p className="text-sm text-muted-foreground">Dibuat {formatDate(order.createdAt)}</p>
      {order.status === "cancelled" ? (
        <StatusBadge status="cancelled" />
      ) : (
        <ol className="grid grid-cols-4 gap-2 text-xs sm:text-sm">
          {STEPS.map((step, i) => (
            <li
              key={step}
              aria-current={i === current ? "step" : undefined}
              className={cn(
                "border-t-4 pt-2",
                i <= current ? "border-primary font-semibold" : "text-muted-foreground"
              )}
            >
              {STATUS_LABEL[step]}
            </li>
          ))}
        </ol>
      )}
      <div className="text-sm">
        <h2 className="mb-1 font-semibold">Penerima</h2>
        <p>{order.recipientName}, {order.phone}</p>
        <p className="whitespace-pre-line break-words text-muted-foreground">{order.address}</p>
      </div>
      <OrderItems items={order.items} total={order.total} />
    </div>
  );
}
