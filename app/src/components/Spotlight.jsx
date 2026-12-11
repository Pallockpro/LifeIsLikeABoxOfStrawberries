import { Link } from 'react-router-dom';
import GameThumb from './GameThumb';
import { PlayIcon } from './Icons';

/**
 * Featured banner: one hero game plus two runners-up. Professional portals lead
 * with a banner like this instead of a generic marketing block.
 */
export default function Spotlight({ games }) {
  const [hero, ...rest] = games;
  if (!hero) return null;
  return (
    <section className="spotlight" aria-label="Featured games">
      <Link to={`/game/${hero.id}`} className="spot-main">
        <div className="spot-art" aria-hidden="true"><GameThumb game={hero} /></div>
        <div className="spot-body">
          <span className="eyebrow">Featured game</span>
          <h2>{hero.title}</h2>
          <p>{hero.description}</p>
          <div className="spot-meta">
            <span>{hero.category}</span>
            {hero.tags.slice(0, 2).map((t) => <span key={t}>#{t}</span>)}
          </div>
          <span className="btn primary lg spot-cta"><PlayIcon width={18} height={18} /> Play now</span>
        </div>
      </Link>
      <div className="spot-side">
        {rest.slice(0, 2).map((g) => (
          <Link key={g.id} to={`/game/${g.id}`} className="spot-tile">
            <GameThumb game={g} />
            <span className="spot-tile-body">
              <strong>{g.title}</strong>
              <small>{g.category}</small>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
