import Link from "next/link";

export default function BantuanPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col gap-8 px-6 py-12">
      <Link href="/" className="text-sm text-accent">
        ← Kembali
      </Link>

      <div>
        <h1 className="mb-2 text-2xl font-semibold">Bantuan</h1>
        <p className="text-sm text-muted">
          Panduan singkat memakai Papan Data Unit, khususnya menyiapkan sumber data dari Google Sheet.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Cara Mempublikasikan Google Sheet ke Web</h2>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
          <li>Buka spreadsheet Anda di Google Sheets.</li>
          <li>
            Klik menu <strong>Berkas (File)</strong> → <strong>Bagikan (Share)</strong> →{" "}
            <strong>Publikasikan ke web (Publish to web)</strong>.
          </li>
          <li>Pilih sheet/tab yang ingin dipublikasikan (atau &quot;Seluruh Dokumen&quot;).</li>
          <li>
            Pada pilihan format, ganti dari &quot;Halaman web&quot; menjadi <strong>Nilai dipisahkan koma (.csv)</strong>.
          </li>
          <li>
            Klik <strong>Publikasikan (Publish)</strong>, lalu salin tautan yang muncul.
          </li>
          <li>Tempelkan tautan tersebut ke kolom &quot;URL Google Sheet&quot; saat menambah dataset di Papan Data Unit.</li>
        </ol>
      </section>

      <section className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
        <h3 className="mb-1 font-semibold">⚠ Perhatian Privasi</h3>
        <p>
          Sheet yang sudah dipublikasikan ke web bisa diakses oleh <strong>siapa pun yang memiliki tautannya</strong>,
          tanpa perlu login. Jangan gunakan cara ini untuk data pribadi atau sensitif (mis. data pribadi mahasiswa
          secara individual, nilai, atau data kepegawaian rahasia). Untuk data semacam itu, gunakan{" "}
          <strong>Mode Berkas</strong> — data hanya diproses di peramban Anda dan tidak pernah dikirim ke mana pun.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Mode Berkas vs Mode Google Sheet</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-4">
            <h4 className="mb-1 text-sm font-semibold">Mode Berkas</h4>
            <p className="text-xs text-muted">
              Unggah file Excel (.xlsx/.xls) atau CSV. Diproses sepenuhnya di peramban — tidak ada data terkirim ke
              server. Cocok untuk data sensitif. Saat dashboard dibagikan lewat link, data ini tidak ikut terbagi;
              penerima perlu mengunggah ulang berkasnya.
            </p>
          </div>
          <div className="rounded-lg border border-border p-4">
            <h4 className="mb-1 text-sm font-semibold">Mode Google Sheet</h4>
            <p className="text-xs text-muted">
              Tarik data langsung dari sheet yang dipublikasikan. Saat dashboard dibagikan, penerima otomatis melihat
              data terbaru dari sheet tersebut — cocok untuk dashboard yang dibagikan ke pimpinan.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Pesan Error yang Umum Muncul</h2>
        <ul className="flex flex-col gap-2 text-sm">
          <li>
            <strong>&quot;Sheet tidak bisa diakses&quot;</strong> — sheet belum dipublikasikan ke web, atau tautan yang
            ditempel bukan tautan publikasi CSV. Ikuti langkah di atas.
          </li>
          <li>
            <strong>&quot;Format tidak didukung&quot;</strong> — hanya berkas .xlsx, .xls, dan .csv yang didukung.
          </li>
          <li>
            <strong>&quot;Kolom tidak ditemukan&quot;</strong> — kolom yang dipakai kartu sudah dihapus/berganti nama di
            dataset sumber. Edit kartu tersebut dan pilih kolom yang sesuai.
          </li>
          <li>
            <strong>&quot;Dataset kosong&quot;</strong> — berkas/sheet tidak berisi baris data setelah baris header.
          </li>
        </ul>
      </section>
    </main>
  );
}
