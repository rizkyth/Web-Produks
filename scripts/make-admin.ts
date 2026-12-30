import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: [".env.local", ".env"], quiet: true });

// Menjadikan akun yang sudah terdaftar sebagai admin: npm run db:admin -- email@contoh.com
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const connectionString = process.env.DATABASE_URL_UNPOOLED;
  if (!email) throw new Error("Tulis emailnya: npm run db:admin -- email@contoh.com");
  if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED belum diisi di file .env.local");
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const { count } = await prisma.user.updateMany({ where: { email }, data: { role: "admin" } });
    console.log(count ? "Akun ini sekarang admin." : "Akun dengan email itu belum terdaftar.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
