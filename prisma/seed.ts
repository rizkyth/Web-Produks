import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { Category, ProductDetail } from "../src/types";

config({ path: [".env.local", ".env"], quiet: true });

// Mengisi data awal dari DummyJSON satu kali, ke database yang masih kosong.

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`Gagal mengambil ${url}: ${res.status}`);
  return res.json();
}

async function main() {
  const connectionString = process.env.DATABASE_URL_UNPOOLED;
  if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED belum diisi di file .env.local");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    const existing = (await prisma.product.count()) + (await prisma.category.count());
    if (existing > 0) {
      console.log("Database sudah berisi produk atau kategori. Tidak ada yang diubah.");
      return;
    }

    const [{ products, total }, categories] = await Promise.all([
      getJson<{ products: ProductDetail[]; total: number }>("https://dummyjson.com/products?limit=0"),
      getJson<Category[]>("https://dummyjson.com/products/categories"),
    ]);
    if (products.length === 0 || products.length !== total) {
      throw new Error(`Data tidak lengkap: ${products.length} dari ${total} produk`);
    }

    const categoryIds = new Map(categories.map((c, i) => [c.slug, i + 1]));
    const categoryId = (slug: string) => {
      const id = categoryIds.get(slug);
      if (!id) throw new Error(`Kategori tidak dikenal: ${slug}`);
      return id;
    };

    // Satu transaksi: jika satu langkah gagal, database tetap kosong.
    await prisma.$transaction([
      prisma.category.createMany({
        data: categories.map((c, i) => ({ id: i + 1, slug: c.slug, name: c.name })),
      }),
      prisma.product.createMany({
        // ID dipertahankan agar alamat /products/:id tidak berubah.
        data: products.map((p) => ({
          id: p.id,
          categoryId: categoryId(p.category),
          sku: p.sku,
          title: p.title,
          description: p.description,
          brand: p.brand || null,
          price: p.price,
          discountPercentage: p.discountPercentage,
          stock: p.stock,
          minimumOrderQuantity: p.minimumOrderQuantity,
          shippingInformation: p.shippingInformation,
          warrantyInformation: p.warrantyInformation,
          returnPolicy: p.returnPolicy,
          tags: p.tags,
          thumbnailUrl: p.thumbnail,
        })),
      }),
      prisma.productImage.createMany({
        data: products.flatMap((p) =>
          p.images.map((url, sortOrder) => ({ productId: p.id, url, sortOrder }))
        ),
      }),
      prisma.review.createMany({
        // Email pengulas sengaja tidak disimpan.
        data: products.flatMap((p) =>
          p.reviews.map((r) => ({
            productId: p.id,
            reviewerName: r.reviewerName,
            rating: r.rating,
            comment: r.comment,
            createdAt: new Date(r.date),
          }))
        ),
      }),
      // ID diisi manual, jadi penghitung otomatisnya perlu dimajukan.
      prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT max(id) FROM categories))`,
      prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT max(id) FROM products))`,
    ]);

    const [c, p, i, r] = await Promise.all([
      prisma.category.count(),
      prisma.product.count(),
      prisma.productImage.count(),
      prisma.review.count(),
    ]);
    console.log(`Selesai: ${c} kategori, ${p} produk, ${i} foto, ${r} ulasan.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
