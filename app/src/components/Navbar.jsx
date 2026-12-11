import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Logo from './Logo';
import SearchBox from './SearchBox';
import GameThumb from './GameThumb';
import { ClockIcon, MenuIcon, MoonIcon, SunIcon } from './Icons';
import { useHistory, useTheme } from '../lib/storage';
import { getGame } from '../data/games';

function RecentMenu() {
  const [open, setOpen] = useState(false);
  const { recent } = useHistory();
  const ref = useRef(null);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const games = recent.map(getGame).filter(Boolean).slice(0, 6);
  return (
    <div className="popover-wrap" ref={ref}>
      <button className="icon-btn" aria-label="Recently played" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <ClockIcon />
      </button>
      {open && (
        <div className="popover">
          <div className="popover-head"><strong>Recently played</strong><Link to="/library" className="text-link">Library</Link></div>
          {games.length ? (
            <ul className="mini-list">
              {games.map((g) => (
                <li key={g.id}>
                  <Link to={`/game/${g.id}`}>
                    <span className="suggest-thumb"><GameThumb game={g} /></span>
                    <span className="suggest-text"><strong>{g.title}</strong><small>{g.category}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="muted small pad">Games you play will show up here.</p>}
        </div>
      )}
    </div>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const prefersDark = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const dark = theme === 'dark' || (theme === 'system' && prefersDark);
  return (
    <button
      className="icon-btn"
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

export default function Navbar({ navOpen, onToggleNav }) {
  const loc = useLocation();
  const [params] = useSearchParams();
  const currentQ = loc.pathname === '/search' ? params.get('q') || '' : '';

  // "/" jumps to the search box, like most sites.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const box = document.querySelector('.nav-search input');
      if (!box || !box.offsetParent) return;
      e.preventDefault();
      box.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="nav">
      <div className="nav-inner">
        <button
          className="icon-btn nav-burger"
          aria-label={navOpen ? 'Hide menu' : 'Show menu'}
          aria-expanded={navOpen}
          aria-controls="sidebar"
          onClick={onToggleNav}
        >
          <MenuIcon />
        </button>
        <Logo />
        <div className="nav-search">
          <SearchBox initial={currentQ} placeholder="Search games  ( / )" />
        </div>
        <div className="nav-actions">
          <ThemeToggle />
          <RecentMenu />
        </div>
      </div>
    </header>
  );
}
