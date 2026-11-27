"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, Sparkles } from "lucide-react";
import Brand from "../../components/Brand";
import LevelCard from "../../components/LevelCard";
import { levelDifficulty } from "../../game/levelGenerator";
import { useGameSave } from "../../game/storage";

export default function LevelsPage() {
  const save = useGameSave();
  const [filter, setFilter] = useState("All");
  const levels = Array.from({ length: 100 }, (_, index) => index + 1);
  const shown = levels.filter((level) => filter === "All" || levelDifficulty(level) === filter);
  const filters = ["All", "Easy", "Beginner", "Normal", "Intermediate", "Hard", "Expert"];
  return (
    <main className="subpage">
      <header className="subpage-nav shell"><Brand /><Link href="/" className="text-link"><ArrowLeft size={15} /> Home</Link></header>
      <section className="subpage-hero shell"><div className="eyebrow"><Sparkles size={14} /> YOUR NEXT LITTLE ADVENTURE</div><h1>100 levels. <span>So many pops.</span></h1><p>Pick up right where you left off, or wander into a new challenge.</p>
        <div className="progress-card"><div className="progress-copy"><strong>Look at you go!</strong><span>Level {save.unlockedLevel || 1} of 100 unlocked</span></div><div className="progress-track"><i style={{ width: `${Math.min(100, ((save.unlockedLevel || 1) - 1) / 99 * 100)}%` }} /></div></div>
      </section>
      <section className="level-select shell">
        <div className="filter-row">{filters.map((item) => <button key={item} className={filter === item ? "filter-chip active" : "filter-chip"} onClick={() => setFilter(item)}>{item}</button>)}</div>
        <div className="level-grid">{shown.map((number) => <LevelCard key={number} level={number} unlocked={number <= (save.unlockedLevel || 1)} completed={(save.completedLevels || []).includes(number)} />)}</div>
        {(save.unlockedLevel || 1) < 100 && <div className="locked-note"><LockKeyhole size={15} /> Complete a level to unlock the next one.</div>}
      </section>
      <footer className="site-footer shell"><Brand /><span>One pop at a time.</span><Link href="/game?mode=classic&level=1" className="text-link">Start from the top <ArrowRight size={15} /></Link></footer>
    </main>
  );
}
