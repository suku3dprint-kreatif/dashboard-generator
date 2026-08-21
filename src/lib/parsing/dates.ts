// Normalisasi tanggal ke format YYYY-MM-DD.
// Mendukung: serial Excel, "12/03/2024" (DD/MM/YYYY), "12-03-2024",
// "12 Maret 2024", ISO "2024-03-12".

const BULAN_ID: Record<string, number> = {
  januari: 1, jan: 1,
  februari: 2, feb: 2,
  maret: 3, mar: 3,
  april: 4, apr: 4,
  mei: 5,
  juni: 6, jun: 6,
  juli: 7, jul: 7,
  agustus: 8, agu: 8, ags: 8,
  september: 9, sep: 9, sept: 9,
  oktober: 10, okt: 10,
  november: 11, nov: 11,
  desember: 12, des: 12,
};

export interface DateParseResult {
  value: string | null; // YYYY-MM-DD
  valid: boolean;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function fromYMD(y: number, m: number, d: number): DateParseResult {
  if (m < 1 || m > 12 || d < 1 || d > 31) return { value: null, valid: false };
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return { value: null, valid: false };
  }
  return { value: `${y}-${pad(m)}-${pad(d)}`, valid: true };
}

// Serial date Excel (basis 1899-12-30, termasuk kompensasi bug tahun kabisat 1900).
// Dibatasi ke rentang serial yang masuk akal (~1954 ke atas) agar angka biasa
// seperti tahun angkatan (2021) atau IPK (3.52) tidak salah terbaca sebagai tanggal.
const MIN_PLAUSIBLE_SERIAL = 20000;
const MAX_PLAUSIBLE_SERIAL = 73050; // ~tahun 2100

function fromExcelSerial(serial: number): DateParseResult {
  if (!Number.isFinite(serial) || serial < MIN_PLAUSIBLE_SERIAL || serial > MAX_PLAUSIBLE_SERIAL) {
    return { value: null, valid: false };
  }
  const epoch = Date.UTC(1899, 11, 30);
  const ms = epoch + Math.round(serial) * 86400000;
  const date = new Date(ms);
  return fromYMD(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export function parseIndonesianDate(raw: unknown): DateParseResult {
  if (raw === null || raw === undefined) return { value: null, valid: false };

  if (raw instanceof Date) {
    return fromYMD(raw.getFullYear(), raw.getMonth() + 1, raw.getDate());
  }

  if (typeof raw === "number") {
    return fromExcelSerial(raw);
  }

  const s = String(raw).trim();
  if (s === "") return { value: null, valid: false };

  // ISO: 2024-03-12 (dengan/atau tanpa waktu)
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return fromYMD(Number(m[1]), Number(m[2]), Number(m[3]));

  // "12 Maret 2024" / "12 Mar 2024"
  m = s.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ]+)\s+(\d{4})$/);
  if (m) {
    const bulan = BULAN_ID[m[2].toLowerCase()];
    if (bulan) return fromYMD(Number(m[3]), bulan, Number(m[1]));
  }

  // "12/03/2024" atau "12-03-2024" -> DD/MM/YYYY (konvensi Indonesia)
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    return fromYMD(Number(m[3]), mo, d);
  }

  // string angka murni -> mungkin serial excel yang kebaca sebagai teks
  if (/^\d+(\.\d+)?$/.test(s)) {
    return fromExcelSerial(Number(s));
  }

  return { value: null, valid: false };
}
