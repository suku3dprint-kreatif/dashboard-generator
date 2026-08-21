"use client";

import { useMemo, useState } from "react";
import type { ColumnType, Dataset, DatasetSource } from "@/lib/config/types";
import { buildDataset } from "@/lib/parsing/buildDataset";
import { detectHeaderRow } from "@/lib/parsing/typeDetection";
import { Button } from "../ui/Button";
import { Field, Input, Select } from "../ui/Field";

const TYPE_LABEL: Record<ColumnType, string> = {
  text: "Teks",
  number: "Angka",
  date: "Tanggal",
  category: "Kategori",
};

export function DatasetInspector({
  matrix,
  suggestedName,
  source,
  onCancel,
  onConfirm,
}: {
  matrix: unknown[][];
  suggestedName: string;
  source: DatasetSource;
  onCancel: () => void;
  onConfirm: (dataset: Dataset) => void;
}) {
  const [name, setName] = useState(suggestedName);
  const [headerRowIndex, setHeaderRowIndex] = useState(() => detectHeaderRow(matrix));
  const [typeOverrides, setTypeOverrides] = useState<Record<string, ColumnType>>({});

  const dataset = useMemo(() => {
    return buildDataset({
      name,
      source,
      matrix,
      headerRowIndex,
      columnTypeOverrides: typeOverrides,
    });
  }, [matrix, name, source, headerRowIndex, typeOverrides]);

  const previewRows = matrix.slice(0, 8);
  const maxRowOptions = Math.min(matrix.length, 10);

  const totalEmpty = Object.values(dataset.health.emptyByColumn).reduce((a, b) => a + b, 0);
  const totalInvalid = Object.values(dataset.health.invalidByColumn).reduce((a, b) => a + b, 0);
  const totalDup = Object.values(dataset.health.duplicateKeyColumns).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-4">
      <Field label="Nama dataset">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder='mis. "Mahasiswa Aktif"' />
      </Field>

      <Field label="Baris header (baris berisi nama kolom)">
        <Select
          value={headerRowIndex}
          onChange={(e) => setHeaderRowIndex(Number(e.target.value))}
        >
          {Array.from({ length: maxRowOptions }).map((_, i) => (
            <option key={i} value={i}>
              Baris {i + 1} {i === detectHeaderRow(matrix) ? "(terdeteksi otomatis)" : ""}
            </option>
          ))}
        </Select>
      </Field>

      <div>
        <div className="mb-1.5 text-xs font-medium text-muted">Pratinjau baris mentah</div>
        <div className="scrollbar-thin max-h-40 overflow-auto rounded-md border border-border">
          <table className="w-full text-xs">
            <tbody>
              {previewRows.map((row, i) => (
                <tr
                  key={i}
                  className={i === headerRowIndex ? "bg-accent-soft font-medium" : i % 2 ? "bg-gray-50" : ""}
                >
                  <td className="border-r border-border px-2 py-1 text-muted">{i + 1}</td>
                  {row.slice(0, 8).map((cell, j) => (
                    <td key={j} className="whitespace-nowrap px-2 py-1">
                      {cell === null || cell === undefined ? "" : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="mb-1.5 text-xs font-medium text-muted">Tipe kolom (koreksi bila perlu)</div>
        <div className="scrollbar-thin max-h-56 overflow-auto rounded-md border border-border">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-gray-50">
              <tr>
                <th className="px-2 py-1.5 text-left font-medium">Kolom</th>
                <th className="px-2 py-1.5 text-left font-medium">Tipe</th>
              </tr>
            </thead>
            <tbody>
              {dataset.columns.map((col) => (
                <tr key={col.key} className="border-t border-border">
                  <td className="px-2 py-1.5">
                    {col.label}
                    {col.forceText && (
                      <span className="ml-1.5 rounded bg-accent-soft px-1.5 py-0.5 text-[10px] text-accent">
                        teks kunci
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-1.5">
                    <Select
                      value={typeOverrides[col.key] ?? col.type}
                      onChange={(e) =>
                        setTypeOverrides((prev) => ({ ...prev, [col.key]: e.target.value as ColumnType }))
                      }
                      className="py-1"
                    >
                      {(Object.keys(TYPE_LABEL) as ColumnType[]).map((t) => (
                        <option key={t} value={t}>
                          {TYPE_LABEL[t]}
                        </option>
                      ))}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-md border border-border bg-gray-50 p-3 text-xs">
        <div className="mb-1.5 font-medium text-muted">Ringkasan kesehatan data</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Baris" value={dataset.health.totalRows} />
          <Stat label="Sel kosong" value={totalEmpty} warn={totalEmpty > 0} />
          <Stat label="Gagal parse" value={totalInvalid} warn={totalInvalid > 0} />
          <Stat label="Duplikat kunci" value={totalDup} warn={totalDup > 0} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onCancel}>
          Batal
        </Button>
        <Button variant="primary" onClick={() => onConfirm(dataset)}>
          Tambahkan Dataset
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div>
      <div className={`text-base font-semibold ${warn ? "text-amber-600" : "text-foreground"}`}>{value}</div>
      <div className="text-muted">{label}</div>
    </div>
  );
}
