"use client";

import { useState } from "react";
import type { AggType, Dataset, Widget, WidgetFilter } from "@/lib/config/types";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Field, Input, Select, TextArea } from "../ui/Field";
import { WidgetFilterEditor } from "./WidgetFilterEditor";

const AGG_OPTIONS: { value: AggType; label: string }[] = [
  { value: "count", label: "Jumlah Baris" },
  { value: "sum", label: "Jumlah (Sum)" },
  { value: "avg", label: "Rata-rata" },
  { value: "min", label: "Minimum" },
  { value: "max", label: "Maksimum" },
  { value: "countUnique", label: "Hitung Unik" },
];

const WIDGET_TYPE_LABEL: Record<Widget["type"], string> = {
  kpi: "Kartu Angka (KPI)",
  bar: "Bar Chart",
  line: "Line Chart",
  pie: "Pie / Donut Chart",
  table: "Tabel",
  text: "Teks / Catatan",
};

function makeDefaultWidget(type: Widget["type"], datasetId: string): Widget {
  const base = { id: crypto.randomUUID(), title: "", datasetId, filters: [] as WidgetFilter[] };
  switch (type) {
    case "kpi":
      return { ...base, type: "kpi", agg: "count" };
    case "bar":
      return { ...base, type: "bar", categoryColumn: "", agg: "count" };
    case "line":
      return { ...base, type: "line", dateColumn: "", granularity: "month", agg: "count" };
    case "pie":
      return { ...base, type: "pie", categoryColumn: "", agg: "count", maxSlices: 6 };
    case "table":
      return { ...base, type: "table", mode: "raw" };
    case "text":
      return { ...base, type: "text", content: "", variant: "note" };
  }
}

