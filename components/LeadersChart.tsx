"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COLORS } from "@/lib/theme";
import type { Leader } from "@/lib/stats";

export default function LeadersChart({
  data,
  selectedId,
  label,
}: {
  data: Leader[];
  selectedId: string;
  label: string;
}) {
  const router = useRouter();
  const params = useSearchParams();

  const select = (id: string) => {
    const p = new URLSearchParams(params.toString());
    p.set("player", id);
    router.push(`/?${p.toString()}`, { scroll: false });
  };

  return (
    <div style={{ width: "100%", height: data.length * 40 + 30 }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
          {/* Vertical gridlines play the role of yard lines */}
          <CartesianGrid horizontal={false} stroke={COLORS.chalk} />
          <XAxis type="number" tick={{ fill: COLORS.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={140}
            tick={{ fill: COLORS.ink, fontSize: 13 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(23,32,27,0.05)" }}
            formatter={(v) => [Number(v).toLocaleString(), label]}
            labelFormatter={(name, items) => {
              const team = items?.[0]?.payload?.team;
              return team ? `${name} (${team})` : String(name);
            }}
          />
          <Bar
            dataKey="total"
            barSize={22}
            radius={[0, 3, 3, 0]}
            style={{ cursor: "pointer" }}
            onClick={(entry) => {
              const id = (entry as unknown as { payload?: Leader }).payload?.id;
              if (id) select(id);
            }}
          >
            {data.map((d) => (
              <Cell
                key={d.id}
                fill={d.id === selectedId ? COLORS.flag : COLORS.turf}
                stroke={d.id === selectedId ? COLORS.ink : "none"}
                strokeWidth={1.5}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
