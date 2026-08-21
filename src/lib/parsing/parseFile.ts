import type { ParseError, ParseResponse } from "../workers/parse.worker";

export interface ParseFileResult {
  matrix: unknown[][];
  sheetNames: string[];
  chosenSheet: string | null;
}

/**
 * Membaca file di Web Worker (tidak memblokir UI thread untuk file besar).
 * onProgress dipanggil berdasarkan progres pembacaan file ke memori (0-100).
 */
export function parseFileInWorker(
  file: File,
  opts: { sheetName?: string; onProgress?: (pct: number) => void } = {}
): Promise<ParseFileResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => {
      if (e.lengthComputable && opts.onProgress) {
        opts.onProgress(Math.round((e.loaded / e.total) * 60)); // baca file: 0-60%
      }
    };
    reader.onerror = () => reject(new Error("Gagal membaca berkas."));
    reader.onload = () => {
      const buffer = reader.result as ArrayBuffer;
      opts.onProgress?.(65);
      const worker = new Worker(new URL("../workers/parse.worker.ts", import.meta.url));
      const id = crypto.randomUUID();
      const isCsv = /\.csv$/i.test(file.name);

      const timeout = setTimeout(() => {
        worker.terminate();
        reject(new Error("Waktu pemrosesan berkas habis."));
      }, 120000);

      worker.onmessage = (ev: MessageEvent<ParseResponse | ParseError>) => {
        if (ev.data.id !== id) return;
        clearTimeout(timeout);
        opts.onProgress?.(100);
        worker.terminate();
        if (ev.data.ok) {
          resolve({ matrix: ev.data.matrix, sheetNames: ev.data.sheetNames, chosenSheet: ev.data.chosenSheet });
        } else {
          reject(new Error(ev.data.error));
        }
      };
      worker.onerror = (err) => {
        clearTimeout(timeout);
        worker.terminate();
        reject(new Error(err.message || "Gagal memproses berkas."));
      };
      worker.postMessage(
        { id, fileName: file.name, buffer, isCsv, sheetName: opts.sheetName },
        [buffer]
      );
    };
    reader.readAsArrayBuffer(file);
  });
}
