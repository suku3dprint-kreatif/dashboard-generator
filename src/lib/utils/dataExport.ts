import * as XLSX from "xlsx";
import type { DatasetColumn, DatasetRow } from "../config/types";

export function exportRowsToXlsx(rows: DatasetRow[], columns: DatasetColumn[], fileName: string) {
  const header = columns.map((c) => c.label);
  const data = rows.map((r) => columns.map((c) => r[c.key] ?? ""));
  const sheet = XLSX.utils.aoa_to_sheet([header, ...data]);
  // paksa kolom teks-kunci (NIM/NIP/dll) tetap teks di Excel
  columns.forEach((c, colIdx) => {
    if (!c.forceText) return;
    for (let r = 0; r < data.length; r++) {
      const addr = XLSX.utils.encode_cell({ r: r + 1, c: colIdx });
      const cell = sheet[addr];
      if (cell) cell.t = "s";
    }
  });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet, "Data");
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}

export function exportRowsToCsv(rows: DatasetRow[], columns: DatasetColumn[], fileName: string) {
  const header = columns.map((c) => c.label);
  const lines = [header, ...rows.map((r) => columns.map((c) => r[c.key] ?? ""))];
  const csv = lines
    .map((line) =>
      line
        .map((cell) => {
          const s = String(cell ?? "");
          return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    )
    .join("\n");
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileName}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
