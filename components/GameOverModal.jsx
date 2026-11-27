import Link from "next/link";
import { RotateCcw, House } from "lucide-react";

export default function GameOverModal({ score, onRestart }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="game-over-title">
      <div className="result-modal">
        <div className="result-emoji">💫</div><p className="eyebrow">EVERY POP COUNTS</p>
        <h2 id="game-over-title">So close!</h2><p>The bubbles reached the line. Take a breath and give it another shot.</p>
        <div className="result-score"><span>FINAL SCORE</span><strong>{score.toLocaleString()}</strong></div>
        <button className="button button-primary full-button" onClick={onRestart}><RotateCcw size={17} /> Try again</button>
        <Link className="text-link" href="/"><House size={14} /> Back home</Link>
      </div>
    </div>
  );
}
