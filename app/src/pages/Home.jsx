import { Link, useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import SearchBox from '../components/SearchBox';
import Spotlight from '../components/Spotlight';
import CategoryIcon from '../components/CategoryIcon';
import { GameGrid, GameRow, SectionHeader } from '../components/Sections';
import { CATEGORIES, games, getGame, randomGame, sortGames } from '../data/games';
import { useHistory } from '../lib/storage';
import { DiceIcon } from '../components/Icons';
import { useDocumentTitle } from '../lib/useDocumentTitle';

function useRecommended(recent) {
  return useMemo(() => {
    const played = recent.map(getGame).filter(Boolean);
    const cats = played.map((g) => g.category);
    const pool = sortGames(games).filter((g) => !recent.includes(g.id));
    if (!cats.length) {
      // No history yet: a spread of top games across different categories.
      const seen = new Set();
      return pool.filter((g) => !seen.has(g.category) && seen.add(g.category)).slice(0, 6);
    }
    const preferred = pool.filter((g) => cats.includes(g.category));
    return [...preferred, ...pool.filter((g) => !cats.includes(g.category))].slice(0, 6);
  }, [recent]);
}

export default function Home() {
  useDocumentTitle();
  const { recent } = useHistory();
  const recommended = useRecommended(recent);
  const popular = useMemo(() => sortGames(games, 'popular').slice(0, 14), []);
  const fresh = useMemo(() => sortGames(games, 'newest').slice(0, 14), []);
  const featured = useMemo(() => {
    // Rotate the banner daily so the home page isn't identical every visit.
    const top = sortGames(games, 'popular').slice(0, 12);
    const day = Math.floor(Date.now() / 86400000);
    return [0, 1, 2].map((i) => top[(day * 3 + i) % top.length]).filter(Boolean);
  }, []);
  const continuePlaying = recent.map(getGame).filter(Boolean).slice(0, 8);
  const navigate = useNavigate();
  const categoryCounts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c, games.filter((g) => g.category === c).length])),
    [],
  );

  return (
    <div className="container">
      <section className="home-top">
        <h1>Play free games on <b>blueberryg</b></h1>
        <p className="home-sub">
          {games.length.toLocaleString()} browser games, ready in one click. No downloads, no sign-up.
        </p>
        <div className="home-search">
          <SearchBox size="lg" placeholder="Search thousands of games..." suggest />
        </div>
        <div className="hero-quick">
          <span className="muted small">Popular:</span>
          {['Slope', 'Retro Bowl', 'Minecraft', '2048'].map((t) => (
            <Link key={t} className="chip sm" to={`/search?q=${encodeURIComponent(t)}`}>{t}</Link>
          ))}
          <button type="button" className="chip sm surprise" onClick={() => navigate(`/game/${randomGame().id}`)}>
            <DiceIcon width={14} height={14} /> Surprise me
          </button>
        </div>
      </section>

      <Spotlight games={featured} />

      {continuePlaying.length > 0 && <GameRow title="Jump back in" to="/library" games={continuePlaying} />}

      <section className="section">
        <SectionHeader
          title="Recommended for you"
          subtitle={recent.length ? 'Based on what you’ve played.' : 'A few good places to start.'}
          to="/explore"
          linkLabel="Explore all"
        />
        <GameGrid games={recommended} variant="featured" />
      </section>

      <GameRow title="Popular right now" to="/explore/trending" games={popular} />
      <GameRow title="Recently added" to="/explore/new" games={fresh} />

      <section className="section">
        <SectionHeader title="Browse categories" to="/explore" linkLabel="All games" />
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/explore?category=${c}`} className="cat-tile">
              <span className="cat-ico"><CategoryIcon category={c} size={19} /></span>
              <span>{c}</span>
              <small className="muted">{categoryCounts[c]}</small>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
