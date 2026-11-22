import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHINA_DESTS, COUNTRY_NAMES, DEST_COLORS, OTHER } from "@/lib/goes/constants";
import { fmtNum } from "@/lib/goes/format";

export function ChinaDestChart({ data, height = 360 }: { data: Record<string, unknown>[]; height?: number }) {
  const keys = [...CHINA_DESTS, OTHER];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 16, right: 8, left: 8, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} angle={-35} textAnchor="end" height={50} />
        <YAxis yAxisId="t" tick={{ fontSize: 11 }} tickFormatter={(v) => fmtNum(v)} width={70} label={{ value: "Import volume (t/month)", angle: -90, position: "insideLeft", fontSize: 11 }} />
        <YAxis yAxisId="s" orientation="right" tick={{ fontSize: 11 }} unit="%" width={50} domain={[0, 100]} label={{ value: "Italy share", angle: 90, position: "insideRight", fontSize: 11 }} />
        <Tooltip formatter={(v, n) => [n === "italyShare" ? `${(v as number)?.toFixed(1)}%` : `${fmtNum(v as number)} t`, n === "italyShare" ? "Italy share" : COUNTRY_NAMES[n as string] ?? "Other EU"]} />
        <Legend formatter={(v) => (v === "italyShare" ? "Italy share of EU imports from China (%)" : v === OTHER ? "Other EU" : COUNTRY_NAMES[v])} wrapperStyle={{ fontSize: 11 }} />
        {keys.map((k) => (
          <Bar key={k} yAxisId="t" dataKey={k} stackId="a" fill={`#${DEST_COLORS[k]}`} maxBarSize={38} />
        ))}
        <Line yAxisId="s" dataKey="italyShare" stroke="var(--color-unit-value)" strokeWidth={2.5} dot={{ r: 3 }} connectNulls={false} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
