/// <reference lib="webworker" />
import * as XLSX from "xlsx";
import Papa from "papaparse";

export interface ParseRequest {
  id: string;
  fileName: string;
  buffer: ArrayBuffer;
  isCsv: boolean;
  sheetName?: string; // untuk xlsx, kalau tidak diisi pakai sheet pertama
}

export interface ParseResponse {
  id: string;
  ok: true;
  matrix: unknown[][];
  sheetNames: string[];
  chosenSheet: string | null;
}

export interface ParseError {
  id: string;
  ok: false;
  error: string;
}

self.onmessage = (ev: MessageEvent<ParseRequest>) => {
  const { id, fileName, buffer, isCsv, sheetName } = ev.data;
  try {
    if (isCsv) {
      const text = new TextDecoder("utf-8").decode(buffer);
      const parsed = Papa.parse<string[]>(text, { skipEmptyLines: true });
      const matrix = parsed.data as unknown[][];
      const res: ParseResponse = { id, ok: true, matrix, sheetNames: [fileName], chosenSheet: fileName };
      (self as unknown as Worker).postMessage(res);
      return;
    }

    const workbook = XLSX.read(buffer, { type: "array", cellDates: false, raw: true });
    const sheetNames = workbook.SheetNames;
    const chosenSheet = sheetName && sheetNames.includes(sheetName) ? sheetName : sheetNames[0];
    const sheet = workbook.Sheets[chosenSheet];
    const matrix: unknown[][] = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      raw: true,
      defval: null,
      blankrows: false,
    });
    const res: ParseResponse = { id, ok: true, matrix, sheetNames, chosenSheet };
    (self as unknown as Worker).postMessage(res);
  } catch (err) {
    const res: ParseError = { id, ok: false, error: err instanceof Error ? err.message : String(err) };
    (self as unknown as Worker).postMessage(res);
  }
};

export {};
