import { parseIndonesianDate } from "./dates";
import { parseIndonesianNumber } from "./numbers";
import { looksLikeKeyColumn } from "./keyColumns";
import type { ColumnType } from "../config/types";

export interface RawTable {
  headers: string[];
  rows: unknown[][];
}

/**
 * Deteksi baris header otomatis: cari baris pertama di antara 10 baris awal
 * yang selnya sebagian besar unik, non-kosong, dan bertipe teks (ciri header),
 * sementara baris-baris setelahnya punya variasi tipe data (ciri data).
 */
export function detectHeaderRow(matrix: unknown[][]): number {
  const scanLimit = Math.min(matrix.length, 10);
  let bestIndex = 0;
  let bestScore = -Infinity;

  for (let i = 0; i < scanLimit; i++) {
    const row = matrix[i];
    if (!row || row.every((c) => c === null || c === undefined || c === "")) continue;
    const nonEmpty = row.filter((c) => c !== null && c !== undefined && c !== "");
    if (nonEmpty.length === 0) continue;
    const unique = new Set(nonEmpty.map((c) => String(c).trim().toLowerCase()));
    const allText = nonEmpty.every((c) => typeof c === "string" && Number.isNaN(Number(c)));
    const uniqueness = unique.size / nonEmpty.length;

    // baris berikutnya harus punya data (bukan kosong semua)
    const nextRow = matrix[i + 1];
    const nextHasData =
      !!nextRow && nextRow.some((c) => c !== null && c !== undefined && c !== "");

    let score = uniqueness * 2 + nonEmpty.length * 0.1;
    if (allText) score += 1;
    if (!nextHasData) score -= 3;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }
  return bestIndex;
}

export function inferColumnType(
  columnName: string,
  sampleValues: unknown[]
): ColumnType {
  if (looksLikeKeyColumn(columnName)) return "text";

  const nonEmpty = sampleValues.filter((v) => v !== null && v !== undefined && v !== "");
  if (nonEmpty.length === 0) return "text";

  let numericHits = 0;
  let dateHits = 0;
  for (const v of nonEmpty) {
    if (parseIndonesianNumber(v).valid) numericHits++;
    if (parseIndonesianDate(v).valid) dateHits++;
  }

  const numericRatio = numericHits / nonEmpty.length;
  const dateRatio = dateHits / nonEmpty.length;

  if (dateRatio >= 0.8 && dateRatio >= numericRatio) return "date";
  if (numericRatio >= 0.8) return "number";

  const uniqueRatio = new Set(nonEmpty.map((v) => String(v).trim().toLowerCase())).size / nonEmpty.length;
  if (uniqueRatio <= 0.5 && nonEmpty.length >= 5) return "category";
  if (uniqueRatio <= 0.5) return "category";
  return "text";
}
