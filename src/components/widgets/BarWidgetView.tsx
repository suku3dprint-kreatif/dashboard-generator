import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { BarWidget, Dataset, DatasetRow } from "@/lib/config/types";
import { groupAndAggregate, groupAndAggregateStacked } from "@/lib/aggregation/aggregate";
import { ACCENT, colorForIndex } from "@/lib/utils/colors";
import { useDashboardStore } from "@/lib/store/useDashboardStore";

export function BarWidgetView({ widget, rows }: { widget: BarWidget; dataset: Dataset; rows: DatasetRow[] }) {
  const toggleCrossFilter = useDashboardStore((s) => s.toggleCrossFilter);

  if (widget.stackColumn) {
    const stackedData = groupAndAggregateStacked(rows, widget.categoryColumn, widget.stackColumn, widget.agg, widget.valueColumn);
    const stackKeys = Array.from(new Set(stackedData.flatMap((d) => Object.keys(d.series))));
    const chartData = stackedData.map((d) => ({ key: d.key, ...d.series }));
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
          <XAxis dataKey="key" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={50} />
          <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
          <Tooltip formatter={(v) => (typeof v === "number" ? new Intl.NumberFormat("id-ID").format(v) : String(v))} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {stackKeys.map((k, i) => (
            <Bar
              key={k}
              dataKey={k}
              stackId="a"
              fill={colorForIndex(i)}
              onClick={(d: unknown) => {
                const payload = d as { key?: string; payload?: { key?: string } };
                const key = payload?.payload?.key ?? payload?.key;
                if (key) toggleCrossFilter({ datasetId: widget.datasetId, column: widget.categoryColumn, value: key });
              }}
              cursor="pointer"
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  const data = groupAndAggregate(rows, widget.categoryColumn, widget.agg, widget.valueColumn);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
        <XAxis dataKey="key" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={50} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip formatter={(v) => (typeof v === "number" ? new Intl.NumberFormat("id-ID").format(v) : String(v))} />
        <Bar
          dataKey="value"
          fill={ACCENT}
          radius={[3, 3, 0, 0]}
          cursor="pointer"
          onClick={(d: unknown) => {
            const payload = d as { key?: string; payload?: { key?: string } };
            const key = payload?.payload?.key ?? payload?.key;
            if (key) toggleCrossFilter({ datasetId: widget.datasetId, column: widget.categoryColumn, value: key });
          }}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
