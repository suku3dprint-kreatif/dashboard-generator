"use client";

import { useState } from "react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import type { Widget } from "@/lib/config/types";
import { WidgetCard } from "../widgets/WidgetCard";
import { WidgetConfigPanel } from "../widgets/WidgetConfigPanel";
import { Button } from "../ui/Button";

const WIDGET_TYPES: { type: Widget["type"]; label: string }[] = [
  { type: "kpi", label: "Kartu Angka" },
  { type: "bar", label: "Bar Chart" },
  { type: "line", label: "Line Chart" },
  { type: "pie", label: "Pie Chart" },
  { type: "table", label: "Tabel" },
  { type: "text", label: "Teks / Catatan" },
];

export function Canvas() {
  const { widgets, datasets, reorderWidgets, addWidget, updateWidget, removeWidget, presentationMode } = useDashboardStore();
  const [editing, setEditing] = useState<Widget | { type: Widget["type"] } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const ids = widgets.map((w) => w.id);
    const oldIdx = ids.indexOf(String(active.id));
    const newIdx = ids.indexOf(String(over.id));
    const next = [...ids];
    next.splice(oldIdx, 1);
    next.splice(newIdx, 0, String(active.id));
    reorderWidgets(next);
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6">
      {widgets.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-muted">
          <p className="text-sm">Kanvas masih kosong. Tambahkan kartu pertama Anda.</p>
          {!presentationMode && (
            <Button variant="primary" onClick={() => setPickerOpen(true)}>
              + Tambah Kartu
            </Button>
          )}
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={widgets.map((w) => w.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {widgets.map((w) => (
                <WidgetCard key={w.id} widget={w} onEdit={() => setEditing(w)} onDelete={() => removeWidget(w.id)} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {!presentationMode && widgets.length > 0 && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => setPickerOpen(true)}>
            + Tambah Kartu
          </Button>
        </div>
      )}

      {pickerOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 p-4" onClick={() => setPickerOpen(false)}>
          <div className="w-full max-w-md rounded-lg bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-3 text-sm font-semibold">Pilih Jenis Kartu</h3>
            <div className="grid grid-cols-2 gap-2">
              {WIDGET_TYPES.map((wt) => (
                <button
                  key={wt.type}
                  className="rounded-md border border-border px-3 py-3 text-left text-sm hover:border-accent hover:bg-accent-soft"
                  onClick={() => {
                    setPickerOpen(false);
                    setEditing({ type: wt.type });
                  }}
                >
                  {wt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {editing && (
        <WidgetConfigPanel
          widget={editing}
          datasets={datasets}
          onClose={() => setEditing(null)}
          onSave={(w) => {
            if ("id" in editing && widgets.some((x) => x.id === w.id)) {
              updateWidget(w.id, w);
            } else {
              addWidget(w);
            }
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
