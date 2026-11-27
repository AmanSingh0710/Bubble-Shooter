export default function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="generic-modal-title">
      <div className="result-modal"><button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <p className="eyebrow">BUBBLE SHOOTER</p><h2 id="generic-modal-title">{title}</h2>{children}
      </div>
    </div>
  );
}
