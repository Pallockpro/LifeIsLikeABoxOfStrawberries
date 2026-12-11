import { memo } from 'react';

// Every category shares a cool, navy-family base so a grid of tiles reads as one
// system; the mid/light hues stay distinct so categories are still tellable apart.
const PALETTES = {
  Action: ['#17253d', '#e8556d', '#ffd9c6'],
  Adventure: ['#13283a', '#2fae86', '#e8f3c9'],
  Arcade: ['#1b2140', '#7b7bf0', '#ffd27a'],
  Puzzle: ['#122740', '#3f9ddd', '#e6f1fb'],
  Racing: ['#1d2338', '#f0873c', '#ffe6c4'],
  Sports: ['#122e38', '#30b2b0', '#eaf6ea'],
  Strategy: ['#1e2436', '#c2a055', '#f3ead6'],
  Multiplayer: ['#1d2140', '#c569c0', '#f7dcef'],
  Simulation: ['#14222f', '#5a9ec4', '#e9eff4'],
  Casual: ['#1a2440', '#5fc2e8', '#fde9d6'],
};

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed) {
  let s = seed;
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
}

function Pattern({ kind, r, mid, light }) {
  switch (kind) {
    case 0: // stacked rings
      return <g fill="none" stroke={mid} strokeWidth="10" opacity=".9">{[0, 1, 2, 3].map((i) => <circle key={i} cx={240 + r() * 60} cy={40 + r() * 60} r={30 + i * 34} opacity={1 - i * 0.2} />)}</g>;
    case 1: // diagonal bands
      return <g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={110 + i * 46} y={-60} width={22} height={320} fill={i % 2 ? light : mid} opacity={i % 2 ? 0.2 : 0.85} transform="rotate(28 200 90)" />)}</g>;
    case 2: // dot grid
      return <g fill={light} opacity=".35">{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={150 + (i % 10) * 18} cy={14 + Math.floor(i / 10) * 18} r={r() > 0.7 ? 4 : 2} />)}<circle cx="260" cy="120" r="64" fill={mid} opacity="1" /></g>;
    case 3: // stepped blocks
      return <g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={160 + i * 32} y={180 - (i + 1) * 22 - r() * 20} width={28} height={200} rx={3} fill={mid} opacity={0.5 + i * 0.09} />)}</g>;
    case 4: // big wedge + small square
      return <g><path d={`M180 180 L320 ${10 + r() * 30} L320 180 Z`} fill={mid} /><rect x={190 + r() * 40} y={30 + r() * 30} width="34" height="34" rx="4" fill={light} opacity=".85" transform="rotate(15 210 50)" /></g>;
    default: // arcs
      return <g fill="none" strokeLinecap="round" strokeWidth="14">{[0, 1, 2].map((i) => <path key={i} d={`M${150 + i * 30} 180 A ${110 - i * 20} ${110 - i * 20} 0 0 1 ${330} ${70 + i * 20}`} stroke={i === 1 ? light : mid} opacity={i === 1 ? 0.5 : 0.9} />)}</g>;
  }
}

function initials(title) {
  const words = title.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  if (/^\d/.test(words[0] || '')) return words[0].slice(0, 4);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '?').slice(0, 2)).toUpperCase();
}

function GameThumbSVG({ game, className }) {
  const [bg, mid, light] = PALETTES[game.category] || PALETTES.Casual;
  const h = hash(game.id);
  const r = rng(h);
  const kind = h % 6;
  return (
    <svg className={`thumb ${className}`} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label={game.title}>
      <defs>
        <radialGradient id={`gl-${game.id}`} cx="22%" cy="14%" r="95%">
          <stop offset="0%" stopColor={mid} stopOpacity=".38" />
          <stop offset="100%" stopColor={bg} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="180" fill={bg} />
      <rect width="320" height="180" fill={`url(#gl-${game.id})`} />
      <Pattern kind={kind} r={r} mid={mid} light={light} />
      <text x="22" y="150" fill={light} fontFamily="Plus Jakarta Sans, system-ui, sans-serif" fontWeight="800" fontSize="62" letterSpacing="-2.5" opacity=".95">{initials(game.title)}</text>
    </svg>
  );
}

function GameThumb({ game, className = '' }) {
  return <GameThumbSVG game={game} className={className} />;
}

export default memo(GameThumb);
