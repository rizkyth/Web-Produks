import { randomBytes } from "node:crypto";
import { getDb } from "./db";
import { ApiError } from "./http";
import type { ProductInput } from "./validation";

const MESSAGE_LIMIT = 200;

export async function listAdminProducts() {
  const rows = await getDb().product.findMany({
    include: { category: { select: { slug: true, name: true } } },
    orderBy: { id: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category.slug,
    categoryName: row.category.name,
    brand: row.brand ?? "",
    description: row.description,
    price: row.price.toNumber(),
    discountPercentage: row.discountPercentage.toNumber(),
    stock: row.stock,
    minimumOrderQuantity: row.minimumOrderQuantity,
    isActive: row.isActive,
  }));
}

export type AdminProduct = Awaited<ReturnType<typeof listAdminProducts>>[number];

async function categoryId(slug: string): Promise<number> {
  const category = await getDb().category.findUnique({ where: { slug }, select: { id: true } });
  if (!category) throw new ApiError(400, "Kategori tidak dikenal.");
  return category.id;
}

export async function createProduct({ category, image, ...data }: Required<ProductInput>) {
  return getDb().product.create({
    data: {
      ...data,
      categoryId: await categoryId(category),
      sku: `SHB-${randomBytes(5).toString("hex").toUpperCase()}`,
      thumbnailUrl: image,
      images: { create: { url: image } },
    },
    select: { id: true },
  });
}

export async function updateProduct(id: number, { category, image, ...data }: ProductInput) {
  const db = getDb();
  const product = await db.product.findUnique({
    where: { id },
    select: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  if (!product) throw new ApiError(404, "Produk tidak ditemukan.");
  await db.product.update({
    where: { id },
    data: {
      ...data,
      ...(category !== undefined && { categoryId: await categoryId(category) }),
      // Foto baru menjadi foto utama; foto lama tetap ada di galeri.
      ...(image !== undefined && {
        thumbnailUrl: image,
        images: { create: { url: image, sortOrder: (product.images[0]?.sortOrder ?? 0) - 1 } },
      }),
    },
  });
}

export async function listMessages() {
  const rows = await getDb().contactMessage.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MESSAGE_LIMIT,
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    done: row.status === "handled",
    createdAt: row.createdAt.toISOString(),
  }));
}

export type AdminMessage = Awaited<ReturnType<typeof listMessages>>[number];

export async function setMessageDone(id: number, done: boolean): Promise<void> {
  const { count } = await getDb().contactMessage.updateMany({
    where: { id },
    data: { status: done ? "handled" : "new" },
  });
  if (count === 0) throw new ApiError(404, "Pesan tidak ditemukan.");
}
