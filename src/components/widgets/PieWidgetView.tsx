import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { DatasetRow, PieWidget } from "@/lib/config/types";
import { collapseSmallSlices, groupAndAggregate } from "@/lib/aggregation/aggregate";
import { colorForIndex } from "@/lib/utils/colors";
import { useDashboardStore } from "@/lib/store/useDashboardStore";

export function PieWidgetView({ widget, rows }: { widget: PieWidget; rows: DatasetRow[] }) {
  const toggleCrossFilter = useDashboardStore((s) => s.toggleCrossFilter);
  const grouped = groupAndAggregate(rows, widget.categoryColumn, widget.agg, widget.valueColumn);
  const data = collapseSmallSlices(grouped, widget.maxSlices);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="key"
          innerRadius="45%"
          outerRadius="80%"
          paddingAngle={1.5}
          cursor="pointer"
          onClick={(d: unknown) => {
            const payload = d as { key?: string; payload?: { key?: string } };
            const key = payload?.payload?.key ?? payload?.key;
            if (key && key !== "Lainnya") toggleCrossFilter({ datasetId: widget.datasetId, column: widget.categoryColumn, value: key });
          }}
        >
          {data.map((entry, i) => (
            <Cell key={entry.key} fill={entry.key === "Lainnya" ? "#D1D5DB" : colorForIndex(i)} />
          ))}
        </Pie>
        <Tooltip formatter={(v) => (typeof v === "number" ? new Intl.NumberFormat("id-ID").format(v) : String(v))} />
        <Legend wrapperStyle={{ fontSize: 11 }} layout="vertical" verticalAlign="middle" align="right" />
      </PieChart>
    </ResponsiveContainer>
  );
}
