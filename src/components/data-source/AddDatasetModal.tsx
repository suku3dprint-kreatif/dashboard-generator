"use client";

import { useRef, useState } from "react";
import type { Dataset, DatasetSource } from "@/lib/config/types";
import { parseFileInWorker } from "@/lib/parsing/parseFile";
import { fetchGoogleSheetCsv, GoogleSheetError } from "@/lib/parsing/googleSheet";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Field, Input } from "../ui/Field";
import { DatasetInspector } from "./DatasetInspector";

type Mode = "file" | "gsheet";

export function AddDatasetModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (dataset: Dataset) => void;
}) {
  const [mode, setMode] = useState<Mode>("file");
  const [sheetUrl, setSheetUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [staged, setStaged] = useState<{ matrix: unknown[][]; name: string; source: DatasetSource } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setLoading(true);
    setProgress(0);
    try {
      const isSupported = /\.(xlsx|xls|csv)$/i.test(file.name);
      if (!isSupported) {
        throw new Error("Format tidak didukung. Gunakan berkas .xlsx, .xls, atau .csv.");
      }
      const result = await parseFileInWorker(file, { onProgress: setProgress });
      if (!result.matrix || result.matrix.length === 0) {
        throw new Error("Dataset kosong: berkas tidak berisi baris data.");
      }
      setStaged({
        matrix: result.matrix,
        name: file.name.replace(/\.(xlsx|xls|csv)$/i, ""),
        source: { kind: "file", fileName: file.name },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memproses berkas.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSheet() {
    setError(null);
    if (!sheetUrl.trim()) {
      setError("Tempelkan URL Google Sheet terlebih dahulu.");
      return;
    }
    setLoading(true);
    setProgress(30);
    try {
      const matrix = await fetchGoogleSheetCsv(sheetUrl);
      setProgress(100);
      setStaged({
        matrix,
        name: "Dataset dari Google Sheet",
        source: { kind: "gsheet", url: sheetUrl.trim() },
      });
    } catch (e) {
      setError(e instanceof GoogleSheetError ? e.message : "Gagal mengambil data dari Google Sheet.");
    } finally {
      setLoading(false);
    }
  }

  if (staged) {
    return (
      <Modal title="Periksa Dataset" onClose={onClose} width="max-w-2xl">
        <DatasetInspector
          matrix={staged.matrix}
          suggestedName={staged.name}
          source={staged.source}
          onCancel={() => setStaged(null)}
          onConfirm={(dataset) => onAdd(dataset)}
        />
      </Modal>
    );
  }

  return (
    <Modal title="Tambah Dataset" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="flex gap-1 rounded-md bg-gray-100 p-1 text-sm">
          <button
            className={`flex-1 rounded px-3 py-1.5 font-medium transition-colors ${mode === "file" ? "bg-white shadow-sm" : "text-muted"}`}
            onClick={() => setMode("file")}
          >
            Mode Berkas
          </button>
          <button
            className={`flex-1 rounded px-3 py-1.5 font-medium transition-colors ${mode === "gsheet" ? "bg-white shadow-sm" : "text-muted"}`}
            onClick={() => setMode("gsheet")}
          >
            Mode Google Sheet
          </button>
        </div>

        {mode === "file" ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted">
              Unggah berkas Excel (.xlsx/.xls) atau CSV. Berkas diproses sepenuhnya di peramban Anda — tidak ada
              data yang dikirim ke server mana pun.
            </p>
            <div
              className="cursor-pointer rounded-md border-2 border-dashed border-border p-6 text-center text-sm text-muted hover:border-accent hover:text-accent"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFile(f);
              }}
            >
              Klik atau seret berkas ke sini
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted">
              Tempelkan URL Google Sheet yang sudah dipublikasikan ke web (Berkas → Bagikan → Publikasikan di web →
              format CSV). Lihat halaman{" "}
              <a href="/bantuan" target="_blank" className="text-accent underline">
                Bantuan
              </a>{" "}
              untuk caranya.
            </p>
            <Field label="URL Google Sheet (CSV)">
              <Input
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
              />
            </Field>
            <Button variant="primary" onClick={handleGoogleSheet} disabled={loading}>
              Tarik Data
            </Button>
          </div>
        )}

        {loading && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        {error && <div className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}
      </div>
    </Modal>
  );
}
