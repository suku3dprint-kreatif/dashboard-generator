import { describe, it, expect } from "vitest";
import { parseIndonesianNumber } from "../numbers";

describe("parseIndonesianNumber", () => {
  it("mem-parse format Indonesia titik-ribuan koma-desimal", () => {
    expect(parseIndonesianNumber("1.250,50")).toEqual({ value: 1250.5, valid: true });
  });

  it("mem-parse ribuan besar", () => {
    expect(parseIndonesianNumber("12.345.678")).toEqual({ value: 12345678, valid: true });
  });

  it("mem-parse koma sebagai desimal tanpa titik", () => {
    expect(parseIndonesianNumber("10,5")).toEqual({ value: 10.5, valid: true });
  });

  it("mem-parse angka biasa (number)", () => {
    expect(parseIndonesianNumber(42)).toEqual({ value: 42, valid: true });
  });

  it("mem-parse angka bertanda negatif", () => {
    expect(parseIndonesianNumber("-1.500")).toEqual({ value: -1500, valid: true });
  });

  it("mem-parse angka dalam kurung sebagai negatif", () => {
    expect(parseIndonesianNumber("(1.500)")).toEqual({ value: -1500, valid: true });
  });

  it("mem-parse persen", () => {
    expect(parseIndonesianNumber("12,5%")).toEqual({ value: 0.125, valid: true });
  });

  it("mem-parse prefix Rp", () => {
    expect(parseIndonesianNumber("Rp 1.250.000")).toEqual({ value: 1250000, valid: true });
  });

  it("desimal internasional tanpa koma tetap benar", () => {
    expect(parseIndonesianNumber("1250.5")).toEqual({ value: 1250.5, valid: true });
  });

  it("string kosong tidak valid", () => {
    expect(parseIndonesianNumber("")).toEqual({ value: null, valid: false });
  });

  it("teks bukan angka tidak valid", () => {
    expect(parseIndonesianNumber("abc")).toEqual({ value: null, valid: false });
  });

  it("null tidak valid", () => {
    expect(parseIndonesianNumber(null)).toEqual({ value: null, valid: false });
  });
});
