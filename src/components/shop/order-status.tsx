import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Menunggu",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium",
        status === "completed" && "border-transparent bg-primary text-primary-foreground",
        status === "cancelled" && "text-muted-foreground line-through"
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
