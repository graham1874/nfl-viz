"use client";

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { COLORS } from "@/lib/theme";

export default function WinProbChart({ data, teamLabel }: { data: number[]; teamLabel: string }) {
  const points = data.map((home, i) => ({ play: i + 1, home }));
  return (
    <div style={{ width: "100%", height: 200 }}>
      <ResponsiveContainer>
        <LineChart data={points} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={COLORS.chalk} />
          <XAxis dataKey="play" hide />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 50, 100]}
            unit="%"
            tick={{ fill: COLORS.muted, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <ReferenceLine y={50} stroke={COLORS.muted} strokeDasharray="4 4" />
          <Tooltip
            formatter={(v) => [`${v}%`, `${teamLabel} win probability`]}
            labelFormatter={(p) => `Play ${p}`}
          />
          <Line type="stepAfter" dataKey="home" stroke={COLORS.turf} strokeWidth={2.5} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
