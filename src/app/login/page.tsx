import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun ShopHub Anda.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  return <AuthForm mode="login" next={safeNextPath(typeof next === "string" ? next : null)} />;
}
