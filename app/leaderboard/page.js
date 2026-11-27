"use client";

import Link from "next/link";
import { ArrowLeft, Crown, Medal, Trophy } from "lucide-react";
import Brand from "../../components/Brand";
import { useGameSave } from "../../game/storage";

export default function LeaderboardPage() {
  const save = useGameSave();
  const scores = save.scores || [];
  const modeName = (mode) => ({ "time-attack": "Time attack", "endless": "Endless", "challenge": "Challenge" }[mode] || "Classic");
  return (
    <main className="subpage">
      <header className="subpage-nav shell"><Brand /><Link href="/" className="text-link"><ArrowLeft size={15} /> Home</Link></header>
      <section className="subpage-hero shell leaderboard-hero"><div className="eyebrow"><Trophy size={14} /> YOUR PERSONAL HALL OF FAME</div><h1>Look at those <span>scores.</span></h1><p>Your best runs, saved right here on this device. No account, no fuss.</p></section>
      <section className="leaderboard-card shell">
        <div className="leaderboard-head"><span>RANK</span><span>RUN</span><span>MODE</span><span>DATE</span><span>SCORE</span></div>
        {!scores.length ? <div className="empty-scores"><div>🏆</div><h2>Your podium is waiting.</h2><p>Play a round and your scores will find a home here.</p><Link className="button button-primary" href="/game?mode=classic">Play a round</Link></div> :
          scores.map((entry, index) => <div className="leaderboard-row" key={`${entry.date}-${index}`}><span className={`rank-badge rank-${index + 1}`}>{index === 0 ? <Crown size={15} /> : index + 1 <= 3 ? <Medal size={15} /> : `#${index + 1}`}</span><strong>Level {entry.level}</strong><span className="leader-mode">{modeName(entry.mode)}</span><time>{new Date(entry.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</time><b>{entry.score.toLocaleString()}</b></div>)}
      </section>
      <footer className="site-footer shell"><Brand /><span>Every score has a story.</span><Link href="/game?mode=classic" className="text-link">Play again <Trophy size={15} /></Link></footer>
    </main>
  );
}
