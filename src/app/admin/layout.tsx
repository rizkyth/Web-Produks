import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = { title: "Admin" };

// Hak akses diperiksa di setiap halaman dan API, bukan di sini.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container mx-auto grid gap-8 px-4 py-10 md:px-6 lg:grid-cols-[180px_minmax(0,1fr)]">
      <AdminNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
