"use client";

import { useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Widget } from "@/lib/config/types";
import { useDashboardStore } from "@/lib/store/useDashboardStore";
import { getFilteredRows } from "@/lib/aggregation/filter";
import { exportElementAsPng } from "@/lib/utils/png";
import { KpiWidgetView } from "./KpiWidgetView";
import { BarWidgetView } from "./BarWidgetView";
import { LineWidgetView } from "./LineWidgetView";
import { PieWidgetView } from "./PieWidgetView";
import { TableWidgetView } from "./TableWidgetView";
import { TextWidgetView } from "./TextWidgetView";

export function WidgetCard({
  widget,
  onEdit,
  onDelete,
}: {
  widget: Widget;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { datasets, globalFilters, crossFilters, presentationMode } = useDashboardStore();
  const cardRef = useRef<HTMLDivElement>(null);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  if (widget.type === "text") {
    return (
      <div
        ref={(el) => {
          setNodeRef(el);
          cardRef.current = el;
        }}
        style={style}
        className={`col-span-full rounded-lg border border-border bg-surface p-5 ${widget.variant === "title" ? "pb-2" : ""}`}
      >
        <CardChrome
          title=""
          presentationMode={presentationMode}
          attributes={attributes}
          listeners={listeners}
          onEdit={onEdit}
          onDelete={onDelete}
          onExport={() => cardRef.current && exportElementAsPng(cardRef.current, widget.title || "catatan")}
          hideTitle
        />
        <TextWidgetView widget={widget} />
      </div>
    );
  }

  const dataset = datasets.find((d) => d.id === widget.datasetId);
  const isTable = widget.type === "table";

  return (
    <div
      ref={(el) => {
        setNodeRef(el);
        cardRef.current = el;
      }}
      style={style}
      className={`flex flex-col rounded-lg border border-border bg-surface p-4 ${isTable ? "col-span-full" : ""}`}
    >
      <CardChrome
        title={widget.title}
        presentationMode={presentationMode}
        attributes={attributes}
        listeners={listeners}
        onEdit={onEdit}
        onDelete={onDelete}
        onExport={() => cardRef.current && exportElementAsPng(cardRef.current, widget.title || widget.type)}
      />
      {!dataset ? (
        <div className="flex flex-1 items-center justify-center py-8 text-xs text-muted">
          Dataset tidak ditemukan. Muat ulang datasetnya untuk melihat kartu ini.
        </div>
      ) : (
        <div className={widget.type === "kpi" ? "flex-1" : "h-64"}>
          <WidgetBody widget={widget} datasetId={dataset.id} globalFilters={globalFilters} crossFilters={crossFilters} />
        </div>
      )}
    </div>
  );
}

function WidgetBody({
  widget,
  datasetId,
  globalFilters,
  crossFilters,
}: {
  widget: Widget;
  datasetId: string;
  globalFilters: ReturnType<typeof useDashboardStore.getState>["globalFilters"];
  crossFilters: ReturnType<typeof useDashboardStore.getState>["crossFilters"];
}) {
  const dataset = useDashboardStore((s) => s.datasets.find((d) => d.id === datasetId))!;
  const rows = getFilteredRows(dataset.rows, dataset.id, widget.filters, globalFilters, crossFilters);

  switch (widget.type) {
    case "kpi":
      return <KpiWidgetView widget={widget} dataset={dataset} rows={rows} />;
    case "bar":
      return <BarWidgetView widget={widget} dataset={dataset} rows={rows} />;
    case "line":
      return <LineWidgetView widget={widget} rows={rows} />;
    case "pie":
      return <PieWidgetView widget={widget} rows={rows} />;
    case "table":
      return <TableWidgetView widget={widget} dataset={dataset} rows={rows} />;
    default:
      return null;
  }
}

function CardChrome({
  title,
  presentationMode,
  attributes,
  listeners,
  onEdit,
  onDelete,
  onExport,
  hideTitle,
}: {
  title: string;
  presentationMode: boolean;
  attributes: ReturnType<typeof useSortable>["attributes"];
  listeners: ReturnType<typeof useSortable>["listeners"];
  onEdit: () => void;
  onDelete: () => void;
  onExport: () => void;
  hideTitle?: boolean;
}) {
  return (
    <div className="mb-2 flex items-start justify-between gap-2">
      {!hideTitle && <h3 className="text-sm font-medium text-foreground">{title}</h3>}
      {!presentationMode && (
        <div className="ml-auto flex shrink-0 items-center gap-0.5 text-muted">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab rounded px-1 py-0.5 text-xs hover:bg-gray-100 active:cursor-grabbing"
            title="Seret untuk mengurutkan"
          >
            ⠿
          </button>
          <button onClick={onExport} className="rounded px-1 py-0.5 text-xs hover:bg-gray-100" title="Unduh PNG">
            ⬇
          </button>
          <button onClick={onEdit} className="rounded px-1 py-0.5 text-xs hover:bg-gray-100" title="Edit">
            ✎
          </button>
          <button onClick={onDelete} className="rounded px-1 py-0.5 text-xs text-red-500 hover:bg-red-50" title="Hapus">
            🗑
          </button>
        </div>
      )}
    </div>
  );
}
