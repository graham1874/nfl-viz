/* eslint-disable @typescript-eslint/no-explicit-any */
// ESPN's NFL endpoints are unofficial and undocumented, so every read below is
// defensive: a missing field should produce an empty value, not a crash.
import type { GameState, GameSummary, LiveGame, Play, Team } from "./live-types";

const SITE = "https://site.api.espn.com/apis/site/v2/sports/football/nfl";

async function getJson(url: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`ESPN responded with ${res.status}`);
  return res.json();
}

function toTeam(c: any): Team {
  return {
    abbr: c?.team?.abbreviation ?? "",
    name: c?.team?.displayName ?? c?.team?.name ?? "",
    color: c?.team?.color ? `#${c.team.color}` : "#5b665f",
    score: Number(c?.score ?? 0) || 0,
  };
}

function toGame(id: string, comp: any): GameSummary {
  const competitors: any[] = comp?.competitors ?? [];
  const home = competitors.find((c) => c.homeAway === "home");
  const away = competitors.find((c) => c.homeAway === "away");
  const type = comp?.status?.type ?? {};
  const state: GameState = type.state === "in" || type.state === "post" ? type.state : "pre";
  return {
    id,
    state,
    detail: type.shortDetail ?? type.detail ?? "",
    home: toTeam(home),
    away: toTeam(away),
  };
}

/** This week's games, live ones first. */
export async function getScoreboard(): Promise<GameSummary[]> {
  const data = await getJson(`${SITE}/scoreboard`);
  const order = { in: 0, pre: 1, post: 2 };
  return (data.events ?? [])
    .map((e: any) => toGame(String(e.id), e.competitions?.[0]))
    .sort((a: GameSummary, b: GameSummary) => order[a.state] - order[b.state]);
}

/** One game: score, every play so far, and win probability if ESPN provides it. */
export async function getGame(id: string): Promise<LiveGame> {
  const data = await getJson(`${SITE}/summary?event=${id}`);
  const game = toGame(id, data.header?.competitions?.[0]);

  const drives: any[] = [
    ...(data.drives?.previous ?? []),
    ...(data.drives?.current ? [data.drives.current] : []),
  ];

  const plays: Play[] = drives
    .flatMap((d) => d.plays ?? [])
    .map((p: any) => ({
      id: String(p.id),
      period: Number(p.period?.number ?? 0),
      clock: p.clock?.displayValue ?? "",
      down: p.start?.downDistanceText ?? p.start?.shortDownDistanceText ?? "",
      text: p.text ?? p.shortText ?? "",
      scoring: Boolean(p.scoringPlay),
      homeScore: Number(p.homeScore ?? 0) || 0,
      awayScore: Number(p.awayScore ?? 0) || 0,
    }));

  const winProb: number[] = (data.winprobability ?? [])
    .map((w: any) => Math.round(Number(w.homeWinPercentage) * 1000) / 10)
    .filter((n: number) => !Number.isNaN(n));

  return { game, plays, winProb };
}
