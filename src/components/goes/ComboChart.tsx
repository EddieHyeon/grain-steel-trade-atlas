import { Bar, CartesianGrid, ComposedChart, LabelList, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, ReferenceLine } from "recharts";
import type { Point } from "@/lib/goes/engine";
import { fmtNum } from "@/lib/goes/format";

export function ComboChart({ data, height = 340, labels = true }: { data: Point[]; height?: number; labels?: boolean }) {
  const splitAt = data.findIndex((p) => p.kind === "month");
  const rows = data.map((p) => ({ ...p, tonnes: p.tonnes, uv: p.uv }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={rows} margin={{ top: 24, right: 8, left: 8, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-35} textAnchor="end" height={50} />
        <YAxis yAxisId="t" tick={{ fontSize: 11 }} tickFormatter={(v) => fmtNum(v)} label={{ value: "Import volume (t/month)", angle: -90, position: "insideLeft", fontSize: 11, dx: -2 }} width={70} />
        <YAxis yAxisId="uv" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v) => fmtNum(v)} label={{ value: "Unit value (EUR/t)", angle: 90, position: "insideRight", fontSize: 11 }} width={70} />
        <Tooltip formatter={(v, n, item) => {
          const p = item?.payload as Point | undefined;
          if (n === "uv") return [`${fmtNum(v as number)} EUR/t`, "Unit value"];
          return p?.kind === "year" ? [`${fmtNum(v as number)} t/month (${p.averageMonths === 12 ? "annual" : "YTD"} total ${fmtNum(p.annualTonnes ?? null)} t ÷ ${p.averageMonths ?? 12})`, "Import volume"] : [`${fmtNum(v as number)} t`, "Import volume"];
        }} />
        <Legend formatter={(v) => (v === "uv" ? "Import unit value (EUR/t)" : "Import volume (t/month; CY monthly average)")} wrapperStyle={{ fontSize: 12 }} />
        {splitAt > 0 && <ReferenceLine yAxisId="t" x={rows[splitAt - 1]!.label} stroke="var(--color-muted-foreground)" strokeDasharray="3 3" />}
        <Bar yAxisId="t" dataKey="tonnes" fill="var(--color-volume)" maxBarSize={38}>
          {labels && <LabelList dataKey="tonnes" position="top" fontSize={9} formatter={(v: unknown) => (v == null ? "" : fmtNum(v as number))} />}
        </Bar>
        <Line yAxisId="uv" dataKey="uv" stroke="var(--color-unit-value)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--color-unit-value)" }} connectNulls={false} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
