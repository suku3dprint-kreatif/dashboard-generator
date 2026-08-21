"use client";

import { useState } from "react";
import type { Dataset } from "@/lib/config/types";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import { AddDatasetModal } from "./AddDatasetModal";
import { ReuploadDatasetModal } from "./ReuploadDatasetModal";
import { Button } from "../ui/Button";

export function DatasetBar() {
  const { datasets, addDataset, removeDataset, updateDataset, presentationMode } = useDashboardStore();
  const [open, setOpen] = useState(false);
  const [reuploading, setReuploading] = useState<Dataset | null>(null);

  if (presentationMode) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border px-6 py-2.5">
      <span className="text-xs font-medium text-muted">Dataset:</span>
      {datasets.length === 0 && <span className="text-xs text-muted">Belum ada dataset dimuat.</span>}
      {datasets.map((d) => {
        if (d.placeholder) {
          return (
            <span
              key={d.id}
              className="flex items-center gap-1.5 rounded-full border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 text-xs text-amber-700"
            >
              {d.name}
              <button onClick={() => setReuploading(d)} className="font-medium underline">
                Unggah Ulang
              </button>
              <button onClick={() => removeDataset(d.id)} className="text-amber-700/70 hover:text-red-600">
                ×
              </button>
            </span>
          );
        }
        const totalEmpty = Object.values(d.health.emptyByColumn).reduce((a, b) => a + b, 0);
        const totalInvalid = Object.values(d.health.invalidByColumn).reduce((a, b) => a + b, 0);
        const hasIssue = totalEmpty > 0 || totalInvalid > 0;
        return (
          <span
            key={d.id}
            title={`${d.health.totalRows} baris${hasIssue ? ` · ${totalEmpty} sel kosong, ${totalInvalid} gagal parse` : ""}`}
            className="flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1 text-xs"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${hasIssue ? "bg-amber-400" : "bg-emerald-500"}`} />
            {d.name}
            <span className="text-muted">({d.health.totalRows.toLocaleString("id-ID")})</span>
            {d.source.kind === "gsheet" && <span className="text-muted">· GSheet</span>}
            <button onClick={() => removeDataset(d.id)} className="text-muted hover:text-red-600">
              ×
            </button>
          </span>
        );
      })}
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        + Tambah Dataset
      </Button>
      {open && <AddDatasetModal onClose={() => setOpen(false)} onAdd={(d) => { addDataset(d); setOpen(false); }} />}
      {reuploading && (
        <ReuploadDatasetModal
          dataset={reuploading}
          onClose={() => setReuploading(null)}
          onLoaded={(d) => {
            updateDataset(d.id, d);
            setReuploading(null);
          }}
        />
      )}
    </div>
  );
}
