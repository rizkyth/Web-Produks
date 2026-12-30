import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "./db";
import { ApiError } from "./http";
import type { ProductQuery } from "./validation";

const LOW_STOCK = 5;

type ProductRow = Prisma.ProductGetPayload<{ include: { category: true } }>;

function availabilityStatus(stock: number): string {
  if (stock === 0) return "Out of Stock";
  return stock <= LOW_STOCK ? "Low Stock" : "In Stock";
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

export async function listCategories() {
  return getDb().category.findMany({
    select: { slug: true, name: true },
    orderBy: { name: "asc" },
  });
}
