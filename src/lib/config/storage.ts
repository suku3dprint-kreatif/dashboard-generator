import type { DashboardConfig } from "./types";

const STORAGE_KEY = "papan-data-unit:config";

export function saveConfigToLocalStorage(config: DashboardConfig) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // localStorage penuh/diblokir — abaikan, konfigurasi tetap ada di memori
  }
}

export function loadConfigFromLocalStorage(): DashboardConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 1) return parsed as DashboardConfig;
    return null;
  } catch {
    return null;
  }
}

export function downloadConfigAsJson(config: DashboardConfig) {
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${config.title || "papan-data-unit"}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseConfigFile(text: string): DashboardConfig | null {
  try {
    const parsed = JSON.parse(text);
    if (parsed && parsed.version === 1 && Array.isArray(parsed.widgets)) {
      return parsed as DashboardConfig;
    }
    return null;
  } catch {
    return null;
  }
}
