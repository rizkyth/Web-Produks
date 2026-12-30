import { Prisma } from "@/generated/prisma/client";
import type { OrderStatus } from "@/types";
import { cartProblem } from "./cart";
import { getDb } from "./db";
import { ApiError } from "./http";
import { finalPrice } from "./products";
import type { CheckoutInput } from "./validation";

const FINAL: OrderStatus[] = ["completed", "cancelled"];
const ADMIN_LIMIT = 200;

const withItems = {
  items: { orderBy: { id: "asc" }, include: { product: { select: { thumbnailUrl: true } } } },
} satisfies Prisma.OrderInclude;

function toOrder(row: Prisma.OrderGetPayload<{ include: typeof withItems }>) {
  return {
    id: row.id,
    status: row.status as OrderStatus,
    total: row.total.toNumber(),
    recipientName: row.recipientName,
    phone: row.phone,
    address: row.address,
    createdAt: row.createdAt.toISOString(),
    items: row.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      title: item.productTitle,
      thumbnail: item.product.thumbnailUrl,
      quantity: item.quantity,
      subtotal: item.unitPrice.mul(item.quantity).toNumber(),
    })),
  };
}

export type Order = ReturnType<typeof toOrder>;

export async function createOrder(userId: string, input: CheckoutInput): Promise<{ id: string }> {
  return getDb().$transaction(
    async (tx) => {
      // Mengunci baris pengguna, sehingga klik ganda tidak membuat dua pesanan.
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;
      const cart = await tx.cartItem.findMany({
        where: { userId },
        include: { product: true },
        // Urutan tetap, agar dua checkout bersamaan tidak saling menunggu.
        orderBy: { productId: "asc" },
      });
      if (cart.length === 0) throw new ApiError(400, "Keranjang Anda masih kosong.");

      for (const { product, quantity } of cart) {
        const problem = cartProblem(product, quantity);
        if (problem) throw new ApiError(409, `${product.title}: ${problem}.`);
        // Syarat stok diperiksa lagi saat baris diubah.
        const { count } = await tx.product.updateMany({
          where: { id: product.id, isActive: true, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (count === 0) throw new ApiError(409, `${product.title}: stok tidak mencukupi.`);
      }

      const items = cart.map(({ product, quantity }) => ({
        productId: product.id,
        productTitle: product.title,
        unitPrice: finalPrice(product),
        quantity,
      }));
      const order = await tx.order.create({
        data: {
          ...input,
          userId,
          total: items.reduce(
            (sum, item) => sum.add(item.unitPrice.mul(item.quantity)),
            new Prisma.Decimal(0)
          ),
          items: { create: items },
        },
        select: { id: true },
      });
      await tx.cartItem.deleteMany({
        where: { userId, productId: { in: items.map((item) => item.productId) } },
      });
      return order;
    },
    { maxWait: 10_000, timeout: 20_000 }
  );
}

export async function listOrders(userId: string) {
  const rows = await getDb().order.findMany({
    where: { userId },
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    status: row.status as OrderStatus,
    total: row.total.toNumber(),
    createdAt: row.createdAt.toISOString(),
    itemCount: row._count.items,
  }));
}

/** Tanpa `userId`, pesanan siapa pun dapat dibaca; hanya untuk admin. */
export async function getOrder(id: string, userId?: string): Promise<Order> {
  const row = await getDb().order.findFirst({ where: { id, userId }, include: withItems });
  if (!row) throw new ApiError(404, "Pesanan tidak ditemukan.");
  return toOrder(row);
}

export async function listAllOrders() {
  const rows = await getDb().order.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: ADMIN_LIMIT,
  });
  return rows.map((row) => ({
    id: row.id,
    customer: row.user.name,
    status: row.status as OrderStatus,
    total: row.total.toNumber(),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await getDb().$transaction(
    async (tx) => {
      // Status akhir tidak dapat diubah, sehingga stok tidak bisa dikembalikan dua kali.
      const { count } = await tx.order.updateMany({
        where: { id, status: { notIn: FINAL } },
        data: { status },
      });
      if (count === 0) {
        if (await tx.order.count({ where: { id } })) {
          throw new ApiError(409, "Pesanan yang selesai atau dibatalkan tidak dapat diubah.");
        }
        throw new ApiError(404, "Pesanan tidak ditemukan.");
      }
      if (status !== "cancelled") return;
      const items = await tx.orderItem.findMany({
        where: { orderId: id },
        orderBy: { productId: "asc" },
      });
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    },
    { maxWait: 10_000, timeout: 20_000 }
  );
}
