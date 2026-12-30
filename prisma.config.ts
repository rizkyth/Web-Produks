import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Sama seperti Next.js, .env.local didahulukan.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrasi butuh koneksi langsung, bukan lewat pooler.
    url: process.env.DATABASE_URL_UNPOOLED ?? "",
  },
});
