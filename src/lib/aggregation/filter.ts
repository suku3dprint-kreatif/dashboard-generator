import type { CrossFilter, DatasetRow, GlobalFilterDef, WidgetFilter } from "../config/types";

function matchesCategory(value: unknown, values?: (string | number)[]): boolean {
  if (!values || values.length === 0) return true;
  return values.map(String).includes(value === null || value === undefined ? "" : String(value));
}

function matchesNumberRange(value: unknown, range?: [number | null, number | null]): boolean {
  if (!range) return true;
  const [min, max] = range;
  if (min === null && max === null) return true;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return false;
  if (min !== null && num < min) return false;
  if (max !== null && num > max) return false;
  return true;
}

function matchesDateRange(value: unknown, range?: [string | null, string | null]): boolean {
  if (!range) return true;
  const [start, end] = range;
  if (!start && !end) return true;
  if (typeof value !== "string" || value === "") return false;
  if (start && value < start) return false;
  if (end && value > end) return false;
  return true;
}

function matchesWidgetFilter(row: DatasetRow, f: WidgetFilter): boolean {
  const value = row[f.column];
  if (f.type === "category") return matchesCategory(value, f.values);
  if (f.type === "number") return matchesNumberRange(value, f.range);
  if (f.type === "date") return matchesDateRange(value, f.dateRange);
  return true;
}

export function applyWidgetFilters(rows: DatasetRow[], filters: WidgetFilter[]): DatasetRow[] {
  if (!filters || filters.length === 0) return rows;
  return rows.filter((row) => filters.every((f) => matchesWidgetFilter(row, f)));
}

export function applyGlobalFilters(
  rows: DatasetRow[],
  datasetId: string,
  globalFilters: GlobalFilterDef[]
): DatasetRow[] {
  const relevant = globalFilters.filter((f) => f.datasetId === datasetId);
  if (relevant.length === 0) return rows;
  return rows.filter((row) =>
    relevant.every((f) => {
      const value = row[f.column];
      if (f.type === "category") return matchesCategory(value, f.values);
      if (f.type === "number") return matchesNumberRange(value, f.range);
      if (f.type === "date") return matchesDateRange(value, f.dateRange);
      return true;
    })
  );
}

export function getFilteredRows(
  rows: DatasetRow[],
  datasetId: string,
  widgetFilters: WidgetFilter[],
  globalFilters: GlobalFilterDef[],
  crossFilters: CrossFilter[]
): DatasetRow[] {
  let out = applyGlobalFilters(rows, datasetId, globalFilters);
  out = applyCrossFilters(out, datasetId, crossFilters);
  out = applyWidgetFilters(out, widgetFilters);
  return out;
}

export function applyCrossFilters(
  rows: DatasetRow[],
  datasetId: string,
  crossFilters: CrossFilter[]
): DatasetRow[] {
  const relevant = crossFilters.filter((f) => f.datasetId === datasetId);
  if (relevant.length === 0) return rows;
  return rows.filter((row) =>
    relevant.every((f) => String(row[f.column] ?? "") === String(f.value))
  );
}
