import Link from "next/link";
import { ArrowLeft, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

export default function GameHeader({ level, mode, score, paused, onPause, onRestart, sound, onSound }) {
  return (
    <header className="game-topbar">
      <Link href="/" className="icon-button" aria-label="Back to home"><ArrowLeft size={18} /></Link>
      <div className="game-top-title">
        <span>{mode.replace("-", " ")} MODE</span>
        <strong>Level {level}</strong>
      </div>
      <div className="game-score-pill"><span>YOUR SCORE</span><strong>{score.toLocaleString()}</strong></div>
      <button className="icon-button" onClick={onSound} aria-label={sound ? "Mute sounds" : "Enable sounds"}>
        {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
      <button className="icon-button" onClick={onRestart} aria-label="Restart level"><RotateCcw size={18} /></button>
      <button className="icon-button primary-icon" onClick={onPause} aria-label={paused ? "Resume" : "Pause"}>
        {paused ? <Play size={18} /> : <Pause size={18} />}
      </button>
    </header>
  );
}
