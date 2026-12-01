import { NextResponse } from "next/server";
import { getScoreboard } from "@/lib/espn";

export async function GET() {
  try {
    const games = await getScoreboard();
    // Short shared cache so many viewers don't each hit ESPN directly.
    return NextResponse.json(games, {
      headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" },
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 });
  }
}
