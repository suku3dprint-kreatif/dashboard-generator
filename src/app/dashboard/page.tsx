"use client";

import { useEffect, useRef, useState } from "react";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import { readConfigFromLocation } from "@/lib/config/urlEncode";
import { loadConfigFromLocalStorage, saveConfigToLocalStorage } from "@/lib/config/storage";
import { hydrateDatasetsFromConfig } from "@/lib/config/hydrate";
import { Header } from "@/components/layout/Header";
import { DatasetBar } from "@/components/data-source/DatasetBar";
import { GlobalFilterBar } from "@/components/filters/GlobalFilterBar";
import { Canvas } from "@/components/layout/Canvas";

export default function DashboardPage() {
  const store = useDashboardStore();
  const [loadingShared, setLoadingShared] = useState(true);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    (async () => {
      // Jika dashboard (mis. data contoh) sudah dimuat di memori sebelum navigasi
      // ke halaman ini, jangan timpa dengan versi dari localStorage/URL.
      const alreadyLoaded = useDashboardStore.getState().widgets.length > 0;
      if (alreadyLoaded) {
        setLoadingShared(false);
        return;
      }

      const shared = readConfigFromLocation();
      const config = shared ?? loadConfigFromLocalStorage();
      if (config && config.widgets.length > 0) {
        const datasets = await hydrateDatasetsFromConfig(config);
        store.loadConfig(config, datasets);
      }
      setLoadingShared(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // autosave konfigurasi (tanpa data mentah) ke localStorage setiap ada perubahan
  useEffect(() => {
    if (loadingShared) return;
    const config = store.exportConfig();
    if (config.widgets.length === 0 && config.datasets.length === 0) return;
    saveConfigToLocalStorage(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.title, store.widgets, store.datasets, store.globalFilters, loadingShared]);

  if (loadingShared) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-muted">
        Memuat dashboard...
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <DatasetBar />
      <GlobalFilterBar />
      <Canvas />
    </div>
  );
}
