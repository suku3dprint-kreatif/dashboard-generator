// Deteksi kolom "kunci" yang WAJIB diperlakukan sebagai teks murni:
// NIM, NIP, NIK, No. HP/Telepon — supaya angka 0 di depan tidak hilang
// dan tidak berubah jadi notasi ilmiah.

// batas kata longgar: awal/akhir string atau karakter non-alfanumerik (spasi, _, -, .)
const b = (word: string) => new RegExp(`(?:^|[^a-z0-9])${word}(?:[^a-z0-9]|$)`, "i");

const KEY_PATTERNS = [
  b("nim"),
  b("nip"),
  b("nik"),
  b("nidn"),
  /no\.?\s*hp/i,
  /no\.?\s*telp/i,
  /no\.?\s*telepon/i,
  b("telepon"),
  b("phone"),
  b("handphone"),
  /kode\s*pos/i,
  b("npwp"),
];

export function looksLikeKeyColumn(columnName: string): boolean {
  return KEY_PATTERNS.some((re) => re.test(columnName));
}

/** Format nilai kolom kunci sebagai teks, hindari notasi ilmiah / hilangnya 0 di depan. */
export function formatKeyValue(raw: unknown): string {
  if (raw === null || raw === undefined) return "";
  if (typeof raw === "number") {
    if (Number.isInteger(raw)) return raw.toFixed(0);
    // hindari notasi ilmiah untuk angka besar
    return raw.toLocaleString("fullwide", { useGrouping: false });
  }
  return String(raw).trim();
}
