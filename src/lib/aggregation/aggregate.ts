import type { AggType, DatasetRow } from "../config/types";

export function aggregateValues(rows: DatasetRow[], column: string | undefined, agg: AggType): number {
  if (agg === "count") return rows.length;
  if (!column) return rows.length;

  const values = rows
    .map((r) => r[column])
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));

  switch (agg) {
    case "sum":
      return values.reduce((a, b) => a + b, 0);
    case "avg":
      return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    case "min":
      return values.length ? Math.min(...values) : 0;
    case "max":
      return values.length ? Math.max(...values) : 0;
    case "countUnique": {
      const raw = rows.map((r) => r[column]).filter((v) => v !== null && v !== undefined && v !== "");
      return new Set(raw.map((v) => String(v))).size;
    }
    default:
      return rows.length;
  }
}

export interface GroupedResult {
  key: string;
  value: number;
}

export function groupAndAggregate(
  rows: DatasetRow[],
  groupColumn: string,
  agg: AggType,
  valueColumn?: string
): GroupedResult[] {
  const groups = new Map<string, DatasetRow[]>();
  for (const row of rows) {
    const raw = row[groupColumn];
    const key = raw === null || raw === undefined || raw === "" ? "(Kosong)" : String(raw);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  }
  const result: GroupedResult[] = [];
  for (const [key, groupRows] of groups) {
    result.push({ key, value: aggregateValues(groupRows, valueColumn, agg) });
  }
  return result;
}

/** Kelompokkan berdasarkan dua kolom (untuk stacked bar). */
export function groupAndAggregateStacked(
  rows: DatasetRow[],
  groupColumn: string,
  stackColumn: string,
  agg: AggType,
  valueColumn?: string
): { key: string; series: Record<string, number> }[] {
  const groups = new Map<string, DatasetRow[]>();
  for (const row of rows) {
    const raw = row[groupColumn];
    const key = raw === null || raw === undefined || raw === "" ? "(Kosong)" : String(raw);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  }
  const out: { key: string; series: Record<string, number> }[] = [];
  for (const [key, groupRows] of groups) {
    const stacked = groupAndAggregate(groupRows, stackColumn, agg, valueColumn);
    const series: Record<string, number> = {};
    for (const s of stacked) series[s.key] = s.value;
    out.push({ key, series });
  }
  return out;
}

/** Gabungkan kategori kecil menjadi "Lainnya" untuk pie/donut chart. */
export function collapseSmallSlices(data: GroupedResult[], maxSlices: number): GroupedResult[] {
  if (data.length <= maxSlices) return data;
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const top = sorted.slice(0, maxSlices - 1);
  const rest = sorted.slice(maxSlices - 1);
  const restSum = rest.reduce((a, b) => a + b.value, 0);
  return [...top, { key: "Lainnya", value: restSum }];
}
