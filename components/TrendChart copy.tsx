"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLORS } from "@/lib/theme";

export default function TrendChart({
  data,
  label,
}: {
  data: { week: number; value: number }[];
  label: string;
}) {
  return (
    <div style={{ width: "100%", height: 320 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={COLORS.chalk} />
          <XAxis
            dataKey="week"
            tick={{ fill: COLORS.muted, fontSize: 12 }}
            axisLine={{ stroke: COLORS.chalk }}
            tickLine={false}
            label={{ value: "Week", position: "insideBottomRight", offset: -2, fill: COLORS.muted, fontSize: 12 }}
          />
          <YAxis tick={{ fill: COLORS.muted, fontSize: 12 }} axisLine={false} tickLine={false} width={44} />
          <Tooltip
            formatter={(v) => [Number(v).toLocaleString(), label]}
            labelFormatter={(w) => `Week ${w}`}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={COLORS.turf}
            strokeWidth={2.5}
            dot={{ r: 5, fill: COLORS.flag, stroke: COLORS.ink, strokeWidth: 1.5 }}
            activeDot={{ r: 7, fill: COLORS.flag, stroke: COLORS.ink, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
