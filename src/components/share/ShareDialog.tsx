"use client";

import { useRef, useState } from "react";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import { buildShareUrl, hasFileOnlyDatasets } from "@/lib/config/urlEncode";
import { downloadConfigAsJson, parseConfigFile, saveConfigToLocalStorage } from "@/lib/config/storage";
import { exportRowsToCsv, exportRowsToXlsx } from "@/lib/utils/dataExport";
import { getFilteredRows } from "@/lib/aggregation/filter";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Select } from "../ui/Field";

export function ShareDialog({ onClose }: { onClose: () => void }) {
  const store = useDashboardStore();
  const [copied, setCopied] = useState(false);
  const [exportDatasetId, setExportDatasetId] = useState(store.datasets[0]?.id ?? "");
  const importInputRef = useRef<HTMLInputElement>(null);

  const config = store.exportConfig();
  const shareUrl = buildShareUrl(config);
  const warnFileData = hasFileOnlyDatasets(config);

  async function handleCopy() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleImport(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseConfigFile(String(reader.result));
      if (!parsed) {
        alert("Berkas konfigurasi tidak valid.");
        return;
      }
      store.loadConfig(parsed);
      saveConfigToLocalStorage(parsed);
      onClose();
    };
    reader.readAsText(file);
  }

  const exportDataset = store.datasets.find((d) => d.id === exportDatasetId);

  return (
    <Modal title="Bagikan & Ekspor" onClose={onClose} width="max-w-lg">
      <div className="flex flex-col gap-5">
        <section>
          <h4 className="mb-1.5 text-xs font-semibold text-muted">Salin Link Dashboard</h4>
          <div className="flex gap-2">
            <input readOnly value={shareUrl} className="flex-1 truncate rounded-md border border-border bg-gray-50 px-2.5 py-1.5 text-xs" />
            <Button variant="primary" size="sm" onClick={handleCopy}>
              {copied ? "Tersalin!" : "Salin"}
            </Button>
          </div>
          {warnFileData && (
            <p className="mt-1.5 text-xs text-amber-600">
              Dashboard ini memakai dataset dari Mode Berkas. Data mentah tidak ikut dibagikan (demi privasi) — penerima
              perlu mengunggah ulang berkas dengan nama dataset yang sama. Dataset Mode Google Sheet akan otomatis
              ditarik ulang oleh penerima.
            </p>
          )}
        </section>

        <section>
          <h4 className="mb-1.5 text-xs font-semibold text-muted">Konfigurasi Dashboard (.json)</h4>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => downloadConfigAsJson(config)}>
              Export .json
            </Button>
            <Button size="sm" variant="secondary" onClick={() => importInputRef.current?.click()}>
              Import .json
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImport(f);
              }}
            />
          </div>
        </section>

        {store.datasets.length > 0 && (
          <section>
            <h4 className="mb-1.5 text-xs font-semibold text-muted">Export Data Hasil Filter</h4>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={exportDatasetId} onChange={(e) => setExportDatasetId(e.target.value)} className="py-1">
                {store.datasets.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="secondary"
                disabled={!exportDataset}
                onClick={() => {
                  if (!exportDataset) return;
                  const rows = getFilteredRows(exportDataset.rows, exportDataset.id, [], store.globalFilters, store.crossFilters);
                  exportRowsToXlsx(rows, exportDataset.columns, exportDataset.name);
                }}
              >
                .xlsx
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={!exportDataset}
                onClick={() => {
                  if (!exportDataset) return;
                  const rows = getFilteredRows(exportDataset.rows, exportDataset.id, [], store.globalFilters, store.crossFilters);
                  exportRowsToCsv(rows, exportDataset.columns, exportDataset.name);
                }}
              >
                .csv
              </Button>
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}
