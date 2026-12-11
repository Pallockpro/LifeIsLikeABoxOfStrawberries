import { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import CategoryIcon from './CategoryIcon';
import {
  BookmarkIcon, ClockPlusIcon, CompassIcon, DiceIcon, FilmIcon, FireIcon,
  HomeIcon, LayersIcon, SettingsIcon, SparkIcon, StarIcon, TrendIcon, UsersIcon,
} from './Icons';
import { CATEGORIES, games, randomGame } from '../data/games';

const BROWSE = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/explore', label: 'Explore', Icon: CompassIcon },
  { to: '/videos', label: 'Videos', Icon: FilmIcon },
  { to: '/library', label: 'My library', Icon: BookmarkIcon },
];

const PICKS = [
  { to: '/explore/trending', label: 'Trending', Icon: TrendIcon },
  { to: '/explore/new', label: 'New games', Icon: SparkIcon },
  { to: '/explore?sort=popular', label: 'Most played', Icon: FireIcon },
  { to: '/explore/multiplayer', label: 'Multiplayer', Icon: UsersIcon },
  { to: '/explore/arcade', label: 'Arcade classics', Icon: LayersIcon },
  { to: '/explore?sort=az', label: 'All A – Z', Icon: StarIcon },
];

/**
 * NavLink ignores the query string, so every `?category=` link would light up at
 * once on /explore. Match the path exactly and every query pair the link sets.
 */
function useIsActive() {
  const { pathname, search } = useLocation();
  return (to) => {
    const [path, qs = ''] = to.split('?');
    if (pathname !== path) return false;
    const have = new URLSearchParams(search);
    for (const [k, v] of new URLSearchParams(qs)) if (have.get(k) !== v) return false;
    // A plain link shouldn't stay highlighted once the page is filtered.
    if (!qs && (have.get('category') || have.get('sort'))) return false;
    return true;
  };
}

export default function Sidebar({ open, onNavigate }) {
  const navigate = useNavigate();
  const isActive = useIsActive();
  const counts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c, games.filter((g) => g.category === c).length])),
    [],
  );

  const cls = (to) => `side-link${isActive(to) ? ' active' : ''}`;
  const playRandom = () => {
    onNavigate?.();
    navigate(`/game/${randomGame().id}`);
  };

  return (
    <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Browse games" id="sidebar">
      <div className="side-inner">
      <nav className="side-group">
        {BROWSE.map(({ to, label, Icon }) => (
          <Link key={to} to={to} className={cls(to)} onClick={onNavigate} aria-current={isActive(to) ? 'page' : undefined}>
            <Icon /><span>{label}</span>
          </Link>
        ))}
        <button type="button" className="side-link" onClick={playRandom}>
          <DiceIcon /><span>Random game</span>
        </button>
      </nav>

      <nav className="side-group">
        <p className="side-label">Top picks</p>
        {PICKS.map(({ to, label, Icon }) => (
          <Link key={to} to={to} className={cls(to)} onClick={onNavigate} aria-current={isActive(to) ? 'page' : undefined}>
            <Icon /><span>{label}</span>
          </Link>
        ))}
      </nav>

      <nav className="side-group">
        <p className="side-label">Categories</p>
        {CATEGORIES.map((c) => {
          const to = `/explore?category=${c}`;
          return (
            <Link key={c} to={to} className={cls(to)} onClick={onNavigate} aria-current={isActive(to) ? 'page' : undefined}>
              <CategoryIcon category={c} /><span>{c}</span><small>{counts[c]}</small>
            </Link>
          );
        })}
      </nav>

      <nav className="side-group">
        <Link to="/settings" className={cls('/settings')} onClick={onNavigate} aria-current={isActive('/settings') ? 'page' : undefined}>
          <SettingsIcon /><span>Settings</span>
        </Link>
        <Link to="/library" className="side-link" onClick={onNavigate}>
          <ClockPlusIcon /><span>Recently played</span>
        </Link>
        <p className="side-note">{games.length.toLocaleString()} games. No downloads, no sign-up.</p>
      </nav>
      </div>
    </aside>
  );
}
