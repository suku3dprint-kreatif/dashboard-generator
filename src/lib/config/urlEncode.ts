import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import type { DashboardConfig } from "./types";

const PARAM = "d";

export function encodeConfigToUrlParam(config: DashboardConfig): string {
  return compressToEncodedURIComponent(JSON.stringify(config));
}

export function decodeConfigFromUrlParam(param: string): DashboardConfig | null {
  try {
    const json = decompressFromEncodedURIComponent(param);
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (parsed && parsed.version === 1) return parsed as DashboardConfig;
    return null;
  } catch {
    return null;
  }
}

export function buildShareUrl(config: DashboardConfig): string {
  const encoded = encodeConfigToUrlParam(config);
  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set(PARAM, encoded);
  return url.toString();
}

export function readConfigFromLocation(): DashboardConfig | null {
  const url = new URL(window.location.href);
  const param = url.searchParams.get(PARAM);
  if (!param) return null;
  return decodeConfigFromUrlParam(param);
}

/** Dataset dari Mode Berkas tidak ikut dibagikan lewat URL (prinsip privasi). */
export function hasFileOnlyDatasets(config: DashboardConfig): boolean {
  return config.datasets.some((d) => d.source.kind === "file");
}
