import Papa from "papaparse";

export function normalizeGoogleSheetCsvUrl(input: string): string {
  const url = input.trim();
  // Sudah berupa URL CSV publikasi (".../pub?output=csv" atau "/export?format=csv")
  if (/output=csv|format=csv/i.test(url)) return url;

  // URL edit biasa: coba ubah ke /export?format=csv (butuh "Siapa saja yang punya link" akses View,
  // tapi ini bukan pengganti publish-to-web resmi).
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match) {
    const gidMatch = url.match(/[?&#]gid=(\d+)/);
    const gid = gidMatch ? gidMatch[1] : "0";
    return `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv&gid=${gid}`;
  }
  return url;
}

export class GoogleSheetError extends Error {}

export async function fetchGoogleSheetCsv(rawUrl: string): Promise<unknown[][]> {
  const url = normalizeGoogleSheetCsvUrl(rawUrl);
  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store" });
  } catch {
    throw new GoogleSheetError(
      "Tidak bisa mengambil data dari Google Sheet. Periksa koneksi internet, atau pastikan sheet sudah dipublikasikan ke web (Berkas → Bagikan → Publikasikan di web → format CSV)."
    );
  }
  if (!res.ok) {
    throw new GoogleSheetError(
      `Sheet tidak bisa diakses (status ${res.status}). Pastikan sheet sudah dipublikasikan ke web sebagai CSV dan tautannya bisa diakses siapa pun yang punya link.`
    );
  }
  const text = await res.text();
  if (/^\s*<!DOCTYPE html/i.test(text) || /accounts\.google\.com/i.test(text)) {
    throw new GoogleSheetError(
      "Sheet ini belum dipublikasikan ke web sehingga tidak bisa diakses. Buka Google Sheets → Berkas → Bagikan → Publikasikan di web → pilih format CSV, lalu salin tautannya ke sini."
    );
  }
  const parsed = Papa.parse<string[]>(text.trim(), { skipEmptyLines: true });
  if (!parsed.data || parsed.data.length === 0) {
    throw new GoogleSheetError("Dataset kosong: tidak ada baris data yang ditemukan pada sheet ini.");
  }
  return parsed.data as unknown[][];
}
