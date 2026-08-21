import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DatasetRow, LineWidget } from "@/lib/config/types";
import { buildTimeSeries } from "@/lib/aggregation/timeSeries";
import { groupAndAggregate } from "@/lib/aggregation/aggregate";
import { ACCENT, colorForIndex } from "@/lib/utils/colors";

export function LineWidgetView({ widget, rows }: { widget: LineWidget; rows: DatasetRow[] }) {
  if (widget.groupColumn) {
    const groups = groupAndAggregate(rows, widget.groupColumn, "count");
    const groupKeys = groups.map((g) => g.key).slice(0, 8); // batasi jumlah garis agar tetap terbaca
    const buckets = new Map<string, Record<string, number>>();
    for (const key of groupKeys) {
      const subRows = rows.filter((r) => String(r[widget.groupColumn!] ?? "(Kosong)") === key);
      const series = buildTimeSeries(subRows, widget.dateColumn, widget.granularity, widget.agg, widget.valueColumn);
      for (const p of series) {
        if (!buckets.has(p.bucket)) buckets.set(p.bucket, {});
        buckets.get(p.bucket)![key] = p.value;
      }
    }
    const chartData = Array.from(buckets.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([bucket, series]) => ({ bucket, ...series }));

    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
          <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
          <Tooltip formatter={(v) => (typeof v === "number" ? new Intl.NumberFormat("id-ID").format(v) : String(v))} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {groupKeys.map((k, i) => (
            <Line key={k} type="monotone" dataKey={k} stroke={colorForIndex(i)} strokeWidth={2} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  const data = buildTimeSeries(rows, widget.dateColumn, widget.granularity, widget.agg, widget.valueColumn);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
        <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip formatter={(v) => (typeof v === "number" ? new Intl.NumberFormat("id-ID").format(v) : String(v))} />
        <Line type="monotone" dataKey="value" stroke={ACCENT} strokeWidth={2.5} dot={{ r: 2.5 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
