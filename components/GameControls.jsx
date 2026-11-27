import { Crosshair, Flame, Plus, Rainbow, Bomb } from "lucide-react";

const controls = [
  { id: "rainbow", title: "Rainbow", Icon: Rainbow },
  { id: "fire", title: "Fireball", Icon: Flame },
  { id: "bomb", title: "Bomb", Icon: Bomb },
  { id: "precision", title: "Precision", Icon: Crosshair },
  { id: "extra", title: "Extra shot", Icon: Plus },
];

export default function GameControls({ charges, activePower, onUse }) {
  return (
    <div className="powerup-row" aria-label="Power-ups">
      {controls.map(({ id, title, Icon }) => (
        <button key={id} className={`powerup-button ${activePower === id ? "selected" : ""}`}
          onClick={() => onUse(id)} disabled={!charges[id]} title={title} aria-label={`${title}, ${charges[id]} remaining`}>
          <Icon size={17} /><span>{title}</span><b>{charges[id]}</b>
        </button>
      ))}
    </div>
  );
}
