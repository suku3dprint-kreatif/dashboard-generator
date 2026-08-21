import { create } from "zustand";
import type {
  CrossFilter,
  Dataset,
  DatasetRef,
  DashboardConfig,
  GlobalFilterDef,
  Widget,
} from "../config/types";
import { buildSampleDatasets } from "../config/sampleData";
import { buildSampleDashboardConfig } from "../config/sampleDashboard";

function toRef(d: Dataset): DatasetRef {
  return {
    id: d.id,
    name: d.name,
    source: d.source,
    headerRowIndex: d.headerRowIndex,
    columns: d.columns,
  };
}

interface DashboardStore {
  title: string;
  datasets: Dataset[]; // data hidup di memori, tidak pernah dipersist mentah
  widgets: Widget[];
  globalFilters: GlobalFilterDef[];
  crossFilters: CrossFilter[];
  presentationMode: boolean;
  hydrated: boolean;

  setTitle: (title: string) => void;
  addDataset: (d: Dataset) => void;
  removeDataset: (id: string) => void;
  updateDataset: (id: string, patch: Partial<Dataset>) => void;

  addWidget: (w: Widget) => void;
  updateWidget: (id: string, patch: Partial<Widget>) => void;
  removeWidget: (id: string) => void;
  reorderWidgets: (orderedIds: string[]) => void;

  setGlobalFilters: (f: GlobalFilterDef[]) => void;
  upsertGlobalFilter: (f: GlobalFilterDef) => void;
  removeGlobalFilter: (id: string) => void;
  resetGlobalFilters: () => void;

  toggleCrossFilter: (f: CrossFilter) => void;
  clearCrossFilters: () => void;

  setPresentationMode: (v: boolean) => void;

  loadSampleData: () => void;
  exportConfig: () => DashboardConfig;
  loadConfig: (config: DashboardConfig, datasetsWithData?: Dataset[]) => void;
  reset: () => void;
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  title: "Papan Data Unit",
  datasets: [],
  widgets: [],
  globalFilters: [],
  crossFilters: [],
  presentationMode: false,
  hydrated: false,

  setTitle: (title) => set({ title }),

  addDataset: (d) => set((s) => ({ datasets: [...s.datasets, d] })),
  removeDataset: (id) =>
    set((s) => ({
      datasets: s.datasets.filter((d) => d.id !== id),
      widgets: s.widgets.filter((w) => w.datasetId !== id),
      globalFilters: s.globalFilters.filter((f) => f.datasetId !== id),
    })),
  updateDataset: (id, patch) =>
    set((s) => ({ datasets: s.datasets.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),

  addWidget: (w) => set((s) => ({ widgets: [...s.widgets, w] })),
  updateWidget: (id, patch) =>
    set((s) => ({
      widgets: s.widgets.map((w) => (w.id === id ? ({ ...w, ...patch } as Widget) : w)),
    })),
  removeWidget: (id) => set((s) => ({ widgets: s.widgets.filter((w) => w.id !== id) })),
  reorderWidgets: (orderedIds) =>
    set((s) => {
      const map = new Map(s.widgets.map((w) => [w.id, w]));
      const ordered = orderedIds.map((id) => map.get(id)).filter((w): w is Widget => !!w);
      return { widgets: ordered };
    }),

  setGlobalFilters: (globalFilters) => set({ globalFilters }),
  upsertGlobalFilter: (f) =>
    set((s) => {
      const idx = s.globalFilters.findIndex((g) => g.id === f.id);
      if (idx === -1) return { globalFilters: [...s.globalFilters, f] };
      const copy = [...s.globalFilters];
      copy[idx] = f;
      return { globalFilters: copy };
    }),
  removeGlobalFilter: (id) => set((s) => ({ globalFilters: s.globalFilters.filter((f) => f.id !== id) })),
  resetGlobalFilters: () => set({ globalFilters: [], crossFilters: [] }),

  toggleCrossFilter: (f) =>
    set((s) => {
      const exists = s.crossFilters.find(
        (c) => c.datasetId === f.datasetId && c.column === f.column && c.value === f.value
      );
      if (exists) {
        return {
          crossFilters: s.crossFilters.filter(
            (c) => !(c.datasetId === f.datasetId && c.column === f.column && c.value === f.value)
          ),
        };
      }
      // hanya satu cross-filter aktif per kolom (klik ulang / klik lain mengganti)
      const withoutSameColumn = s.crossFilters.filter(
        (c) => !(c.datasetId === f.datasetId && c.column === f.column)
      );
      return { crossFilters: [...withoutSameColumn, f] };
    }),
  clearCrossFilters: () => set({ crossFilters: [] }),

  setPresentationMode: (v) => set({ presentationMode: v }),

  loadSampleData: () => {
    const datasets = buildSampleDatasets();
    const config = buildSampleDashboardConfig(datasets);
    set({
      title: config.title,
      datasets,
      widgets: config.widgets,
      globalFilters: config.globalFilters,
      crossFilters: [],
    });
  },

  exportConfig: () => {
    const s = get();
    return {
      version: 1,
      title: s.title,
      datasets: s.datasets.map(toRef),
      widgets: s.widgets,
      globalFilters: s.globalFilters,
      createdAt: new Date().toISOString(),
    };
  },

  loadConfig: (config, datasetsWithData) => {
    set({
      title: config.title,
      widgets: config.widgets,
      globalFilters: config.globalFilters,
      crossFilters: [],
      datasets: datasetsWithData ?? get().datasets,
      hydrated: true,
    });
  },

  reset: () =>
    set({
      title: "Papan Data Unit",
      datasets: [],
      widgets: [],
      globalFilters: [],
      crossFilters: [],
      presentationMode: false,
    }),
}));
