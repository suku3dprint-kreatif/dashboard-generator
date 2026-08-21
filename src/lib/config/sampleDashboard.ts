import type { Dataset, DashboardConfig, Widget } from "./types";

export function buildSampleDashboardConfig(datasets: Dataset[]): DashboardConfig {
  const mhs = datasets.find((d) => d.name === "Mahasiswa Aktif")!;
  const dosen = datasets.find((d) => d.name === "Dosen")!;
  const kegiatan = datasets.find((d) => d.name === "Kegiatan 2025")!;

  const widgets: Widget[] = [
    {
      id: crypto.randomUUID(),
      type: "text",
      title: "",
      datasetId: mhs.id,
      filters: [],
      content: "Ringkasan Unit — Contoh Data",
      variant: "title",
    },
    {
      id: crypto.randomUUID(),
      type: "kpi",
      title: "Total Mahasiswa",
      datasetId: mhs.id,
      filters: [],
      agg: "count",
    },
    {
      id: crypto.randomUUID(),
      type: "kpi",
      title: "Mahasiswa Aktif",
      datasetId: mhs.id,
      filters: [{ column: "Status", type: "category", values: ["Aktif"] }],
      agg: "count",
    },
    {
      id: crypto.randomUUID(),
      type: "kpi",
      title: "Rata-rata IPK",
      datasetId: mhs.id,
      filters: [],
      agg: "avg",
      column: "IPK",
    },
    {
      id: crypto.randomUUID(),
      type: "kpi",
      title: "Jumlah Dosen",
      datasetId: dosen.id,
      filters: [],
      agg: "count",
    },
    {
      id: crypto.randomUUID(),
      type: "bar",
      title: "Mahasiswa per Program Studi",
      datasetId: mhs.id,
      filters: [],
      categoryColumn: "Program Studi",
      agg: "count",
    },
    {
      id: crypto.randomUUID(),
      type: "bar",
      title: "Mahasiswa per Angkatan berdasarkan Status",
      datasetId: mhs.id,
      filters: [],
      categoryColumn: "Angkatan",
      stackColumn: "Status",
      agg: "count",
    },
    {
      id: crypto.randomUUID(),
      type: "pie",
      title: "Komposisi Status Mahasiswa",
      datasetId: mhs.id,
      filters: [],
      categoryColumn: "Status",
      agg: "count",
      maxSlices: 6,
    },
    {
      id: crypto.randomUUID(),
      type: "pie",
      title: "Dosen per Jabatan Fungsional",
      datasetId: dosen.id,
      filters: [],
      categoryColumn: "Jabatan Fungsional",
      agg: "count",
      maxSlices: 6,
    },
    {
      id: crypto.randomUUID(),
      type: "line",
      title: "Tren Kegiatan per Bulan",
      datasetId: kegiatan.id,
      filters: [],
      dateColumn: "Tanggal",
      granularity: "month",
      agg: "count",
    },
    {
      id: crypto.randomUUID(),
      type: "table",
      title: "Data Kegiatan",
      datasetId: kegiatan.id,
      filters: [],
      mode: "raw",
    },
  ];

  return {
    version: 1,
    title: "Papan Data Unit — Contoh",
    datasets: datasets.map((d) => ({
      id: d.id,
      name: d.name,
      source: d.source,
      headerRowIndex: d.headerRowIndex,
      columns: d.columns,
    })),
    widgets,
    globalFilters: [
      { id: crypto.randomUUID(), datasetId: mhs.id, column: "Program Studi", type: "category" },
      { id: crypto.randomUUID(), datasetId: mhs.id, column: "Angkatan", type: "category" },
    ],
    createdAt: new Date().toISOString(),
  };
}
