// One line-art glyph per category, shared by the sidebar, the home grid and the footer.
export const CATEGORY_PATHS = {
  Action: 'M5 19 19 5M14 5h5v5M5 5l4 4',
  Adventure: 'M3 20 9 8l4 6 3-4 5 10Z',
  Arcade: 'M6 12h4M8 10v4M15 11h.01M18 13h.01M4 7h16a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
  Puzzle: 'M4 4h7v3a2 2 0 1 0 4 0V4h5v7h-3a2 2 0 1 0 0 4h3v5H4Z',
  Racing: 'M4 20V4m0 0h14l-3 4 3 4H4',
  Sports: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  Strategy: 'M8 21h8M10 17h4l1-6h-6Zm-1-6 1-4h4l1 4M12 3v4',
  Multiplayer: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 1a2.5 2.5 0 1 0 0-5M3 20c0-3 3-5 6-5s6 2 6 5m2-5c2 0 4 1.5 4 4',
  Simulation: 'M4 18h16M6 18V9l6-4 6 4v9M10 18v-5h4v5',
  Casual: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-3-7c1.5 2 4.5 2 6 0M9 9h.01M15 9h.01',
};

export default function CategoryIcon({ category, size = 18, ...rest }) {
  const d = CATEGORY_PATHS[category];
  if (!d) return null;
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}
    >
      <path d={d} />
    </svg>
  );
}
