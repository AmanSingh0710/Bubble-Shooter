"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Flame, Target } from "lucide-react";
import Brand from "../../components/Brand";
import { getDailyLevelNumber } from "../../game/levelGenerator";
import { useGameSave, useTodayKey } from "../../game/storage";

export default function DailyPage() {
  const saved = useGameSave();
  const day = useTodayKey();
  const completed = Boolean(day && saved.dailyChallengeDate === day);
  const daily = { completed, best: completed ? saved.dailyChallengeScore || 0 : 0 };
  const level = day ? getDailyLevelNumber(new Date(`${day}T12:00:00Z`)) : 1;
  return (
    <main className="daily-page">
      <header className="subpage-nav shell"><Brand /><Link href="/" className="text-link"><ArrowLeft size={15} /> Home</Link></header>
      <section className="daily-card shell">
        <div className="daily-orbit"><span>✦</span><i /><b /></div>
        <div className="eyebrow"><CalendarDays size={14} /> THE DAILY POP</div><h1>Today&apos;s little <span>puzzle.</span></h1>
        <p>One fresh arrangement. A handful of shots. Can you clear the board before they run out?</p>
        <div className="daily-detail-row"><div><Target size={17} /><span>Limited shots</span></div><div><Flame size={17} /><span>{daily.completed ? "Challenge complete" : "New every day"}</span></div></div>
        <div className="daily-best"><span>YOUR BEST TODAY</span><strong>{daily.best.toLocaleString()}</strong></div>
        <Link className="button button-primary button-large" href={`/game?mode=challenge&level=${level}`}>{daily.completed ? "Play again" : "Take the challenge"} <ArrowRight size={18} /></Link>
        <small>Progress is saved on this device. No account needed.</small>
      </section>
    </main>
  );
}
