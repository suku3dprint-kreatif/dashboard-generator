import { useMemo, useRef, useState } from "react";
import type { Dataset, DatasetRow, TableWidget } from "@/lib/config/types";
import { aggregateValues } from "@/lib/aggregation/aggregate";

const ROW_HEIGHT = 30;
const VIEWPORT_ROWS = 10;

function RawTable({ rows, dataset, columns }: { rows: DatasetRow[]; dataset: Dataset; columns?: string[] }) {
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const cols = columns && columns.length > 0 ? dataset.columns.filter((c) => columns.includes(c.key)) : dataset.columns;

  const filtered = useMemo(() => {
    let out = rows;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      out = out.filter((r) => cols.some((c) => String(r[c.key] ?? "").toLowerCase().includes(q)));
    }
    if (sortCol) {
      out = [...out].sort((a, b) => {
        const av = a[sortCol];
        const bv = b[sortCol];
        if (av === bv) return 0;
        if (av === null || av === undefined) return 1;
        if (bv === null || bv === undefined) return -1;
        return (av < bv ? -1 : 1) * sortDir;
      });
    }
    return out;
  }, [rows, search, sortCol, sortDir, cols]);

  const viewportHeight = ROW_HEIGHT * VIEWPORT_ROWS;
  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 3);
  const endIdx = Math.min(filtered.length, startIdx + VIEWPORT_ROWS + 6);
  const visible = filtered.slice(startIdx, endIdx);

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <input
          placeholder="Cari..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-40 rounded-md border border-border px-2 py-1 text-xs outline-none focus:border-accent"
        />
        <span className="text-[11px] text-muted">{filtered.length.toLocaleString("id-ID")} baris</span>
      </div>
      <div
        ref={containerRef}
        className="scrollbar-thin flex-1 overflow-auto rounded-md border border-border"
        style={{ maxHeight: viewportHeight }}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      >
        <table className="w-full border-collapse text-xs">
          <thead className="sticky top-0 z-10 bg-gray-50">
            <tr>
              {cols.map((c) => (
                <th
                  key={c.key}
                  className="cursor-pointer whitespace-nowrap border-b border-border px-2 py-1.5 text-left font-medium hover:bg-gray-100"
                  onClick={() => {
                    if (sortCol === c.key) setSortDir((d) => (d === 1 ? -1 : 1));
                    else {
                      setSortCol(c.key);
                      setSortDir(1);
                    }
                  }}
                >
                  {c.label} {sortCol === c.key ? (sortDir === 1 ? "▲" : "▼") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody style={{ height: filtered.length * ROW_HEIGHT }}>
            <tr style={{ height: startIdx * ROW_HEIGHT }} />
            {visible.map((row, i) => (
              <tr key={startIdx + i} className="border-b border-border" style={{ height: ROW_HEIGHT }}>
                {cols.map((c) => (
                  <td key={c.key} className="whitespace-nowrap px-2 py-1">
                    {row[c.key] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
            <tr style={{ height: Math.max(0, (filtered.length - endIdx) * ROW_HEIGHT) }} />
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PivotTable({ rows, widget }: { rows: DatasetRow[]; widget: TableWidget }) {
  const pivot = widget.pivot!;
  const rowKeys = useMemo(() => {
    const s = new Set<string>();
    for (const r of rows) s.add(String(r[pivot.rowField] ?? "(Kosong)"));
    return Array.from(s).sort();
  }, [rows, pivot.rowField]);

  const colKeys = useMemo(() => {
    if (!pivot.colField) return ["Total"];
    const s = new Set<string>();
    for (const r of rows) s.add(String(r[pivot.colField!] ?? "(Kosong)"));
    return Array.from(s).sort();
  }, [rows, pivot.colField]);

  const matrix = useMemo(() => {
    const m: Record<string, Record<string, DatasetRow[]>> = {};
    for (const rk of rowKeys) {
      m[rk] = {};
      for (const ck of colKeys) m[rk][ck] = [];
    }
    for (const r of rows) {
      const rk = String(r[pivot.rowField] ?? "(Kosong)");
      const ck = pivot.colField ? String(r[pivot.colField] ?? "(Kosong)") : "Total";
      m[rk]?.[ck]?.push(r);
    }
    return m;
  }, [rows, rowKeys, colKeys, pivot]);

  return (
    <div className="scrollbar-thin h-full overflow-auto rounded-md border border-border">
      <table className="w-full border-collapse text-xs">
        <thead className="sticky top-0 bg-gray-50">
          <tr>
            <th className="border-b border-r border-border px-2 py-1.5 text-left font-medium">{pivot.rowField}</th>
            {colKeys.map((ck) => (
              <th key={ck} className="border-b border-border px-2 py-1.5 text-right font-medium">
                {ck}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowKeys.map((rk) => (
            <tr key={rk} className="border-b border-border">
              <td className="border-r border-border px-2 py-1 font-medium">{rk}</td>
              {colKeys.map((ck) => (
                <td key={ck} className="px-2 py-1 text-right tabular-nums">
                  {new Intl.NumberFormat("id-ID").format(aggregateValues(matrix[rk][ck], pivot.valueField, pivot.agg))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TableWidgetView({ widget, dataset, rows }: { widget: TableWidget; dataset: Dataset; rows: DatasetRow[] }) {
  if (widget.mode === "pivot" && widget.pivot) {
    return <PivotTable rows={rows} widget={widget} />;
  }
  return <RawTable rows={rows} dataset={dataset} columns={widget.columns} />;
}