export function WidgetConfigPanel({
  widget,
  datasets,
  onClose,
  onSave,
}: {
  widget: Widget | { type: Widget["type"] } | null;
  datasets: Dataset[];
  onClose: () => void;
  onSave: (widget: Widget) => void;
}) {
  const isNew = widget && !("id" in widget);
  const [draft, setDraft] = useState<Widget>(() => {
    if (widget && "id" in widget) return widget;
    return makeDefaultWidget((widget?.type ?? "kpi") as Widget["type"], datasets[0]?.id ?? "");
  });

  if (!widget) return null;

  const dataset = datasets.find((d) => d.id === draft.datasetId);
  const columnOptions = dataset?.columns ?? [];
  const numberColumns = columnOptions.filter((c) => c.type === "number");
  const dateColumns = columnOptions.filter((c) => c.type === "date");
  const categoryColumns = columnOptions.filter((c) => c.type === "category" || c.type === "text");

  function update(key: string, value: unknown) {
    setDraft((d) => ({ ...d, [key]: value }) as Widget);
  }

  return (
    <Modal title={isNew ? `Tambah ${WIDGET_TYPE_LABEL[draft.type]}` : `Edit ${WIDGET_TYPE_LABEL[draft.type]}`} onClose={onClose} width="max-w-xl">
      <div className="flex flex-col gap-4">
        {draft.type !== "text" && (
          <Field label="Dataset">
            <Select
              value={draft.datasetId}
              onChange={(e) => setDraft((d) => ({ ...d, datasetId: e.target.value }) as Widget)}
            >
              {datasets.length === 0 && <option value="">Belum ada dataset</option>}
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>
        )}

        {draft.type === "text" ? (
          <>
            <Field label="Jenis">
              <Select value={draft.variant} onChange={(e) => update("variant", e.target.value as "title" | "note")}>
                <option value="title">Judul Bagian</option>
                <option value="note">Catatan</option>
              </Select>
            </Field>
            <Field label="Isi">
              <TextArea rows={3} value={draft.content} onChange={(e) => update("content", e.target.value)} />
            </Field>
          </>
        ) : (
          <Field label="Judul Kartu">
            <Input value={draft.title} onChange={(e) => update("title", e.target.value)} placeholder="mis. Mahasiswa per Program Studi" />
          </Field>
        )}

        {draft.type === "kpi" && (
          <>
            <Field label="Agregasi">
              <Select value={draft.agg} onChange={(e) => update("agg", e.target.value as AggType)}>
                {AGG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
            {draft.agg !== "count" && (
              <Field label="Kolom Angka">
                <Select value={draft.column ?? ""} onChange={(e) => update("column", e.target.value)}>
                  <option value="">Pilih kolom</option>
                  {(draft.agg === "countUnique" ? columnOptions : numberColumns).map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </>
        )}

        {draft.type === "bar" && (
          <>
            <Field label="Kelompokkan berdasarkan (kategori)">
              <Select value={draft.categoryColumn} onChange={(e) => update("categoryColumn", e.target.value)}>
                <option value="">Pilih kolom</option>
                {columnOptions.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Bertumpuk berdasarkan (opsional)">
              <Select value={draft.stackColumn ?? ""} onChange={(e) => update("stackColumn", e.target.value || undefined)}>
                <option value="">(Tidak ada)</option>
                {columnOptions.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Agregasi">
              <Select value={draft.agg} onChange={(e) => update("agg", e.target.value as AggType)}>
                {AGG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
            {draft.agg !== "count" && (
              <Field label="Kolom Nilai">
                <Select value={draft.valueColumn ?? ""} onChange={(e) => update("valueColumn", e.target.value)}>
                  <option value="">Pilih kolom</option>
                  {numberColumns.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
          </>
        )}

        {draft.type === "line" && (
          <>
            <Field label="Kolom Tanggal">
              <Select value={draft.dateColumn} onChange={(e) => update("dateColumn", e.target.value)}>
                <option value="">Pilih kolom</option>
                {dateColumns.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Granularitas">
              <Select value={draft.granularity} onChange={(e) => update("granularity", e.target.value as "day" | "month" | "year")}>
                <option value="day">Harian</option>
                <option value="month">Bulanan</option>
                <option value="year">Tahunan</option>
              </Select>
            </Field>
            <Field label="Kelompokkan garis berdasarkan (opsional)">
              <Select value={draft.groupColumn ?? ""} onChange={(e) => update("groupColumn", e.target.value || undefined)}>
                <option value="">(Tidak ada)</option>
                {categoryColumns.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Agregasi">
              <Select value={draft.agg} onChange={(e) => update("agg", e.target.value as AggType)}>
                {AGG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}

        {draft.type === "pie" && (
          <>
            <Field label="Kategori">
              <Select value={draft.categoryColumn} onChange={(e) => update("categoryColumn", e.target.value)}>
                <option value="">Pilih kolom</option>
                {columnOptions.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Agregasi">
              <Select value={draft.agg} onChange={(e) => update("agg", e.target.value as AggType)}>
                {AGG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Maks. jumlah irisan (sisanya jadi 'Lainnya')">
              <Input type="number" min={2} value={draft.maxSlices} onChange={(e) => update("maxSlices", Number(e.target.value))} />
            </Field>
          </>
        )}

        {draft.type === "table" && (
          <>
            <Field label="Mode Tabel">
              <Select value={draft.mode} onChange={(e) => update("mode", e.target.value as "raw" | "pivot")}>
                <option value="raw">Data Mentah</option>
                <option value="pivot">Ringkasan (Pivot)</option>
              </Select>
            </Field>
            {draft.mode === "pivot" && (
              <div className="flex flex-col gap-3 rounded-md border border-border p-3">
                <Field label="Baris">
                  <Select
                    value={draft.pivot?.rowField ?? ""}
                    onChange={(e) => update("pivot", { ...draft.pivot, rowField: e.target.value, agg: draft.pivot?.agg ?? "count" })}
                  >
                    <option value="">Pilih kolom</option>
                    {columnOptions.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Kolom (opsional)">
                  <Select
                    value={draft.pivot?.colField ?? ""}
                    onChange={(e) =>
                      update("pivot", { ...draft.pivot, rowField: draft.pivot?.rowField ?? "", colField: e.target.value || undefined, agg: draft.pivot?.agg ?? "count" })
                    }
                  >
                    <option value="">(Tidak ada)</option>
                    {columnOptions.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Agregasi">
                  <Select
                    value={draft.pivot?.agg ?? "count"}
                    onChange={(e) => update("pivot", { ...draft.pivot, rowField: draft.pivot?.rowField ?? "", agg: e.target.value as AggType })}
                  >
                    {AGG_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            )}
          </>
        )}

        {draft.type !== "text" && (
          <div>
            <div className="mb-1.5 text-xs font-medium text-muted">Filter Khusus Kartu</div>
            <WidgetFilterEditor dataset={dataset} filters={draft.filters} onChange={(f) => update("filters", f)} />
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" onClick={() => onSave(draft)}>
            Simpan
          </Button>
        </div>
      </div>
    </Modal>
  );
}
