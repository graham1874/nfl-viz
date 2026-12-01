import Link from "next/link";
import { Suspense } from "react";
import Controls from "@/components/Controls";
import LeadersChart from "@/components/LeadersChart";
import TrendChart from "@/components/TrendChart";
import { loadPlayerWeeks } from "@/lib/nflverse";
import { STATS, StatKey, leaders, weeklyTrend } from "@/lib/stats";

type SearchParams = Promise<{ season?: string; stat?: string; player?: string }>;

function currentSeason() {
  const now = new Date();
  // The season starts in September; before that, the latest season is last year's.
  return now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
}

async function Dashboard({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const latest = currentSeason();
  const seasons = Array.from({ length: latest - 2014 }, (_, i) => latest - i);

  const season = seasons.includes(Number(sp.season)) ? Number(sp.season) : latest;
  const stat = (sp.stat && sp.stat in STATS ? sp.stat : "passing_yards") as StatKey;
  const label = STATS[stat];

  let content: React.ReactNode;
  try {
    const rows = await loadPlayerWeeks(season);
    const top = leaders(rows, stat);
    const selectedId = sp.player ?? top[0]?.id ?? "";
    const player = rows.find((r) => r.playerId === selectedId);
    const trend = weeklyTrend(rows, selectedId, stat);

    content = (
      <div className="grid">
        <section className="panel">
          <h2>{label} leaders</h2>
          <p className="sub">Regular season {season}. Select a player to see their weeks.</p>
          <LeadersChart data={top} selectedId={selectedId} label={label} />
        </section>
        <section className="panel">
          <h2>{player?.name ?? "No player selected"}</h2>
          <p className="sub">
            {player ? `${player.team}, ${player.position}. ` : ""}
            {label} by week.
          </p>
          {trend.length ? (
            <TrendChart data={trend} label={label} />
          ) : (
            <p className="notice">No regular-season games found for this player.</p>
          )}
        </section>
      </div>
    );
  } catch (err) {
    content = (
      <p className="notice">
        Couldn’t load {season} stats from nflverse. {(err as Error).message} Try an earlier season, or check
        the file names in lib/nflverse.ts.
      </p>
    );
  }

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>NFL stat explorer</h1>
          <Link className="navlink" href="/live">Live games</Link>
        </div>
        <Controls season={season} stat={stat} seasons={seasons} stats={STATS} />
      </header>
      {content}
      <footer>Data from nflverse, licensed CC BY 4.0.</footer>
    </main>
  );
}

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <main className="page">
          <header className="top">
            <h1>NFL stat explorer</h1>
          </header>
          <p className="notice">Loading stats…</p>
        </main>
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}
