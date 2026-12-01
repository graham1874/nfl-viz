import Link from "next/link";
import { Suspense } from "react";
import LiveApp from "@/components/LiveApp";

export const metadata = { title: "Live games | NFL stat explorer" };

export default function LivePage() {
  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Live games</h1>
          <Link className="navlink" href="/">Season stats</Link>
        </div>
      </header>
      <Suspense fallback={<p className="notice">Loading…</p>}>
        <LiveApp />
      </Suspense>
      <footer>Live scores and plays come from ESPN’s unofficial public endpoints and may change without notice.</footer>
    </main>
  );
}
