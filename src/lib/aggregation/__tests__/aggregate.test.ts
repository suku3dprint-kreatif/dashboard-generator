import { describe, it, expect } from "vitest";
import { aggregateValues, groupAndAggregate, collapseSmallSlices } from "../aggregate";
import { buildTimeSeries } from "../timeSeries";
import type { DatasetRow } from "../../config/types";

const rows: DatasetRow[] = [
  { prodi: "Informatika", ipk: 3.5, tanggal: "2024-01-05" },
  { prodi: "Informatika", ipk: 3.8, tanggal: "2024-01-20" },
  { prodi: "Sistem Informasi", ipk: 3.2, tanggal: "2024-02-10" },
  { prodi: "Sistem Informasi", ipk: null, tanggal: "2024-03-01" },
];

describe("aggregateValues", () => {
  it("count menghitung semua baris", () => {
    expect(aggregateValues(rows, undefined, "count")).toBe(4);
  });

  it("sum menjumlahkan angka valid saja", () => {
    expect(aggregateValues(rows, "ipk", "sum")).toBeCloseTo(10.5);
  });

  it("avg mengabaikan nilai kosong", () => {
    expect(aggregateValues(rows, "ipk", "avg")).toBeCloseTo(10.5 / 3);
  });

  it("min dan max benar", () => {
    expect(aggregateValues(rows, "ipk", "min")).toBeCloseTo(3.2);
    expect(aggregateValues(rows, "ipk", "max")).toBeCloseTo(3.8);
  });

  it("countUnique menghitung nilai unik non-kosong", () => {
    expect(aggregateValues(rows, "prodi", "countUnique")).toBe(2);
  });
});

describe("groupAndAggregate", () => {
  it("mengelompokkan dan menghitung jumlah baris per kategori", () => {
    const result = groupAndAggregate(rows, "prodi", "count");
    expect(result).toEqual(
      expect.arrayContaining([
        { key: "Informatika", value: 2 },
        { key: "Sistem Informasi", value: 2 },
      ])
    );
  });

  it("mengelompokkan dengan agregasi sum", () => {
    const result = groupAndAggregate(rows, "prodi", "sum", "ipk");
    const informatika = result.find((r) => r.key === "Informatika");
    expect(informatika?.value).toBeCloseTo(7.3);
  });
});

describe("collapseSmallSlices", () => {
  it("menggabungkan kategori kecil menjadi Lainnya", () => {
    const data = [
      { key: "A", value: 50 },
      { key: "B", value: 30 },
      { key: "C", value: 10 },
      { key: "D", value: 5 },
      { key: "E", value: 5 },
    ];
    const result = collapseSmallSlices(data, 3);
    expect(result).toHaveLength(3);
    expect(result.find((r) => r.key === "Lainnya")?.value).toBe(20);
  });

  it("tidak mengubah data jika sudah <= maxSlices", () => {
    const data = [{ key: "A", value: 1 }, { key: "B", value: 2 }];
    expect(collapseSmallSlices(data, 5)).toEqual(data);
  });
});

describe("buildTimeSeries", () => {
  it("mengelompokkan per bulan", () => {
    const result = buildTimeSeries(rows, "tanggal", "month", "count");
    expect(result).toEqual([
      { bucket: "2024-01", value: 2 },
      { bucket: "2024-02", value: 1 },
      { bucket: "2024-03", value: 1 },
    ]);
  });

  it("mengelompokkan per tahun", () => {
    const result = buildTimeSeries(rows, "tanggal", "year", "count");
    expect(result).toEqual([{ bucket: "2024", value: 4 }]);
  });
});
