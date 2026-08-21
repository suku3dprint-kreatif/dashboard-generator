import { describe, it, expect } from "vitest";
import { parseIndonesianDate } from "../dates";

describe("parseIndonesianDate", () => {
  it("mem-parse ISO YYYY-MM-DD", () => {
    expect(parseIndonesianDate("2024-03-12")).toEqual({ value: "2024-03-12", valid: true });
  });

  it("mem-parse DD/MM/YYYY", () => {
    expect(parseIndonesianDate("12/03/2024")).toEqual({ value: "2024-03-12", valid: true });
  });

  it("mem-parse DD-MM-YYYY", () => {
    expect(parseIndonesianDate("12-03-2024")).toEqual({ value: "2024-03-12", valid: true });
  });

  it("mem-parse nama bulan Indonesia lengkap", () => {
    expect(parseIndonesianDate("12 Maret 2024")).toEqual({ value: "2024-03-12", valid: true });
  });

  it("mem-parse nama bulan Indonesia singkat", () => {
    expect(parseIndonesianDate("5 Agu 2023")).toEqual({ value: "2023-08-05", valid: true });
  });

  it("mem-parse serial Excel", () => {
    // 45000 -> 2023-03-15
    expect(parseIndonesianDate(45000)).toEqual({ value: "2023-03-15", valid: true });
  });

  it("mem-parse objek Date", () => {
    const d = new Date(2024, 0, 5);
    expect(parseIndonesianDate(d)).toEqual({ value: "2024-01-05", valid: true });
  });

  it("tanggal tidak valid (bulan 13) gagal", () => {
    expect(parseIndonesianDate("12/13/2024").valid).toBe(false);
  });

  it("string kosong tidak valid", () => {
    expect(parseIndonesianDate("").valid).toBe(false);
  });

  it("teks bukan tanggal tidak valid", () => {
    expect(parseIndonesianDate("bukan tanggal").valid).toBe(false);
  });
});
