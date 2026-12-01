"use client";

import { useRouter } from "next/navigation";

type Props = {
  season: number;
  stat: string;
  seasons: number[];
  stats: Record<string, string>;
};

export default function Controls({ season, stat, seasons, stats }: Props) {
  const router = useRouter();
  const go = (next: { season?: string; stat?: string }) => {
    const p = new URLSearchParams({
      season: next.season ?? String(season),
      stat: next.stat ?? stat,
    });
    router.push(`/?${p.toString()}`);
  };

  return (
    <div className="controls">
      <label>
        Season
        <select value={season} onChange={(e) => go({ season: e.target.value })}>
          {seasons.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Stat
        <select value={stat} onChange={(e) => go({ stat: e.target.value })}>
          {Object.entries(stats).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
