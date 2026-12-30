import { getDb } from "./db";
import { ApiError } from "./http";
import { finalPrice } from "./products";

/** Alasan produk tidak bisa dipesan, atau null jika tidak ada masalah. */
export function cartProblem(
  product: { isActive: boolean; stock: number; minimumOrderQuantity: number },
  quantity: number
): string | null {
  if (!product.isActive) return "Produk sudah tidak dijual";
  if (product.stock < product.minimumOrderQuantity) return "Stok habis, hapus produk ini";
  if (quantity > product.stock) return `Stok tinggal ${product.stock}, kurangi jumlah`;
  if (quantity < product.minimumOrderQuantity) {
    return `Minimal pembelian ${product.minimumOrderQuantity}`;
  }
  return null;
}

export async function getCart(userId: string) {
  const rows = await getDb().cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { productId: "asc" },
  });
  const items = rows.map(({ product, quantity }) => {
    const unitPrice = finalPrice(product);
    return {
      productId: product.id,
      title: product.title,
      thumbnail: product.thumbnailUrl,
      stock: product.stock,
      minimumOrderQuantity: product.minimumOrderQuantity,
      unitPrice: unitPrice.toNumber(),
      quantity,
      subtotal: unitPrice.mul(quantity).toNumber(),
      problem: cartProblem(product, quantity),
    };
  });
  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    // Dihitung dalam sen agar tidak ada kesalahan pembulatan.
    total: items.reduce((sum, item) => sum + Math.round(item.subtotal * 100), 0) / 100,
  };
}

export type Cart = Awaited<ReturnType<typeof getCart>>;

export async function countCart(userId: string): Promise<number> {
  const result = await getDb().cartItem.aggregate({ where: { userId }, _sum: { quantity: true } });
  return result._sum.quantity ?? 0;
}

export async function setCartItem(userId: string, productId: number, quantity: number) {
  const db = getDb();
  const product = await db.product.findFirst({ where: { id: productId, isActive: true } });
  if (!product) throw new ApiError(404, "Produk tidak ditemukan.");
  const problem = cartProblem(product, quantity);
  if (problem) throw new ApiError(409, `${problem}.`);
  await db.cartItem.upsert({
    where: { userId_productId: { userId, productId } },
    create: { userId, productId, quantity },
    update: { quantity },
  });
}

export async function removeCartItem(userId: string, productId: number) {
  await getDb().cartItem.deleteMany({ where: { userId, productId } });
}
