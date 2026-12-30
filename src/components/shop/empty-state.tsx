import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyState({
  message,
  href = "/products",
  action = "Lihat produk",
}: {
  message: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="space-y-5 rounded-xl border border-dashed py-16 text-center">
      <p className="px-4 text-muted-foreground">{message}</p>
      <Link href={href} className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-6")}>
        {action}
      </Link>
    </div>
  );
}
