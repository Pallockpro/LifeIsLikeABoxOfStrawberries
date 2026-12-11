import { useEffect, useRef } from 'react';
import { BerryMark } from './Logo';

export default function ToSModal({ onAccept }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  // Chrome lets a repeated Esc close a dialog even when cancel is prevented,
  // so onClose reopens it; otherwise the page would be left blank.

  return (
    <dialog
      ref={ref}
      className="dialog tos-dialog"
      style={{ maxWidth: '540px', width: '90vw' }}
      onCancel={(e) => e.preventDefault()}
      onClose={() => ref.current?.showModal()}
    >
      <div className="dialog-head">
        <span className="tos-mark"><BerryMark size={28} /></span>
        <h2 style={{ marginRight: 'auto' }}>Before you play</h2>
      </div>
      <div className="dialog-body">
        <p style={{ fontWeight: 750, fontSize: '1.02rem' }}>
          We are not the owners of these games and never will claim to be.
        </p>
        <p className="muted">
          blueberryg collects browser games for educational and entertainment purposes. All games,
          trademarks and copyrights belong to their respective owners.
        </p>
        <p style={{ fontWeight: 650 }}>By continuing you acknowledge:</p>
        <ul style={{ paddingLeft: '1.15rem', margin: 0, lineHeight: 1.75, color: 'var(--text-2)' }}>
          <li>All games are the property of their original creators.</li>
          <li>This site makes no claim of ownership over any game content.</li>
          <li>Use of this site is at your own risk.</li>
          <li>We are not responsible for the content of individual games.</li>
        </ul>
        <div className="dialog-actions">
          <button className="btn primary lg" onClick={onAccept}>I agree — let me play</button>
        </div>
      </div>
    </dialog>
  );
}
