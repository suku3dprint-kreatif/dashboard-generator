import type { Dataset } from "./types";
import { buildDataset } from "../parsing/buildDataset";

const PRODI = ["Informatika", "Sistem Informasi", "Teknik Elektro", "Manajemen", "Akuntansi"];
const ANGKATAN = [2021, 2022, 2023, 2024, 2025];
const STATUS_MHS = ["Aktif", "Aktif", "Aktif", "Cuti", "Lulus", "Non-Aktif"];
const JABATAN_DOSEN = ["Asisten Ahli", "Lektor", "Lektor Kepala", "Guru Besar"];
const JENIS_KEGIATAN = ["Seminar", "Workshop", "Kuliah Umum", "Pengabdian Masyarakat", "Penelitian"];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pick<T>(arr: T[], rnd: () => number): T {
  return arr[Math.floor(rnd() * arr.length)];
}

function pad(n: number, len = 2) {
  return String(n).padStart(len, "0");
}

export function generateSampleMahasiswa(): unknown[][] {
  const rnd = seededRandom(42);
  const headers = ["NIM", "Nama", "Program Studi", "Angkatan", "Status", "IPK", "Jenis Kelamin", "Tanggal Daftar Ulang"];
  const rows: unknown[][] = [headers];
  let n = 1;
  for (const angkatan of ANGKATAN) {
    const jumlah = 60 + Math.floor(rnd() * 40);
    for (let i = 0; i < jumlah; i++) {
      const prodi = pick(PRODI, rnd);
      const prodiKode = prodi.slice(0, 2).toUpperCase();
      const nim = `${angkatan}${prodiKode}${pad(n % 1000, 3)}`;
      const status = pick(STATUS_MHS, rnd);
      const ipk = (2.5 + rnd() * 1.5).toFixed(2);
      const gender = rnd() > 0.5 ? "Perempuan" : "Laki-laki";
      const bulan = 1 + Math.floor(rnd() * 12);
      const tanggal = `${pad(1 + Math.floor(rnd() * 28))}/${pad(bulan)}/${angkatan}`;
      rows.push([nim, `Mahasiswa ${n}`, prodi, angkatan, status, ipk, gender, tanggal]);
      n++;
    }
  }
  return rows;
}

export function generateSampleDosen(): unknown[][] {
  const rnd = seededRandom(7);
  const headers = ["NIP", "Nama", "Program Studi", "Jabatan Fungsional", "Jenis Kelamin", "Tahun Masuk"];
  const rows: unknown[][] = [headers];
  for (let i = 1; i <= 85; i++) {
    const prodi = pick(PRODI, rnd);
    const nip = `19${pad(60 + Math.floor(rnd() * 35))}${pad(1 + Math.floor(rnd() * 12))}${pad(1 + Math.floor(rnd() * 28))}${pad(1)}${pad(i, 3)}`;
    const jabatan = pick(JABATAN_DOSEN, rnd);
    const gender = rnd() > 0.6 ? "Laki-laki" : "Perempuan";
    const tahunMasuk = 1995 + Math.floor(rnd() * 28);
    rows.push([nip, `Dr. Dosen ${i}`, prodi, jabatan, gender, tahunMasuk]);
  }
  return rows;
}

export function generateSampleKegiatan(): unknown[][] {
  const rnd = seededRandom(99);
  const headers = ["Nama Kegiatan", "Jenis", "Program Studi", "Tanggal", "Jumlah Peserta"];
  const rows: unknown[][] = [headers];
  let idx = 1;
  for (let bulan = 1; bulan <= 12; bulan++) {
    const jumlahKegiatan = 3 + Math.floor(rnd() * 5);
    for (let k = 0; k < jumlahKegiatan; k++) {
      const jenis = pick(JENIS_KEGIATAN, rnd);
      const prodi = pick(PRODI, rnd);
      const tanggal = `${pad(1 + Math.floor(rnd() * 27))}/${pad(bulan)}/2025`;
      const peserta = 20 + Math.floor(rnd() * 180);
      rows.push([`${jenis} ${prodi} #${idx}`, jenis, prodi, tanggal, peserta]);
      idx++;
    }
  }
  return rows;
}

export function buildSampleDatasets(): Dataset[] {
  const mhs = buildDataset({
    name: "Mahasiswa Aktif",
    source: { kind: "file", fileName: "contoh-mahasiswa.csv" },
    matrix: generateSampleMahasiswa(),
  });
  const dosen = buildDataset({
    name: "Dosen",
    source: { kind: "file", fileName: "contoh-dosen.csv" },
    matrix: generateSampleDosen(),
  });
  const kegiatan = buildDataset({
    name: "Kegiatan 2025",
    source: { kind: "file", fileName: "contoh-kegiatan.csv" },
    matrix: generateSampleKegiatan(),
  });
  return [mhs, dosen, kegiatan];
}
