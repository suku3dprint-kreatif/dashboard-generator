import type { AggType, DatasetRow } from "../config/types";
import { aggregateValues } from "./aggregate";

export type Granularity = "day" | "month" | "year";

export function bucketDate(iso: string, granularity: Granularity): string {
  if (granularity === "day") return iso;
  if (granularity === "month") return iso.slice(0, 7); // YYYY-MM
  return iso.slice(0, 4); // YYYY
}

export interface TimeSeriesPoint {
  bucket: string;
  value: number;
}

export function buildTimeSeries(
  rows: DatasetRow[],
  dateColumn: string,
  granularity: Granularity,
  agg: AggType,
  valueColumn?: string
): TimeSeriesPoint[] {
  const buckets = new Map<string, DatasetRow[]>();
  for (const row of rows) {
    const raw = row[dateColumn];
    if (typeof raw !== "string" || raw === "") continue;
    const bucket = bucketDate(raw, granularity);
    if (!buckets.has(bucket)) buckets.set(bucket, []);
    buckets.get(bucket)!.push(row);
  }
  const points: TimeSeriesPoint[] = [];
  for (const [bucket, bucketRows] of buckets) {
    points.push({ bucket, value: aggregateValues(bucketRows, valueColumn, agg) });
  }
  points.sort((a, b) => (a.bucket < b.bucket ? -1 : a.bucket > b.bucket ? 1 : 0));
  return points;
}
