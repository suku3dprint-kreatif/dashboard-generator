"use client";

import { useState } from "react";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import type { ColumnType, GlobalFilterDef } from "@/lib/config/types";
import { Button } from "../ui/Button";
import { Input, Select } from "../ui/Field";

function FilterControl({ filter }: { filter: GlobalFilterDef }) {
  const { datasets, upsertGlobalFilter, removeGlobalFilter } = useDashboardStore();
  const dataset = datasets.find((d) => d.id === filter.datasetId);
  if (!dataset) return null;

  const uniqueValues = Array.from(
    new Set(dataset.rows.map((r) => r[filter.column]).filter((v) => v !== null && v !== undefined && v !== ""))
  )
    .map(String)
    .sort()
    .slice(0, 300);

  return (
    <div className="flex items-center gap-1.5 rounded-md border border-border bg-white px-2 py-1.5">
      <span className="text-[11px] font-medium text-muted">{filter.column}</span>
      {filter.type === "category" && (
        <select
          multiple
          value={(filter.values ?? []).map(String)}
          onChange={(e) => {
            const values = Array.from(e.target.selectedOptions).map((o) => o.value);
            upsertGlobalFilter({ ...filter, values });
          }}
          className="max-h-24 min-w-32 rounded border border-border bg-white text-xs outline-none"
          size={Math.min(6, Math.max(2, uniqueValues.length))}
        >
          {uniqueValues.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      )}
      {filter.type === "number" && (
        <>
          <Input
            type="number"
            placeholder="min"
            className="w-16 py-0.5 text-xs"
            value={filter.range?.[0] ?? ""}
            onChange={(e) =>
              upsertGlobalFilter({ ...filter, range: [e.target.value === "" ? null : Number(e.target.value), filter.range?.[1] ?? null] })
            }
          />
          <span className="text-muted">–</span>
          <Input
            type="number"
            placeholder="max"
            className="w-16 py-0.5 text-xs"
            value={filter.range?.[1] ?? ""}
            onChange={(e) =>
              upsertGlobalFilter({ ...filter, range: [filter.range?.[0] ?? null, e.target.value === "" ? null : Number(e.target.value)] })
            }
          />
        </>
      )}
      {filter.type === "date" && (
        <>
          <Input
            type="date"
            className="py-0.5 text-xs"
            value={filter.dateRange?.[0] ?? ""}
            onChange={(e) => upsertGlobalFilter({ ...filter, dateRange: [e.target.value || null, filter.dateRange?.[1] ?? null] })}
          />
          <span className="text-muted">–</span>
          <Input
            type="date"
            className="py-0.5 text-xs"
            value={filter.dateRange?.[1] ?? ""}
            onChange={(e) => upsertGlobalFilter({ ...filter, dateRange: [filter.dateRange?.[0] ?? null, e.target.value || null] })}
          />
        </>
      )}
      <button onClick={() => removeGlobalFilter(filter.id)} className="text-muted hover:text-red-600">
        ×
      </button>
    </div>
  );
}

function AddFilterMenu() {
  const { datasets, upsertGlobalFilter } = useDashboardStore();
  const [open, setOpen] = useState(false);
  const [datasetId, setDatasetId] = useState(datasets[0]?.id ?? "");
  const dataset = datasets.find((d) => d.id === datasetId) ?? datasets[0];

  if (datasets.length === 0) return null;

  return (
    <div className="relative">
      <Button size="sm" variant="secondary" onClick={() => setOpen((o) => !o)}>
        + Filter
      </Button>
      {open && (
        <div className="absolute left-0 top-full z-20 mt-1.5 w-64 rounded-md border border-border bg-white p-3 shadow-lg">
          <div className="flex flex-col gap-2">
            <Select value={dataset?.id} onChange={(e) => setDatasetId(e.target.value)} className="py-1">
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
            <div className="scrollbar-thin flex max-h-40 flex-col gap-0.5 overflow-auto">
              {dataset?.columns.map((c) => (
                <button
                  key={c.key}
                  className="rounded px-2 py-1 text-left text-xs hover:bg-gray-100"
                  onClick={() => {
                    const type: ColumnType = c.type === "date" ? "date" : c.type === "number" ? "number" : "category";
                    upsertGlobalFilter({ id: crypto.randomUUID(), datasetId: dataset.id, column: c.key, type });
                    setOpen(false);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function GlobalFilterBar() {
  const { globalFilters, crossFilters, resetGlobalFilters, presentationMode } = useDashboardStore();
  if (presentationMode) return null;

  const hasActive = globalFilters.length > 0 || crossFilters.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-gray-50/60 px-6 py-3">
      <span className="text-xs font-medium text-muted">Filter:</span>
      {globalFilters.map((f) => (
        <FilterControl key={f.id} filter={f} />
      ))}
      {crossFilters.map((c, i) => (
        <span key={i} className="flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-medium text-accent">
          {c.column}: {String(c.value)}
        </span>
      ))}
      <AddFilterMenu />
      {hasActive && (
        <button onClick={resetGlobalFilters} className="ml-1 text-xs text-muted underline hover:text-foreground">
          Reset semua filter
        </button>
      )}
    </div>
  );
}
