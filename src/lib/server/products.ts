import { Prisma } from "@/generated/prisma/client";
import { getDb } from "./db";
import { ApiError } from "./http";
import type { ProductQuery, ReviewInput } from "./validation";

const LOW_STOCK = 5;

type ProductRow = Prisma.ProductGetPayload<{ include: { category: true } }>;

function availabilityStatus(stock: number): string {
  if (stock === 0) return "Out of Stock";
  return stock <= LOW_STOCK ? "Low Stock" : "In Stock";
}

/** Harga setelah diskon, dibulatkan ke sen. Dipakai katalog, keranjang, dan pesanan. */
export function finalPrice(row: { price: Prisma.Decimal; discountPercentage: Prisma.Decimal }) {
  return row.price
    .mul(new Prisma.Decimal(100).sub(row.discountPercentage))
    .div(100)
    .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
}

// Nama kolom mengikuti DummyJSON agar komponen yang ada tetap dapat dipakai.
function toProduct(row: ProductRow, rating: number) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category.slug,
    price: row.price.toNumber(),
    discountPercentage: row.discountPercentage.toNumber(),
    finalPrice: finalPrice(row).toNumber(),
    rating: Math.round(rating * 100) / 100,
    stock: row.stock,
    tags: row.tags,
    brand: row.brand ?? undefined,
    sku: row.sku,
    warrantyInformation: row.warrantyInformation ?? "",
    shippingInformation: row.shippingInformation ?? "",
    availabilityStatus: availabilityStatus(row.stock),
    returnPolicy: row.returnPolicy ?? "",
    minimumOrderQuantity: row.minimumOrderQuantity,
    thumbnail: row.thumbnailUrl,
  };
}

async function averageRatings(productIds: number[]): Promise<Map<number, number>> {
  const rows = await getDb().review.groupBy({
    by: ["productId"],
    where: { productId: { in: productIds } },
    _avg: { rating: true },
  });
  return new Map(rows.map((r) => [r.productId, r._avg.rating ?? 0]));
}

export async function listProducts({ q, category, limit, skip }: ProductQuery) {
  const db = getDb();
  // Tanpa ini, % dan _ dianggap sebagai wildcard oleh PostgreSQL.
  const contains = q.replace(/[\\%_]/g, "\\$&");
  const match = { contains, mode: "insensitive" } as const;
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(category && { category: { slug: category } }),
    ...(q && {
      OR: [
        { title: match },
        { brand: match },
        { description: match },
        { category: { name: match } },
      ],
    }),
  };

  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      include: { category: true },
      orderBy: { id: "asc" },
      take: limit,
      skip,
    }),
    db.product.count({ where }),
  ]);
  const ratings = await averageRatings(rows.map((r) => r.id));
  return {
    products: rows.map((r) => toProduct(r, ratings.get(r.id) ?? 0)),
    total,
    skip,
    limit,
  };
}

/** Produk sesuai urutan `ids`. */
export async function productsByIds(ids: number[]) {
  const [rows, ratings] = await Promise.all([
    getDb().product.findMany({ where: { id: { in: ids } }, include: { category: true } }),
    averageRatings(ids),
  ]);
  const products = new Map(rows.map((r) => [r.id, toProduct(r, ratings.get(r.id) ?? 0)]));
  return ids.flatMap((id) => products.get(id) ?? []);
}

export async function listReviews(productId: number) {
  const product = await getDb().product.findFirst({
    where: { id: productId, isActive: true },
    select: { reviews: { orderBy: [{ createdAt: "desc" }, { id: "desc" }] } },
  });
  if (!product) throw new ApiError(404, "Produk tidak ditemukan.");
  return product.reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    date: r.createdAt.toISOString(),
    reviewerName: r.reviewerName,
  }));
}

export async function getProduct(id: number) {
  const row = await getDb().product.findFirst({
    where: { id, isActive: true },
    include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!row) throw new ApiError(404, "Produk tidak ditemukan.");
  const reviews = await listReviews(id);
  const rating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;
  return { ...toProduct(row, rating), images: row.images.map((i) => i.url), reviews };
}

export async function hasReviewed(userId: string, productId: number): Promise<boolean> {
  return (await getDb().review.count({ where: { userId, productId } })) > 0;
}

export async function createReview(
  user: { id: string; name: string },
  productId: number,
  input: ReviewInput
): Promise<void> {
  const db = getDb();
  if (!(await db.product.count({ where: { id: productId, isActive: true } }))) {
    throw new ApiError(404, "Produk tidak ditemukan.");
  }
  await db.review
    .create({ data: { ...input, productId, userId: user.id, reviewerName: user.name } })
    .catch((error: { code?: string }) => {
      if (error.code === "P2002") throw new ApiError(409, "Anda sudah mengulas produk ini.");
      throw error;
    });
}

/** Angka toko untuk beranda, dihitung dari produk yang sedang dijual. */
export async function getStoreStats() {
  const db = getDb();
  const [products, categories, reviews] = await Promise.all([
    db.product.count({ where: { isActive: true } }),
    db.category.count({ where: { products: { some: { isActive: true } } } }),
    db.review.aggregate({
      where: { product: { isActive: true } },
      _count: true,
      _avg: { rating: true },
    }),
  ]);
  return { products, categories, reviews: reviews._count, rating: reviews._avg.rating ?? 0 };
}

export async function listCategories() {
  return getDb().category.findMany({
    select: { slug: true, name: true },
    orderBy: { name: "asc" },
  });
}
