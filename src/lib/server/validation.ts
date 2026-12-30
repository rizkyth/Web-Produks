import { ORDER_STATUSES, type OrderStatus } from "@/types";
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

export function parseId(value: string, label = "Produk"): number {
  const id = Number(value);
  if (!/^\d+$/.test(value) || id < 1 || id > MAX_ID) {
    throw new ApiError(404, `${label} tidak ditemukan.`);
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

export function parseUuid(value: string): string {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new ApiError(404, "Pesanan tidak ditemukan.");
  }
  return value;
}

function number(value: unknown, label: string, min: number, max: number, whole = true): number {
  if (typeof value !== "number" || !(value >= min && value <= max) || (whole && value % 1 !== 0)) {
    throw new ApiError(400, `${label} harus berupa ${whole ? "bilangan bulat" : "angka"} ${min} sampai ${max}.`);
  }
  // Database menyimpan dua angka di belakang koma.
  return whole ? value : Math.round(value * 100) / 100;
}

export function parseQuantity(body: unknown): number {
  return number(fields(body).quantity, "Jumlah", 1, 10_000);
}

export interface CheckoutInput {
  recipientName: string;
  phone: string;
  address: string;
}

export function parseCheckout(body: unknown): CheckoutInput {
  const data = fields(body);
  const recipientName = text(data.recipientName, "Nama penerima", 100);
  const phone = text(data.phone, "Nomor telepon", 20);
  if (!/^\+?[\d\s-]+$/.test(phone) || phone.replace(/\D/g, "").length < 8) {
    throw new ApiError(400, "Nomor telepon tidak valid.");
  }
  return { recipientName, phone, address: text(data.address, "Alamat", 500) };
}

export interface ReviewInput {
  rating: number;
  comment: string;
}

export function parseReview(body: unknown): ReviewInput {
  const data = fields(body);
  return { rating: number(data.rating, "Rating", 1, 5), comment: text(data.comment, "Ulasan", 1000) };
}

export function parseOrderStatus(body: unknown): OrderStatus {
  const status = ORDER_STATUSES.find((s) => s === fields(body).status);
  if (!status) throw new ApiError(400, "Status pesanan tidak valid.");
  return status;
}

export function parseMessageDone(body: unknown): boolean {
  const { done } = fields(body);
  if (typeof done !== "boolean") throw new ApiError(400, "Status pesan tidak valid.");
  return done;
}

export interface ProductInput {
  title?: string;
  category?: string;
  brand?: string | null;
  description?: string;
  price?: number;
  discountPercentage?: number;
  stock?: number;
  minimumOrderQuantity?: number;
  isActive?: boolean;
  image?: string;
}

const MAX_IMAGE = 400_000;

function image(value: unknown): string {
  const url = typeof value === "string" ? value : "";
  if (!url) throw new ApiError(400, "Foto produk harus dipilih.");
  if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(url)) {
    throw new ApiError(400, "Format foto tidak didukung.");
  }
  if (url.length > MAX_IMAGE) throw new ApiError(400, "Ukuran foto terlalu besar.");
  return url;
}

function flag(value: unknown): boolean {
  if (typeof value !== "boolean") throw new ApiError(400, "Status tampil tidak valid.");
  return value;
}

const PRODUCT_FIELDS: { [K in keyof ProductInput]-?: (value: unknown) => ProductInput[K] } = {
  title: (v) => text(v, "Nama produk", 200),
  category: (v) => text(v, "Kategori", 100),
  brand: (v) => (v === "" || v === null || v === undefined ? null : text(v, "Brand", 100)),
  description: (v) => text(v, "Deskripsi", 5000),
  price: (v) => number(v, "Harga", 0.01, 1_000_000, false),
  discountPercentage: (v) => number(v, "Diskon", 0, 100, false),
  stock: (v) => number(v, "Stok", 0, 1_000_000),
  minimumOrderQuantity: (v) => number(v, "Minimal beli", 1, 10_000),
  isActive: flag,
  image,
};

export function parseNewProduct(body: unknown): Required<ProductInput> {
  const data = fields(body);
  return Object.fromEntries(
    Object.entries(PRODUCT_FIELDS).map(([key, parse]) => [key, parse(data[key])])
  ) as unknown as Required<ProductInput>;
}

/** Hanya kolom yang dikirim yang diubah, agar stok terbaru tidak tertimpa. */
export function parseProductChanges(body: unknown): ProductInput {
  const data = fields(body);
  const entries = Object.entries(PRODUCT_FIELDS).filter(([key]) => data[key] !== undefined);
  if (entries.length === 0) throw new ApiError(400, "Tidak ada perubahan.");
  return Object.fromEntries(entries.map(([key, parse]) => [key, parse(data[key])]));
}
