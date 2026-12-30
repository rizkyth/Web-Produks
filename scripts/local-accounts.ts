import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/server/password";

// Akun contoh untuk mencoba aplikasi. Hanya untuk database di laptop ini.
const PASSWORD = "contoh123";
const ACCOUNTS = [
  { name: "Dewi Pelanggan", email: "pelanggan@contoh.com", role: "customer" },
  { name: "Admin Toko", email: "admin@contoh.com", role: "admin" },
] as const;

async function main() {
  const connectionString = process.env.DATABASE_URL ?? "";
  if (!URL.canParse(connectionString) || new URL(connectionString).hostname !== "127.0.0.1") {
    throw new Error("Akun contoh hanya boleh dibuat di database lokal.");
  }
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const passwordHash = await hashPassword(PASSWORD);
    await prisma.user.createMany({
      data: ACCOUNTS.map((account) => ({ ...account, passwordHash })),
      skipDuplicates: true,
    });
    console.log(`Akun contoh: ${ACCOUNTS.map((a) => a.email).join(", ")} (password ${PASSWORD})`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
