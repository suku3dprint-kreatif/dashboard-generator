import type { Dataset, KpiWidget } from "@/lib/config/types";
import { aggregateValues } from "@/lib/aggregation/aggregate";
import { getFilteredRows } from "@/lib/aggregation/filter";
import { useDashboardStore } from "@/lib/store/useDashboardStore";

const AGG_LABEL: Record<string, string> = {
  count: "Jumlah Baris",
  sum: "Jumlah",
  avg: "Rata-rata",
  min: "Minimum",
  max: "Maksimum",
  countUnique: "Jumlah Unik",
};

function formatNumber(n: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n);
}

export function KpiWidgetView({ widget, dataset, rows }: { widget: KpiWidget; dataset: Dataset; rows: Dataset["rows"] }) {
  const { globalFilters, crossFilters } = useDashboardStore();
  const value = aggregateValues(rows, widget.column, widget.agg);

  let compareValue: number | null = null;
  if (widget.compare?.enabled) {
    const compareRows = getFilteredRows(dataset.rows, dataset.id, widget.compare.filters, globalFilters, crossFilters);
    compareValue = aggregateValues(compareRows, widget.column, widget.agg);
  }

  const delta = compareValue !== null ? value - compareValue : null;
  const pct = compareValue && compareValue !== 0 ? (delta! / compareValue) * 100 : null;

  return (
    <div className="flex h-full flex-col justify-center gap-1">
      <div className="text-4xl font-semibold tracking-tight text-foreground">{formatNumber(value)}</div>
      <div className="text-xs text-muted">{AGG_LABEL[widget.agg]}{widget.column ? ` · ${widget.column}` : ""}</div>
      {delta !== null && (
        <div className={`mt-1 flex items-center gap-1 text-xs font-medium ${delta >= 0 ? "text-emerald-600" : "text-red-600"}`}>
          <span>{delta >= 0 ? "▲" : "▼"}</span>
          <span>{formatNumber(Math.abs(delta))}</span>
          {pct !== null && <span className="text-muted">({pct >= 0 ? "+" : ""}{pct.toFixed(1)}%)</span>}
          {widget.compare?.label && <span className="text-muted">vs {widget.compare.label}</span>}
        </div>
      )}
    </div>
  );
}
