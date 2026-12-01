"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { GameSummary } from "@/lib/live-types";
import GameFeed from "./GameFeed";

export default function LiveApp() {
  const router = useRouter();
  const params = useSearchParams();
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async () => {
      if (!document.hidden) {
        try {
          const res = await fetch("/api/scoreboard");
          if (!res.ok) throw new Error(`Request failed (${res.status})`);
          const json: GameSummary[] = await res.json();
          if (!cancelled) {
            setGames(json);
            setError(null);
          }
        } catch (e) {
          if (!cancelled) setError((e as Error).message);
        }
      }
      if (!cancelled) timer = setTimeout(tick, 30_000);
    };

    tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!games) {
    return <p className="notice">{error ? `Couldn’t load the scoreboard. ${error}` : "Loading this week’s games…"}</p>;
  }
  if (games.length === 0) {
    return <p className="notice">No games on the scoreboard right now. Check back closer to game day.</p>;
  }

  const selected = params.get("game") ?? games.find((g) => g.state === "in")?.id ?? games[0].id;

  return (
    <>
      <div className="games" role="list">
        {games.map((g) => (
          <button
            key={g.id}
            role="listitem"
            className="chip"
            aria-pressed={g.id === selected}
            onClick={() => router.replace(`/live?game=${g.id}`, { scroll: false })}
          >
            <span className="chipteams">
              {g.away.abbr} {g.state !== "pre" && g.away.score}
              <span className="at"> at </span>
              {g.home.abbr} {g.state !== "pre" && g.home.score}
            </span>
            <span className="chipstatus">
              {g.state === "in" && <span className="livedot" aria-hidden="true" />}
              {g.detail}
            </span>
          </button>
        ))}
      </div>
      <GameFeed key={selected} gameId={selected} />
    </>
  );
}
