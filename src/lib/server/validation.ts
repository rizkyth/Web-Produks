import { ApiError } from "./http";

const MAX_ID = 2_147_483_647; // batas tipe integer PostgreSQL
const MAX_PASSWORD = 128;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function integer(value: string | null, fallback: number, min: number, max: number, name: string) {
  if (value === null) return fallback;
  const number = Number(value);
  if (!/^\d+$/.test(value) || number < min || number > max) {
    throw new ApiError(400, `${name} harus berupa angka ${min} sampai ${max}.`);
  }
  return number;
}

function text(value: unknown, label: string, max: number): string {
  const result = typeof value === "string" ? value.trim() : "";
  if (!result) throw new ApiError(400, `${label} harus diisi.`);
  if (result.length > max) throw new ApiError(400, `${label} maksimal ${max} karakter.`);
  // PostgreSQL menolak karakter kosong (NUL) di dalam teks.
  if (result.includes("\0")) throw new ApiError(400, `${label} berisi karakter tidak valid.`);
  return result;
}

function fields(body: unknown): Record<string, unknown> {
  return (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
}

function email(value: unknown): string {
  const result = text(value, "Email", 254).toLowerCase();
  if (!EMAIL.test(result)) throw new ApiError(400, "Format email tidak valid.");
  return result;
}

export function parseId(value: string): number {
  const id = Number(value);
  if (!/^\d+$/.test(value) || id < 1 || id > MAX_ID) {
    throw new ApiError(404, "Produk tidak ditemukan.");
  }
  return id;
}

export interface ProductQuery {
  q: string;
  category: string;
  limit: number;
  skip: number;
}

export function parseProductQuery(params: URLSearchParams): ProductQuery {
  const q = params.get("q")?.trim();
  const category = params.get("category")?.trim();
  return {
    q: q ? text(q, "Kata pencarian", 100) : "",
    category: category ? text(category, "Kategori", 100) : "",
    limit: integer(params.get("limit"), 12, 1, 100, "limit"),
    skip: integer(params.get("skip"), 0, 0, 1_000_000, "skip"),
  };
}

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export function parseContact(body: unknown): ContactInput {
  const data = fields(body);
  return {
    name: text(data.name, "Nama", 100),
    email: email(data.email),
    message: text(data.message, "Pesan", 2000),
  };
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}

export function parseLogin(body: unknown): LoginInput {
  const data = fields(body);
  const { password } = data;
  if (typeof password !== "string" || !password) throw new ApiError(400, "Password harus diisi.");
  if (password.length > MAX_PASSWORD) throw new ApiError(401, "Email atau password salah.");
  return { email: email(data.email), password };
}

export function parseRegister(body: unknown): RegisterInput {
  const data = fields(body);
  const name = text(data.name, "Nama", 100);
  const address = email(data.email);
  const { password } = data;
  if (typeof password !== "string" || password.length < 8 || password.length > MAX_PASSWORD) {
    throw new ApiError(400, `Password harus 8 sampai ${MAX_PASSWORD} karakter.`);
  }
  return { name, email: address, password };
}
