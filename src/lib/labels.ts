// Terjemahan data impor DummyJSON untuk ditampilkan. Data di database tidak diubah.
import { capitalize } from "@/lib/utils";

export const CATEGORY_LABELS: Record<string, string> = {
  beauty: "Kecantikan",
  fragrances: "Parfum",
  furniture: "Furnitur",
  groceries: "Bahan Makanan",
  "home-decoration": "Dekorasi Rumah",
  "kitchen-accessories": "Peralatan Dapur",
  laptops: "Laptop",
  "mens-shirts": "Kemeja Pria",
  "mens-shoes": "Sepatu Pria",
  "mens-watches": "Jam Tangan Pria",
  "mobile-accessories": "Aksesori Ponsel",
  motorcycle: "Sepeda Motor",
  "skin-care": "Perawatan Kulit",
  smartphones: "Ponsel",
  "sports-accessories": "Perlengkapan Olahraga",
  sunglasses: "Kacamata Hitam",
  tablets: "Tablet",
  tops: "Atasan",
  vehicle: "Mobil",
  "womens-bags": "Tas Wanita",
  "womens-dresses": "Gaun Wanita",
  "womens-jewellery": "Perhiasan Wanita",
  "womens-shoes": "Sepatu Wanita",
  "womens-watches": "Jam Tangan Wanita",
};

export function categoryLabel(slug: string): string {
  return CATEGORY_LABELS[slug] ?? capitalize(slug.replaceAll("-", " "));
}

const UNITS: Record<string, string> = { day: "hari", week: "minggu", month: "bulan", year: "tahun" };
const unit = (word: string) => UNITS[word.replace(/s$/, "")];

/** Menerjemahkan info pengiriman, garansi, dan pengembalian; teks lain dibiarkan. */
export function infoLabel(text: string): string {
  const fixed: Record<string, string> = {
    "": "-",
    "Ships overnight": "Tiba keesokan hari",
    "Lifetime warranty": "Garansi seumur hidup",
    "No warranty": "Tanpa garansi",
    "No return policy": "Tidak dapat dikembalikan",
  };
  if (text in fixed) return fixed[text];
  let match = text.match(/^Ships in (\S+) (business )?(days?|weeks?|months?)$/);
  if (match) return `Dikirim dalam ${match[1]} ${unit(match[3])}${match[2] ? " kerja" : ""}`;
  match = text.match(/^(\d+) (weeks?|months?|years?) warranty$/);
  if (match) return `Garansi ${match[1]} ${unit(match[2])}`;
  match = text.match(/^(\d+) days return policy$/);
  if (match) return `Dapat dikembalikan dalam ${match[1]} hari`;
  return text;
}
