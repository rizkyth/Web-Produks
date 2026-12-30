import { MessagesAdmin } from "@/components/admin/messages-admin";
import { listMessages } from "@/lib/server/admin";
import { requirePageUser } from "@/lib/server/page";

export default async function AdminMessagesPage() {
  await requirePageUser("admin", "/admin/messages");
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Pesan kontak</h1>
      <MessagesAdmin messages={await listMessages()} />
    </>
  );
}
