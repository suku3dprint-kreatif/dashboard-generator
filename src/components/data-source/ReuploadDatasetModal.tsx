"use client";

import { useRef, useState } from "react";
import type { Dataset } from "@/lib/config/types";
import { parseFileInWorker } from "@/lib/parsing/parseFile";
import { buildDataset } from "@/lib/parsing/buildDataset";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

export function ReuploadDatasetModal({
  dataset,
  onClose,
  onLoaded,
}: {
  dataset: Dataset;
  onClose: () => void;
  onLoaded: (dataset: Dataset) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    try {
      const result = await parseFileInWorker(file);
      const overrides: Record<string, Dataset["columns"][number]["type"]> = {};
      for (const c of dataset.columns) overrides[c.key] = c.type;
      const rebuilt = buildDataset({
        name: dataset.name,
        source: { kind: "file", fileName: file.name },
        matrix: result.matrix,
        headerRowIndex: dataset.headerRowIndex,
        columnTypeOverrides: overrides,
      });
      onLoaded({ ...rebuilt, id: dataset.id, placeholder: false });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memproses berkas.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title={`Unggah Ulang: ${dataset.name}`} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted">
          Dashboard ini berasal dari konfigurasi yang dibagikan. Untuk melihat data dari dataset &quot;{dataset.name}&quot;
          (Mode Berkas), unggah kembali berkas sumbernya. Susunan kolom yang sudah dikonfigurasi akan tetap dipakai.
        </p>
        <div
          className="cursor-pointer rounded-md border-2 border-dashed border-border p-6 text-center text-sm text-muted hover:border-accent hover:text-accent"
          onClick={() => inputRef.current?.click()}
        >
          {loading ? "Memproses..." : "Klik untuk pilih berkas"}
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </div>
        {error && <div className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}
        <div className="flex justify-end">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
        </div>
      </div>
    </Modal>
  );
}
