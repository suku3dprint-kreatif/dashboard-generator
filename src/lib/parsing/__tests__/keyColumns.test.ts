import { describe, it, expect } from "vitest";
import { looksLikeKeyColumn, formatKeyValue } from "../keyColumns";

describe("looksLikeKeyColumn", () => {
  it("mendeteksi kolom NIM", () => {
    expect(looksLikeKeyColumn("NIM")).toBe(true);
    expect(looksLikeKeyColumn("nim_mahasiswa")).toBe(true);
  });

  it("mendeteksi kolom NIP dan NIK", () => {
    expect(looksLikeKeyColumn("NIP Dosen")).toBe(true);
    expect(looksLikeKeyColumn("NIK")).toBe(true);
  });

  it("mendeteksi kolom nomor telepon", () => {
    expect(looksLikeKeyColumn("No. HP")).toBe(true);
    expect(looksLikeKeyColumn("No Telepon")).toBe(true);
  });

  it("tidak mendeteksi kolom biasa", () => {
    expect(looksLikeKeyColumn("Nama Mahasiswa")).toBe(false);
    expect(looksLikeKeyColumn("IPK")).toBe(false);
  });
});

describe("formatKeyValue", () => {
  it("mempertahankan angka nol di depan (string)", () => {
    expect(formatKeyValue("0812345678")).toBe("0812345678");
  });

  it("tidak memakai notasi ilmiah untuk angka besar", () => {
    expect(formatKeyValue(2024010112345678)).not.toMatch(/e\+/i);
  });

  it("mengonversi angka bulat ke string tanpa desimal", () => {
    expect(formatKeyValue(12345)).toBe("12345");
  });
});
