import Link from "next/link";
import { Lock, Star } from "lucide-react";

export default function LevelCard({ level, unlocked, completed }) {
  return (
    <Link href={unlocked ? `/game?level=${level}` : "#"} className={`level-card ${!unlocked ? "locked" : ""}`}
      aria-disabled={!unlocked} onClick={(event) => { if (!unlocked) event.preventDefault(); }}>
      <span className="level-card-icon">{unlocked ? <span>{String(level).padStart(2, "0")}</span> : <Lock size={15} />}</span>
      <strong>Level {level}</strong>
      <small>{completed ? <><Star size={12} fill="currentColor" /> Complete</> : unlocked ? "Ready to play" : "Locked"}</small>
    </Link>
  );
}
