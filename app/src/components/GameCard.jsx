import { Link } from 'react-router-dom';
import GameThumb from './GameThumb';
import { HeartIcon, PlayIcon } from './Icons';
import { useFavorites } from '../lib/storage';

/** At most one badge per tile, strongest signal first. */
function badgeFor(game) {
  if (game.original) return ['original', 'Original'];
  if (game.hot) return ['hot', 'Hot'];
  if (game.fresh) return ['new', 'New'];
  return null;
}

export default function GameCard({ game, variant = 'default' }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(game.id);
  const badge = badgeFor(game);
  return (
    <div className={`card card-${variant}`}>
      <Link to={`/game/${game.id}`} className="card-link">
        <div className="card-media">
          <GameThumb game={game} />
          <span className="card-scrim" aria-hidden="true" />
          <span className="card-play" aria-hidden="true"><PlayIcon width={18} height={18} /></span>
          {badge && <span className={`badge ${badge[0]}`}>{badge[1]}</span>}
        </div>
        <div className="card-body">
          <h3 className="card-title">{game.title}</h3>
          {variant !== 'compact' && <p className="card-desc">{game.description}</p>}
          <span className="card-cat">{game.category}</span>
        </div>
      </Link>
      <button
        type="button"
        className={`card-fav${fav ? ' on' : ''}`}
        aria-pressed={fav}
        aria-label={fav ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
        title={fav ? 'Remove from favorites' : 'Add to favorites'}
        onClick={() => toggle(game.id)}
      >
        <HeartIcon width={16} height={16} fill={fav ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="card-media skeleton" />
      <div className="card-body"><div className="skeleton line" /><div className="skeleton line short" /></div>
    </div>
  );
}
