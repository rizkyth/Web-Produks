// Menjalankan ShopHub di laptop tanpa akun online: npm run lokal
// Database (PGlite, PostgreSQL di dalam Node.js) disimpan di luar OneDrive agar tidak rusak saat sinkronisasi.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { connect } from "node:net";
import { homedir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const HOST = "127.0.0.1";
const DB_PORT = 54329;
const WEB_PORT = process.env.PORT ?? "3000";
const dataDir = process.env.SHOPHUB_DATA_DIR ?? join(homedir(), ".shophub", "database");
const url = `postgresql://postgres:postgres@${HOST}:${DB_PORT}/postgres?sslmode=disable`;
// Nilai ini mengalahkan .env.local, sehingga database online tidak pernah tersentuh.
const env = { ...process.env, DATABASE_URL: url, DATABASE_URL_UNPOOLED: url };

const portUsed = (port) =>
  new Promise((resolve) => {
    const socket = connect(port, HOST);
    socket.once("connect", () => (socket.destroy(), resolve(true)));
    socket.once("error", () => resolve(false));
  });

let child;
function run(script, ...args) {
  return new Promise((resolve) => {
    child = spawn(process.execPath, [join("node_modules", ...script.split("/")), ...args], {
      stdio: "inherit",
      env,
    });
    child.once("exit", (code) => resolve(code ?? 0));
  });
}

// Dua proses tidak boleh membuka folder database yang sama.
if (await portUsed(DB_PORT)) {
  console.error("ShopHub lokal sudah berjalan. Tutup terminal yang lama lebih dulu.");
  process.exit(1);
}

mkdirSync(dataDir, { recursive: true });
const db = await PGlite.create(dataDir);
const server = new PGLiteSocketServer({ db, host: HOST, port: DB_PORT, maxConnections: 50 });
await server.start();
console.log(`Database lokal: ${dataDir}`);

// Ctrl+C juga diterima proses anak; tunggu sampai selesai, lalu tutup database dengan rapi.
let stopping = false;
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    stopping = true;
    if (signal === "SIGTERM") child?.kill();
  });
}

const steps = [
  ["prisma/build/index.js", "migrate", "deploy"],
  ["tsx/dist/cli.mjs", "prisma/seed.ts"],
  ["tsx/dist/cli.mjs", "scripts/local-accounts.ts"],
  ["next/dist/bin/next", "dev", "-p", WEB_PORT],
];
let code = 0;
for (const step of steps) {
  code = await run(...step);
  if (code !== 0 || stopping) break;
}
await server.stop();
await db.close();
process.exit(stopping ? 0 : code);
