"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AdminTable } from "@/components/admin/admin-table";
import { STATUS_LABEL, StatusBadge } from "@/components/shop/order-status";
import { Button } from "@/components/ui/button";
import { notify, notifyError, send } from "@/lib/client";
import type { listAllOrders } from "@/lib/server/orders";
import { formatDate, formatPrice, orderNumber } from "@/lib/utils";
import { ORDER_STATUSES, type OrderStatus } from "@/types";

type Row = Awaited<ReturnType<typeof listAllOrders>>[number];

const isFinal = (status: OrderStatus) => status === "completed" || status === "cancelled";

export function OrdersAdmin({ orders }: { orders: Row[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<{ order: Row; status: OrderStatus } | null>(null);
  const [sending, setSending] = useState(false);

  const save = async (order: Row, status: OrderStatus) => {
    setSending(true);
    try {
      await send("PATCH", `/api/admin/orders/${order.id}`, { status });
      notify(`Pesanan ${orderNumber(order.id)}: ${STATUS_LABEL[status]}`);
    } catch (error) {
      notifyError(error);
    }
    router.refresh();
    setSending(false);
  };

  const choose = (order: Row, status: OrderStatus) => {
    if (!isFinal(status)) return save(order, status);
    // Status akhir tidak dapat diubah lagi, jadi minta kepastian dulu.
    setPending({ order, status });
    dialogRef.current?.showModal();
  };

  return (
    <>
      <AdminTable
        rows={orders}
        columns={["Nomor", "Pelanggan", "Tanggal", "Total", "Status", "Aksi"]}
        text={(o) => `${orderNumber(o.id)} ${o.customer} ${formatDate(o.createdAt)} ${STATUS_LABEL[o.status]}`}
        render={(o) => (
          <>
            <td className="font-medium">{orderNumber(o.id)}</td>
            <td className="min-w-32">{o.customer}</td>
            <td className="whitespace-nowrap">{formatDate(o.createdAt)}</td>
            <td className="tabular-nums">{formatPrice(o.total)}</td>
            <td>
              {isFinal(o.status) ? (
                <StatusBadge status={o.status} />
              ) : (
                <select
                  value={o.status}
                  disabled={sending}
                  onChange={(e) => choose(o, e.target.value as OrderStatus)}
                  aria-label={`Status pesanan ${orderNumber(o.id)}`}
                  className="h-9 rounded-lg border border-input bg-background px-2"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>{STATUS_LABEL[status]}</option>
                  ))}
                </select>
              )}
            </td>
            <td className="whitespace-nowrap">
              <Link href={`/admin/orders/${o.id}`} className="font-medium underline">Lihat detail</Link>
            </td>
          </>
        )}
      />
      <p className="mt-4 text-sm text-muted-foreground">
        Membatalkan pesanan akan mengembalikan stok. Status Selesai dan Dibatalkan tidak dapat diubah lagi.
      </p>
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-text"
        className="m-auto max-w-sm rounded-xl border bg-background p-6 text-foreground backdrop:bg-black/50"
      >
        <p id="confirm-text" className="mb-5">
          {pending &&
            (pending.status === "cancelled"
              ? `Batalkan pesanan ${orderNumber(pending.order.id)}? Stok produknya akan dikembalikan.`
              : `Tandai pesanan ${orderNumber(pending.order.id)} selesai? Status ini tidak dapat diubah lagi.`)}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" className="h-10" onClick={() => dialogRef.current?.close()}>
            Tidak jadi
          </Button>
          <Button
            className="h-10"
            onClick={() => {
              dialogRef.current?.close();
              if (pending) save(pending.order, pending.status);
            }}
          >
            Ya, lanjutkan
          </Button>
        </div>
      </dialog>
    </>
  );
}
