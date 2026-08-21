"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import { saveConfigToLocalStorage } from "@/lib/config/storage";
import { Button } from "@/components/ui/Button";

export default function Home() {
  const router = useRouter();
  const loadSampleData = useDashboardStore((s) => s.loadSampleData);
  const reset = useDashboardStore((s) => s.reset);
  const exportConfig = useDashboardStore((s) => s.exportConfig);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16 text-center">
      <div className="flex max-w-2xl flex-col gap-4">
        <span className="mx-auto rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
          Tanpa backend · Tanpa database · 100% di peramban
        </span>
        <h1 className="text-4xl font-semibold tracking-tight">Papan Data Unit</h1>
        <p className="text-base text-muted">
          Dashboard ringan untuk unit kerja di universitas — fakultas, prodi, atau bagian administrasi. Satu link,
          angka selalu tersedia dan ter-filter, tanpa mengolah ulang Excel dari nol setiap kali pimpinan bertanya.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row">
        <Button
          variant="primary"
          size="md"
          onClick={() => {
            reset();
            router.push("/dashboard");
          }}
        >
          Mulai Dashboard Baru
        </Button>
        <Button
          variant="secondary"
          size="md"
          onClick={() => {
            loadSampleData();
            saveConfigToLocalStorage(exportConfig());
            router.push("/dashboard");
          }}
        >
          Coba dengan Data Contoh
        </Button>
      </div>

      <div className="grid max-w-4xl grid-cols-1 gap-4 pt-8 text-left sm:grid-cols-3">
        <FeatureCard
          title="Mode Berkas"
          desc="Unggah Excel/CSV, diproses sepenuhnya di peramban Anda. Tidak ada data yang dikirim ke server mana pun — cocok untuk data sensitif."
        />
        <FeatureCard
          title="Mode Google Sheet"
          desc="Tempel URL sheet yang dipublikasikan ke web. Dashboard otomatis ikut ter-update saat sheet diedit — cocok dibagikan ke pimpinan."
        />
        <FeatureCard
          title="Satu Link, Siap Pakai"
          desc="Susunan chart, filter, dan sumber data tersimpan dalam konfigurasi yang bisa dibagikan lewat URL atau file .json."
        />
      </div>

      <Link href="/bantuan" className="text-sm text-muted underline hover:text-accent">
        Cara mempublikasikan Google Sheet ke web →
      </Link>
    </main>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <h3 className="mb-1 text-sm font-semibold">{title}</h3>
      <p className="text-xs text-muted">{desc}</p>
    </div>
  );
}
