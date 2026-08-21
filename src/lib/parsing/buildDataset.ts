import { parseIndonesianDate } from "./dates";
import { parseIndonesianNumber } from "./numbers";
import { formatKeyValue, looksLikeKeyColumn } from "./keyColumns";
import { detectHeaderRow, inferColumnType, type RawTable } from "./typeDetection";
import type { ColumnType, DataHealthSummary, Dataset, DatasetColumn, DatasetRow, DatasetSource } from "../config/types";

function sanitizeKey(header: string, index: number, seen: Set<string>): string {
  let key = String(header ?? "").trim();
  if (key === "") key = `Kolom ${index + 1}`;
  let unique = key;
  let n = 2;
  while (seen.has(unique)) {
    unique = `${key} (${n})`;
    n++;
  }
  seen.add(unique);
  return unique;
}

export interface BuildDatasetOptions {
  name: string;
  source: DatasetSource;
  matrix: unknown[][]; // seluruh baris termasuk kop/judul di atas header
  headerRowIndex?: number; // override manual, jika tidak ada -> deteksi otomatis
  columnTypeOverrides?: Record<string, ColumnType>;
}

export function buildDataset(opts: BuildDatasetOptions): Dataset {
  const { matrix } = opts;
  const headerRowIndex = opts.headerRowIndex ?? detectHeaderRow(matrix);
  const headerRow = matrix[headerRowIndex] ?? [];
  const dataRows = matrix.slice(headerRowIndex + 1);

  const seen = new Set<string>();
  const headers = headerRow.map((h, i) => sanitizeKey(h == null ? "" : String(h), i, seen));

  const sampleValues: unknown[][] = headers.map((_, colIdx) =>
    dataRows.slice(0, 200).map((r) => r[colIdx])
  );

  const columns: DatasetColumn[] = headers.map((key, colIdx) => {
    const override = opts.columnTypeOverrides?.[key];
    const forceText = looksLikeKeyColumn(key);
    const type: ColumnType = override ?? (forceText ? "text" : inferColumnType(key, sampleValues[colIdx]));
    return { key, label: key, type, forceText };
  });

  const emptyByColumn: Record<string, number> = {};
  const invalidByColumn: Record<string, number> = {};
  for (const c of columns) {
    emptyByColumn[c.key] = 0;
    invalidByColumn[c.key] = 0;
  }

  const rows: DatasetRow[] = dataRows
    .filter((r) => r.some((c) => c !== null && c !== undefined && c !== ""))
    .map((r) => {
      const row: DatasetRow = {};
      columns.forEach((col, idx) => {
        const raw = r[idx];
        if (raw === null || raw === undefined || raw === "") {
          emptyByColumn[col.key]++;
          row[col.key] = null;
          return;
        }
        if (col.type === "text" || col.type === "category") {
          row[col.key] = col.forceText ? formatKeyValue(raw) : String(raw).trim();
        } else if (col.type === "number") {
          const parsed = parseIndonesianNumber(raw);
          if (!parsed.valid) invalidByColumn[col.key]++;
          row[col.key] = parsed.value;
        } else if (col.type === "date") {
          const parsed = parseIndonesianDate(raw);
          if (!parsed.valid) invalidByColumn[col.key]++;
          row[col.key] = parsed.value;
        } else {
          row[col.key] = String(raw).trim();
        }
      });
      return row;
    });

  const duplicateKeyColumns: Record<string, number> = {};
  for (const col of columns) {
    if (col.forceText) {
      const seenVals = new Map<string, number>();
      for (const row of rows) {
        const v = row[col.key];
        if (v === null || v === "") continue;
        seenVals.set(String(v), (seenVals.get(String(v)) ?? 0) + 1);
      }
      let dup = 0;
      for (const count of seenVals.values()) if (count > 1) dup += count;
      if (dup > 0) duplicateKeyColumns[col.key] = dup;
    }
  }

  const health: DataHealthSummary = {
    totalRows: rows.length,
    emptyByColumn,
    invalidByColumn,
    duplicateKeyColumns,
  };

  return {
    id: crypto.randomUUID(),
    name: opts.name,
    source: opts.source,
    headerRowIndex,
    columns,
    rows,
    health,
  };
}

export type { RawTable };
