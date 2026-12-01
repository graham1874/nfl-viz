"use client";

import { useEffect, useState } from "react";
import type { LiveGame, Team } from "@/lib/live-types";
import WinProbChart from "./WinProbChart";

const quarter = (p: number) => (p > 4 ? "OT" : `Q${p}`);

function Side({ team }: { team: Team }) {
  return (
    <div className="side" style={{ borderLeftColor: team.color }}>
      <span className="abbr">{team.abbr}</span>
      <span className="score">{team.score}</span>
      <span className="teamname">{team.name}</span>
    </div>
  );
}

export default function GameFeed({ gameId }: { gameId: string }) {
  const [data, setData] = useState<LiveGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [scoringOnly, setScoringOnly] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async () => {
      let next = 10_000; // live games refresh every 10 seconds
      if (!document.hidden) {
        try {
          const res = await fetch(`/api/game/${gameId}`);
          if (!res.ok) throw new Error(`Request failed (${res.status})`);
          const json: LiveGame = await res.json();
          if (cancelled) return;
          setData(json);
          setError(null);
          setUpdatedAt(new Date());
          if (json.game.state === "post") return; // final: stop polling
          if (json.game.state === "pre") next = 60_000;
        } catch (e) {
          if (cancelled) return;
          setError((e as Error).message);
          next = 20_000;
        }
      }
      timer = setTimeout(tick, next);
    };

    tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [gameId]);

  if (!data) {
    return <p className="notice">{error ? `Couldn’t load this game. ${error}` : "Loading game…"}</p>;
  }

  const { game, plays, winProb } = data;
  const shown = (scoringOnly ? plays.filter((p) => p.scoring) : plays).slice().reverse();

  return (
    <div className="gamefeed">
      <div className="gamehead">
        <Side team={game.away} />
        <div className="status">
          {game.state === "in" && <span className="livedot" aria-hidden="true" />}
          <span>{game.state === "in" ? `Live, ${game.detail}` : game.detail}</span>
        </div>
        <Side team={game.home} />
      </div>

      {error && <p className="notice">Showing the last update. Retrying: {error}</p>}

      {winProb.length > 1 && (
        <section className="panel">
          <h2>Win probability</h2>
          <p className="sub">{game.home.name}’s chance of winning after each play.</p>
          <WinProbChart data={winProb} teamLabel={game.home.abbr} />
        </section>
      )}

      <section className="panel">
        <div className="feedhead">
          <h2>Play by play</h2>
          <label className="check">
            <input type="checkbox" checked={scoringOnly} onChange={(e) => setScoringOnly(e.target.checked)} />
            Scoring plays only
          </label>
        </div>
        {shown.length === 0 ? (
          <p className="sub">
            {game.state === "pre" ? "Plays will appear once the game starts." : "No plays to show yet."}
          </p>
        ) : (
          <ol className="plays">
            {shown.map((p) => (
              <li key={p.id} className={p.scoring ? "play scoring" : "play"}>
                <div className="when">
                  {quarter(p.period)} {p.clock}
                </div>
                <div>
                  {p.down && <div className="down">{p.down}</div>}
                  <div>{p.text}</div>
                  {p.scoring && (
                    <div className="scoreline">
                      {game.away.abbr} {p.awayScore}, {game.home.abbr} {p.homeScore}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {updatedAt && (
        <p className="sub">
          Updated {updatedAt.toLocaleTimeString()}.{" "}
          {game.state === "in" ? "Refreshes every 10 seconds while this tab is open." : ""}
        </p>
      )}
    </div>
  );
}
