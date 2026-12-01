import Papa from "papaparse";
import { PlayerWeek, STAT_KEYS, StatKey } from "./stats";

const BASE = "https://github.com/nflverse/nflverse-data/releases/download";

// nflverse publishes one file per season. The first URL that responds wins, so
// if nflverse renames a file you only need to edit this list.
const candidateUrls = (season: number) => [
  `${BASE}/stats_player/stats_player_week_${season}.csv`,
  `${BASE}/player_stats/player_stats_${season}.csv`,
];

// A season file is several MB, which is over Next's 2 MB fetch-cache limit, so
// we cache the parsed rows in memory instead. On serverless hosts this lives
// per instance; swap in a database or blob store if you deploy this.
const TTL_MS = 60 * 60 * 1000;
const cache = new Map<number, { at: number; rows: PlayerWeek[] }>();

export async function loadPlayerWeeks(season: number): Promise<PlayerWeek[]> {
  const hit = cache.get(season);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.rows;

  let csv: string | null = null;
  for (const url of candidateUrls(season)) {
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      csv = await res.text();
      break;
    }
  }
  if (!csv) throw new Error(`No nflverse player stats found for ${season}.`);

  const parsed = Papa.parse<Record<string, string | number | null>>(csv, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
  });

  const rows: PlayerWeek[] = [];
  for (const r of parsed.data) {
    if (!r.player_id) continue;
    const values = {} as Record<StatKey, number>;
    for (const key of STAT_KEYS) values[key] = Number(r[key]) || 0;
    rows.push({
      playerId: String(r.player_id),
      name: String(r.player_display_name ?? r.player_name ?? "Unknown"),
      team: String(r.team ?? r.recent_team ?? ""),
      position: String(r.position ?? ""),
      week: Number(r.week),
      seasonType: String(r.season_type ?? "REG"),
      values,
    });
  }

  cache.set(season, { at: Date.now(), rows });
  return rows;
}
