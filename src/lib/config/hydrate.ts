import type { ColumnType, Dataset, DashboardConfig, DatasetRef } from "./types";
import { emptyHealth } from "./types";
import { buildDataset } from "../parsing/buildDataset";
import { fetchGoogleSheetCsv } from "../parsing/googleSheet";

async function hydrateRef(ref: DatasetRef): Promise<Dataset> {
  if (ref.source.kind === "file") {
    return {
      id: ref.id,
      name: ref.name,
      source: ref.source,
      headerRowIndex: ref.headerRowIndex,
      columns: ref.columns,
      rows: [],
      health: emptyHealth(),
      placeholder: true,
    };
  }

  try {
    const matrix = await fetchGoogleSheetCsv(ref.source.url);
    const overrides: Record<string, ColumnType> = {};
    for (const c of ref.columns) overrides[c.key] = c.type;
    const dataset = buildDataset({
      name: ref.name,
      source: ref.source,
      matrix,
      headerRowIndex: ref.headerRowIndex,
      columnTypeOverrides: overrides,
    });
    return { ...dataset, id: ref.id };
  } catch {
    return {
      id: ref.id,
      name: ref.name,
      source: ref.source,
      headerRowIndex: ref.headerRowIndex,
      columns: ref.columns,
      rows: [],
      health: emptyHealth(),
      placeholder: true,
    };
  }
}

export async function hydrateDatasetsFromConfig(config: DashboardConfig): Promise<Dataset[]> {
  return Promise.all(config.datasets.map(hydrateRef));
}
