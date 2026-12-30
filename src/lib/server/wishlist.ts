import { getDb } from "./db";
import { ApiError } from "./http";
import { productsByIds } from "./products";

export async function getWishlist(userId: string) {
  const rows = await getDb().wishlistItem.findMany({
    where: { userId, product: { isActive: true } },
    orderBy: [{ createdAt: "desc" }, { productId: "asc" }],
    select: { productId: true },
  });
  return productsByIds(rows.map((row) => row.productId));
}

export async function isInWishlist(userId: string, productId: number): Promise<boolean> {
  return (await getDb().wishlistItem.count({ where: { userId, productId } })) > 0;
}

export async function addToWishlist(userId: string, productId: number) {
  const db = getDb();
  if (!(await db.product.count({ where: { id: productId, isActive: true } }))) {
    throw new ApiError(404, "Produk tidak ditemukan.");
  }
  await db.wishlistItem.createMany({ data: { userId, productId }, skipDuplicates: true });
}

export async function removeFromWishlist(userId: string, productId: number) {
  await getDb().wishlistItem.deleteMany({ where: { userId, productId } });
}
