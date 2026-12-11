import { Link } from 'react-router-dom';

/** The blueberry mark: a round berry with its star-shaped calyx and a short stem. */
export function BerryMark({ size = 28, flat = false }) {
  const berry = flat ? '#1a7cf3' : 'var(--brand)';
  const star = flat ? '#bfdcff' : 'var(--sky)';
  const stem = flat ? '#0fa98e' : 'var(--mint)';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="mark">
      <path d="M16.3 8.2c-.4-2.3.3-4 2.2-5.2" fill="none" stroke={stem} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M12.6 5.6c1.9-.2 3 .6 3.5 2.3-1.9.5-3.1-.2-3.5-2.3Z" fill={stem} />
      <circle cx="16" cy="18.4" r="11.1" fill={berry} />
      <path d="M16 29.5a11.1 11.1 0 0 0 6.6-20 11.1 11.1 0 0 1-4.4 19.8c-.7.1-1.4.2-2.2.2Z" fill="rgba(3,18,42,.2)" />
      <circle cx="11.4" cy="14" r="2.9" fill="rgba(255,255,255,.26)" />
      <path
        fill={star}
        d="M16 7.9l1.45 3.72 3.98.22-3.1 2.5 1.04 3.85L16 16.1l-3.37 2.08 1.04-3.85-3.1-2.5 3.98-.22L16 7.9Z"
      />
      <circle cx="16" cy="13.2" r="1.25" fill={berry} opacity=".55" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="blueberryg home">
      <BerryMark size={29} />
      <span className="logo-word">blueberry<b>g</b></span>
    </Link>
  );
}
