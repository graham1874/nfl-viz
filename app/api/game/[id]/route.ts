import { NextResponse } from "next/server";
import { getGame } from "@/lib/espn";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Invalid game id" }, { status: 400 });
  }
  try {
    const game = await getGame(id);
    return NextResponse.json(game, {
      headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10" },
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 });
  }
}
