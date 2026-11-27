export default function BubbleLauncher({ current, next, shots }) {
  return (
    <div className="launcher-info" aria-label={`${current} bubble, next ${next}, ${shots} shots remaining`}>
      <div className="next-bubble-wrap"><span>NEXT</span><i className={`bubble bubble-${next}`} /></div>
      <div className="ammo-indicator"><span>SHOTS LEFT</span><strong>{shots}</strong><div className="ammo-dots">{Array.from({ length: Math.min(shots, 8) }, (_, index) => <i key={index} />)}</div></div>
      <div className={`launcher-bubble bubble-${current}`} />
    </div>
  );
}
