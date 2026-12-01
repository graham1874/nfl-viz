export const STATS = {
  passing_yards: "Passing yards",
  passing_tds: "Passing touchdowns",
  rushing_yards: "Rushing yards",
  rushing_tds: "Rushing touchdowns",
  receiving_yards: "Receiving yards",
  receptions: "Receptions",
  receiving_tds: "Receiving touchdowns",
  fantasy_points_ppr: "Fantasy points (PPR)",
} as const;

export type StatKey = keyof typeof STATS;
export const STAT_KEYS = Object.keys(STATS) as StatKey[];

export type PlayerWeek = {
  playerId: string;
  name: string;
  team: string;
  position: string;
  week: number;
  seasonType: string;
  values: Record<StatKey, number>;
};

export type Leader = { id: string; name: string; team: string; total: number };

/** Regular-season totals per player, highest first. */
export function leaders(rows: PlayerWeek[], stat: StatKey, limit = 10): Leader[] {
  const byPlayer = new Map<string, Leader>();
  for (const r of rows) {
    if (r.seasonType !== "REG") continue;
    const cur = byPlayer.get(r.playerId) ?? {
      id: r.playerId,
      name: r.name,
      team: r.team,
      total: 0,
    };
    cur.total += r.values[stat];
    cur.team = r.team; // last team seen in the season
    byPlayer.set(r.playerId, cur);
  }
  return [...byPlayer.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, limit)
    .map((l) => ({ ...l, total: Math.round(l.total * 10) / 10 }));
}

/** One player's regular-season value for each week they played. */
export function weeklyTrend(rows: PlayerWeek[], playerId: string, stat: StatKey) {
  return rows
    .filter((r) => r.playerId === playerId && r.seasonType === "REG")
    .sort((a, b) => a.week - b.week)
    .map((r) => ({ week: r.week, value: r.values[stat] }));
}
