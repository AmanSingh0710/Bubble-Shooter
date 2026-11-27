import Link from "next/link";
import { ArrowRight, House, RotateCcw, Star } from "lucide-react";

export default function LevelCompleteModal({ level, score, bonus, onNext, onRestart }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="level-complete-title">
      <div className="result-modal celebration-modal">
        <div className="result-emoji">🎉</div><p className="eyebrow">LEVEL {level} COMPLETE</p>
        <h2 id="level-complete-title">Pop-tastic!</h2><p>Every last bubble is gone. That was a beautiful shot.</p>
        <div className="stars-row"><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /></div>
        <div className="result-score"><span>SCORE · +{bonus} CLEAR BONUS</span><strong>{score.toLocaleString()}</strong></div>
        <button className="button button-primary full-button" onClick={onNext}>Next level <ArrowRight size={17} /></button>
        <div className="result-links"><button className="text-link" onClick={onRestart}><RotateCcw size={14} /> Replay</button><Link className="text-link" href="/"><House size={14} /> Home</Link></div>
      </div>
    </div>
  );
}
