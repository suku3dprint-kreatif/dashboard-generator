// Model data inti Papan Data Unit.
// Prinsip: DashboardConfig adalah satu-satunya hal yang dibagikan/disimpan
// (localStorage, URL, file .json). Ia TIDAK PERNAH memuat data mentah dari
// Mode Berkas — hanya referensi dataset (nama, tipe kolom, header row) dan
// untuk Mode Google Sheet ia menyimpan URL agar data ditarik ulang saat dibuka.

export type ColumnType = "text" | "number" | "date" | "category";

export interface DatasetColumn {
  key: string; // nama kolom asli (setelah sanitasi ringan)
  label: string;
  type: ColumnType;
  /** Kolom yang selalu diperlakukan sebagai teks murni (NIM/NIP/NIK/telepon) */
  forceText?: boolean;
}

export type DatasetSource =
  | { kind: "file"; fileName: string }
  | { kind: "gsheet"; url: string };

export interface DataHealthSummary {
  totalRows: number;
  emptyByColumn: Record<string, number>;
  invalidByColumn: Record<string, number>;
  duplicateKeyColumns: Record<string, number>; // kolom yg dicek unik -> jumlah duplikat
}

export interface DatasetRow {
  [columnKey: string]: string | number | null;
}

/** Dataset lengkap dengan data — hidup di memori (store), tidak disimpan mentah di config. */
export interface Dataset {
  id: string;
  name: string;
  source: DatasetSource;
  headerRowIndex: number;
  columns: DatasetColumn[];
  rows: DatasetRow[];
  health: DataHealthSummary;
  /** true jika dataset ini dimuat dari konfigurasi yang dibagikan (Mode Berkas) dan belum diunggah ulang. */
  placeholder?: boolean;
}

/** Referensi dataset yang aman dibagikan (tanpa rows untuk Mode Berkas). */
export interface DatasetRef {
  id: string;
  name: string;
  source: DatasetSource;
  headerRowIndex: number;
  columns: DatasetColumn[];
}

export type AggType = "count" | "sum" | "avg" | "min" | "max" | "countUnique";

export interface WidgetFilter {
  column: string;
  type: ColumnType;
  values?: (string | number)[]; // kategori
  range?: [number | null, number | null]; // angka
  dateRange?: [string | null, string | null]; // tanggal ISO
}

interface WidgetBase {
  id: string;
  title: string;
  datasetId: string;
  filters: WidgetFilter[];
}

export interface KpiWidget extends WidgetBase {
  type: "kpi";
  agg: AggType;
  column?: string; // tidak perlu untuk 'count'
  compare?: {
    enabled: boolean;
    filters: WidgetFilter[]; // filter pembanding (mis. periode sebelumnya)
    label?: string;
  };
}

export interface BarWidget extends WidgetBase {
  type: "bar";
  categoryColumn: string;
  stackColumn?: string;
  agg: AggType;
  valueColumn?: string;
}

export interface LineWidget extends WidgetBase {
  type: "line";
  dateColumn: string;
  granularity: "day" | "month" | "year";
  agg: AggType;
  valueColumn?: string;
  groupColumn?: string;
}

export interface PieWidget extends WidgetBase {
  type: "pie";
  categoryColumn: string;
  agg: AggType;
  valueColumn?: string;
  maxSlices: number; // sisanya digabung "Lainnya"
}

export interface TableWidget extends WidgetBase {
  type: "table";
  mode: "raw" | "pivot";
  columns?: string[]; // untuk mode 'raw'
  pivot?: {
    rowField: string;
    colField?: string;
    valueField?: string;
    agg: AggType;
  };
}

export interface TextWidget extends WidgetBase {
  type: "text";
  content: string;
  variant: "title" | "note";
}

export type Widget =
  | KpiWidget
  | BarWidget
  | LineWidget
  | PieWidget
  | TableWidget
  | TextWidget;

export interface GlobalFilterDef {
  id: string;
  datasetId: string;
  column: string;
  type: ColumnType;
  values?: (string | number)[];
  range?: [number | null, number | null];
  dateRange?: [string | null, string | null];
}

export interface CrossFilter {
  datasetId: string;
  column: string;
  value: string | number;
}

export interface DashboardConfig {
  version: 1;
  title: string;
  datasets: DatasetRef[];
  widgets: Widget[];
  globalFilters: GlobalFilterDef[];
  createdAt: string;
}

export function emptyHealth(): DataHealthSummary {
  return { totalRows: 0, emptyByColumn: {}, invalidByColumn: {}, duplicateKeyColumns: {} };
}
