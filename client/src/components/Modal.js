'use client';

export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content fade-in" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="modal-title">{title}</div>
          <button onClick={onClose} className="btn btn-outline" style={{ padding: '4px 10px', fontSize: 16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
