"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminTable } from "@/components/admin/admin-table";
import { Button } from "@/components/ui/button";
import { notify, notifyError, send } from "@/lib/client";
import type { AdminMessage } from "@/lib/server/admin";
import { formatDate } from "@/lib/utils";

export function MessagesAdmin({ messages }: { messages: AdminMessage[] }) {
  const router = useRouter();
  const [openId, setOpenId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const open = messages.find((message) => message.id === openId);

  const markDone = async (id: number) => {
    setSending(true);
    try {
      await send("PATCH", `/api/admin/messages/${id}`, { done: true });
      notify("Pesan ditandai selesai");
      router.refresh();
    } catch (error) {
      notifyError(error);
    }
    setSending(false);
  };

  return (
    <div className="space-y-6">
      {open && (
        <section aria-live="polite" className="space-y-3 rounded-xl border p-5">
          <h2 className="text-lg font-semibold">Isi pesan</h2>
          <p className="text-sm">
            <strong>{open.name}</strong> <span className="text-muted-foreground">{open.email}</span>
          </p>
          <p className="whitespace-pre-line break-words">{open.message}</p>
          {open.done ? (
            <p className="text-sm text-muted-foreground">Sudah selesai</p>
          ) : (
            <Button className="h-10 rounded-full px-5" disabled={sending} onClick={() => markDone(open.id)}>
              Tandai selesai
            </Button>
          )}
        </section>
      )}
      <AdminTable
        rows={messages}
        columns={["Nama", "Email", "Tanggal", "Status", "Aksi"]}
        text={(m) => `${m.name} ${m.email} ${m.message} ${m.done ? "selesai" : "baru"}`}
        render={(m) => (
          <>
            <td className="font-medium">{m.name}</td>
            <td>{m.email}</td>
            <td className="whitespace-nowrap">{formatDate(m.createdAt)}</td>
            <td>{m.done ? <span className="text-muted-foreground">Selesai</span> : "Baru"}</td>
            <td>
              <Button variant="outline" className="h-9" onClick={() => setOpenId(m.id)} aria-label={`Baca pesan ${m.name}`}>
                Baca
              </Button>
            </td>
          </>
        )}
      />
    </div>
  );
}
