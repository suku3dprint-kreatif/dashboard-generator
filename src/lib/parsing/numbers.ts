// Normalisasi angka gaya Indonesia: "1.250,50" -> 1250.5, "Rp 1.250" -> 1250
// Aturan: titik = pemisah ribuan, koma = pemisah desimal (format Indonesia).
// Kalau string sudah format internasional murni (mis. "1250.5" tanpa koma),
// tetap dicoba diparse sebagai angka biasa.

export interface NumberParseResult {
  value: number | null;
  valid: boolean;
}

export function parseIndonesianNumber(raw: unknown): NumberParseResult {
  if (raw === null || raw === undefined) return { value: null, valid: false };
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? { value: raw, valid: true } : { value: null, valid: false };
  }
  let s = String(raw).trim();
  if (s === "") return { value: null, valid: false };

  // buang simbol mata uang/persen dan spasi
  const isPercent = /%\s*$/.test(s);
  s = s.replace(/^Rp\.?\s*/i, "").replace(/[%\s]/g, "");
  if (s === "") return { value: null, valid: false };

  const isNegative = /^-/.test(s) || /^\(.*\)$/.test(s);
  s = s.replace(/^[-()]|[()]$/g, "");

  const hasDot = s.includes(".");
  const hasComma = s.includes(",");
  let normalized: string;

  if (hasDot && hasComma) {
    // format Indonesia: titik ribuan, koma desimal
    normalized = s.replace(/\./g, "").replace(",", ".");
  } else if (hasComma && !hasDot) {
    // koma dianggap desimal (format Indonesia) kecuali ada >1 koma (ribuan bergaya lain, jarang)
    const parts = s.split(",");
    if (parts.length > 2) {
      normalized = s.replace(/,/g, "");
    } else {
      normalized = s.replace(",", ".");
    }
  } else if (hasDot && !hasComma) {
    // bisa jadi ribuan ("1.250") atau desimal internasional ("1250.5")
    const parts = s.split(".");
    const last = parts[parts.length - 1];
    if (parts.length > 1 && last.length === 3 && parts.slice(0, -1).every((p) => p.length <= 3)) {
      // pola ribuan Indonesia: "1.250" atau "12.345.678"
      normalized = s.replace(/\./g, "");
    } else {
      normalized = s;
    }
  } else {
    normalized = s;
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) return { value: null, valid: false };
  const signed = isNegative ? -num : num;
  return { value: isPercent ? signed / 100 : signed, valid: true };
}
