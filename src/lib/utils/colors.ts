// Satu warna aksen konsisten + palet kategori lembut yang dapat dibedakan.
export const ACCENT = "#2563EB"; // biru tenang, dipakai untuk KPI & elemen aksi
export const ACCENT_SOFT = "#DBEAFE";

export const CATEGORY_PALETTE = [
  "#2563EB", // biru
  "#0D9488", // teal
  "#D97706", // amber
  "#7C3AED", // ungu
  "#DC2626", // merah lembut
  "#059669", // hijau
  "#DB2777", // pink
  "#4B5563", // abu tua
  "#0891B2", // cyan
  "#CA8A04", // kuning tua
];

export function colorForIndex(i: number): string {
  return CATEGORY_PALETTE[i % CATEGORY_PALETTE.length];
}
