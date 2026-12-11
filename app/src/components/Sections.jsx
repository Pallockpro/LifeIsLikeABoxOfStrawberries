import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCard from './GameCard';
import { ChevronLeft, ChevronRight } from './Icons';
import { BerryMark } from './Logo';

export function SectionHeader({ title, subtitle, to, linkLabel = 'View all' }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {to && <Link className="text-link" to={to}>{linkLabel} <ChevronRight width={14} height={14} /></Link>}
    </div>
  );
}

export function GameRow({ title, subtitle, to, games }) {
  const ref = useRef(null);
  const target = useRef(0); // tracks intended scroll destination, not animated position
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = useCallback((left, max) => {
    setCanLeft(left > 1);
    setCanRight(left < max - 1);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    target.current = 0;
    el.scrollLeft = 0;
    const max = el.scrollWidth - el.clientWidth;
    updateArrows(0, max);
    const onScroll = () => updateArrows(el.scrollLeft, el.scrollWidth - el.clientWidth);
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => {
      target.current = el.scrollLeft;
      updateArrows(el.scrollLeft, el.scrollWidth - el.clientWidth);
    });
    ro.observe(el);
    return () => { el.removeEventListener('scroll', onScroll); ro.disconnect(); };
  }, [games, updateArrows]);

  const scroll = (dir) => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    // Clamp target immediately — prevents racing past the boundary
    target.current = Math.max(0, Math.min(target.current + dir * el.clientWidth, max));
    el.scrollTo({ left: target.current, behavior: 'smooth' });
    updateArrows(target.current, max);
  };

  if (!games.length) return null;
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        <div className="row-actions">
          {to && <Link className="text-link" to={to}>View all <ChevronRight width={14} height={14} /></Link>}
          <button className="icon-btn sm" onClick={() => scroll(-1)} disabled={!canLeft} aria-label="Scroll left"><ChevronLeft /></button>
          <button className="icon-btn sm" onClick={() => scroll(1)} disabled={!canRight} aria-label="Scroll right"><ChevronRight /></button>
        </div>
      </div>
      <div className="row" ref={ref}>
        {games.map((g) => <GameCard key={g.id} game={g} variant="compact" />)}
      </div>
    </section>
  );
}

export function GameGrid({ games, variant = 'default' }) {
  return <div className={`grid grid-${variant}`}>{games.map((g) => <GameCard key={g.id} game={g} variant={variant} />)}</div>;
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      <BerryMark size={52} />
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="btn ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft width={16} height={16} /> Previous</button>
      <span className="muted">Page {page} of {pages}</span>
      <button className="btn ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next <ChevronRight width={16} height={16} /></button>
    </nav>
  );
}
