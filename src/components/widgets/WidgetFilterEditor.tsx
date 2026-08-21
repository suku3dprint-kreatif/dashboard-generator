import type { ColumnType, Dataset, WidgetFilter } from "@/lib/config/types";
import { Button } from "../ui/Button";
import { Input, Select } from "../ui/Field";

export function WidgetFilterEditor({
  dataset,
  filters,
  onChange,
}: {
  dataset: Dataset | undefined;
  filters: WidgetFilter[];
  onChange: (filters: WidgetFilter[]) => void;
}) {
  if (!dataset) return null;

  function addFilter() {
    const col = dataset!.columns[0];
    if (!col) return;
    onChange([...filters, { column: col.key, type: col.type === "date" ? "date" : col.type === "number" ? "number" : "category" }]);
  }

  function updateFilter(idx: number, patch: Partial<WidgetFilter>) {
    const copy = [...filters];
    copy[idx] = { ...copy[idx], ...patch };
    onChange(copy);
  }

  function removeFilter(idx: number) {
    onChange(filters.filter((_, i) => i !== idx));
  }

  return (
    <div className="flex flex-col gap-2">
      {filters.map((f, idx) => {
        const col = dataset.columns.find((c) => c.key === f.column);
        const type: ColumnType = col?.type ?? f.type;
        return (
          <div key={idx} className="flex flex-wrap items-center gap-1.5 rounded-md border border-border p-2">
            <Select
              value={f.column}
              onChange={(e) => {
                const newCol = dataset.columns.find((c) => c.key === e.target.value);
                updateFilter(idx, { column: e.target.value, type: newCol?.type === "date" ? "date" : newCol?.type === "number" ? "number" : "category" });
              }}
              className="py-1"
            >
              {dataset.columns.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </Select>
            {type === "number" ? (
              <>
                <Input
                  type="number"
                  placeholder="min"
                  className="w-20 py-1"
                  value={f.range?.[0] ?? ""}
                  onChange={(e) =>
                    updateFilter(idx, { range: [e.target.value === "" ? null : Number(e.target.value), f.range?.[1] ?? null] })
                  }
                />
                <Input
                  type="number"
                  placeholder="max"
                  className="w-20 py-1"
                  value={f.range?.[1] ?? ""}
                  onChange={(e) =>
                    updateFilter(idx, { range: [f.range?.[0] ?? null, e.target.value === "" ? null : Number(e.target.value)] })
                  }
                />
              </>
            ) : type === "date" ? (
              <>
                <Input
                  type="date"
                  className="py-1"
                  value={f.dateRange?.[0] ?? ""}
                  onChange={(e) => updateFilter(idx, { dateRange: [e.target.value || null, f.dateRange?.[1] ?? null] })}
                />
                <Input
                  type="date"
                  className="py-1"
                  value={f.dateRange?.[1] ?? ""}
                  onChange={(e) => updateFilter(idx, { dateRange: [f.dateRange?.[0] ?? null, e.target.value || null] })}
                />
              </>
            ) : (
              <Input
                placeholder="nilai1, nilai2, ..."
                className="min-w-40 flex-1 py-1"
                value={(f.values ?? []).join(", ")}
                onChange={(e) =>
                  updateFilter(idx, {
                    values: e.target.value
                      .split(",")
                      .map((v) => v.trim())
                      .filter(Boolean),
                  })
                }
              />
            )}
            <button onClick={() => removeFilter(idx)} className="ml-auto text-xs text-red-500 hover:underline">
              Hapus
            </button>
          </div>
        );
      })}
      <Button size="sm" variant="secondary" onClick={addFilter} className="self-start">
        + Tambah Filter Kartu
      </Button>
    </div>
  );
}
