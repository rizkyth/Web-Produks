import { ProductsAdmin } from "@/components/admin/products-admin";
import { listAdminProducts } from "@/lib/server/admin";
import { requirePageUser } from "@/lib/server/page";
import { listCategories } from "@/lib/server/products";

export default async function AdminProductsPage() {
  await requirePageUser("admin", "/admin/products");
  const [products, categories] = await Promise.all([listAdminProducts(), listCategories()]);
  return <ProductsAdmin products={products} categories={categories} />;
}
