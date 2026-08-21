# Papan Data Unit

Dashboard ringan untuk unit kerja di universitas (fakultas, prodi, atau bagian administrasi) — **tanpa backend dan tanpa database**. Semua pemrosesan data terjadi di peramban Anda; aplikasi ini berjalan sebagai static app yang bisa di-deploy ke Vercel.

## Fitur Utama

- **Mode Berkas** — unggah Excel (.xlsx/.xls) atau CSV, diproses sepenuhnya di peramban (Web Worker), tidak ada data yang dikirim ke server mana pun. Cocok untuk data sensitif.
- **Mode Google Sheet** — tempel URL sheet yang dipublikasikan ke web (format CSV). Dashboard menarik data langsung dan ikut ter-update saat sheet diedit.
- Deteksi otomatis baris header, tipe kolom (teks/angka/tanggal/kategori), dan normalisasi angka gaya Indonesia ("1.250,50") serta tanggal (serial Excel, "12/03/2024", "12 Maret 2024").
- Kolom NIM/NIP/NIK/nomor telepon selalu diperlakukan sebagai teks (angka nol di depan tidak hilang).
- Ringkasan kesehatan data: jumlah baris, sel kosong, nilai gagal di-parse, duplikat kolom kunci.
- Kartu dashboard: KPI, Bar Chart (opsional stacked), Line Chart (harian/bulanan/tahunan), Pie/Donut, Tabel (data mentah atau pivot), dan Teks/Catatan. Bisa ditambah, diedit, dihapus, dan diurutkan lewat drag & drop.
- Filter global (kategori, rentang tanggal, rentang angka) yang berlaku ke semua kartu, plus cross-filtering dengan klik langsung pada chart.
- Bagikan dashboard lewat satu link (konfigurasi ter-encode di URL), export/import konfigurasi `.json`, export data hasil filter ke `.xlsx`/`.csv`, export kartu ke `.png`, dan Mode Presentasi untuk rapat.
- Tombol "Coba dengan Data Contoh" memuat dataset dummy universitas lengkap dengan dashboard contoh yang sudah tersusun.

## Menjalankan Secara Lokal

Prasyarat: Node.js 20+.

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Perintah lain yang tersedia:

```bash
npm run build   # build produksi, sekaligus memeriksa TypeScript
npm run start   # menjalankan hasil build
npm run lint    # ESLint
npm run test    # unit test (Vitest) untuk fungsi parsing & agregasi
```

## Deploy ke Vercel

Aplikasi ini adalah static Next.js app tanpa dependensi server — build Vercel akan lolos tanpa konfigurasi tambahan.

**Opsi 1 — lewat GitHub:**

1. Push repo ini ke GitHub.
2. Di [vercel.com](https://vercel.com), klik **Add New → Project**, lalu import repo tersebut.
3. Biarkan pengaturan default (Framework: Next.js) dan klik **Deploy**.

**Opsi 2 — lewat CLI:**

```bash
npm install -g vercel
vercel --prod
```

Ikuti instruksi di terminal untuk menghubungkan project. Tidak ada environment variable yang perlu diisi — semua data diproses di peramban pengguna, bukan di server.

## Menyiapkan Google Sheet sebagai Sumber Data

1. Buka spreadsheet Anda di Google Sheets.
2. Klik **Berkas (File) → Bagikan (Share) → Publikasikan ke web (Publish to web)**.
3. Pilih sheet/tab yang ingin dipublikasikan, lalu ganti format dari "Halaman web" menjadi **Nilai dipisahkan koma (.csv)**.
4. Klik **Publikasikan**, salin tautan yang muncul.
5. Tempelkan tautan tersebut ke kolom "URL Google Sheet" saat menambah dataset di Papan Data Unit.

> ⚠️ **Perhatian:** sheet yang dipublikasikan ke web bisa diakses oleh siapa pun yang memiliki tautannya, tanpa login. Jangan gunakan cara ini untuk data pribadi/sensitif — gunakan Mode Berkas untuk itu. Detail lengkap ada di halaman **Bantuan** pada aplikasi.

## Struktur Proyek

```
src/
  app/                    # Halaman (App Router): landing, /dashboard, /bantuan
  components/
    data-source/          # Alur unggah berkas / tarik Google Sheet, pemeriksaan dataset
    widgets/               # Rendering & konfigurasi tiap jenis kartu
    filters/                # Filter global
    layout/                 # Header, Canvas (drag & drop)
    share/                   # Dialog bagikan & ekspor
    ui/                       # Komponen dasar (Button, Field, Modal)
  lib/
    parsing/               # Normalisasi angka/tanggal, deteksi tipe kolom & header, Web Worker
    aggregation/            # Agregasi, pengelompokan, filter, deret waktu
    config/                  # Model data konfigurasi dashboard, encode URL, localStorage, sample data
    store/                   # State global (Zustand)
    utils/                   # Warna, ekspor data (.xlsx/.csv), ekspor PNG
```

### Model Data Konfigurasi Dashboard

`DashboardConfig` (lihat `src/lib/config/types.ts`) adalah satu-satunya hal yang dibagikan lewat URL/`.json`/localStorage. Ia **tidak pernah** menyimpan data mentah dari Mode Berkas — hanya referensi dataset (nama, susunan kolom, baris header) dan judul/susunan kartu serta filter. Untuk Mode Google Sheet, URL sheet ikut disimpan sehingga data ditarik ulang otomatis saat dashboard dibuka oleh siapa pun. Untuk Mode Berkas, penerima dashboard yang dibagikan perlu mengunggah ulang berkas sumber (susunan kolom yang sudah dikonfigurasi akan tetap dipakai).

## Batasan yang Diketahui

- Performa diuji untuk skala puluhan ribu baris; dataset sangat besar (>100.000 baris) mungkin terasa lebih lambat di perangkat dengan spesifikasi rendah.
- Mode Google Sheet bergantung pada CORS/aksesibilitas endpoint publikasi CSV Google — beberapa jaringan kampus yang membatasi domain Google mungkin memerlukan pengecualian.
