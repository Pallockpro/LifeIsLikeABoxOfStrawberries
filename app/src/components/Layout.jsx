import { useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { BerryMark } from './Logo';
import { CATEGORIES } from '../data/games';

const DESKTOP = '(min-width: 1100px)';
const isDesktop = () => typeof window !== 'undefined' && window.matchMedia(DESKTOP).matches;

export default function Layout() {
  const loc = useLocation();
  // Pinned open on desktop, a drawer that starts closed on narrower screens.
  const [navOpen, setNavOpen] = useState(isDesktop);

  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

  // Keep the drawer/rail in step when the viewport crosses the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const onChange = (e) => setNavOpen(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // On mobile the sidebar covers the page, so lock the body and close on navigation.
  const mobileOpen = navOpen && !isDesktop();
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const closeOnMobile = useCallback(() => { if (!isDesktop()) setNavOpen(false); }, []);

  const videos = loc.pathname === '/videos';

  return (
    <div className="shell">
      <Navbar navOpen={navOpen} onToggleNav={() => setNavOpen((o) => !o)} />
      <div className="shell-body">
        <Sidebar open={navOpen} onNavigate={closeOnMobile} />
        {mobileOpen && <div className="scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />}
        <div className="content">
          <main className="page" key={loc.pathname}>
            <Outlet />
          </main>
          {!videos && (
            <footer className="footer">
              <div className="container footer-inner">
                <div className="footer-brand-col">
                  <div className="footer-brand"><BerryMark size={24} /> blueberryg</div>
                  <p className="footer-note">
                    Free browser games you can play straight away — nothing to install, no account needed.
                  </p>
                </div>
                <div className="footer-col">
                  <h4>Browse</h4>
                  <ul>
                    <li><Link to="/explore">All games</Link></li>
                    <li><Link to="/explore/trending">Trending</Link></li>
                    <li><Link to="/explore/new">New games</Link></li>
                    <li><Link to="/explore/multiplayer">Multiplayer</Link></li>
                    <li><Link to="/videos">Videos</Link></li>
                  </ul>
                </div>
                <div className="footer-col">
                  <h4>Categories</h4>
                  <ul>
                    {CATEGORIES.slice(0, 5).map((c) => (
                      <li key={c}><Link to={`/explore?category=${c}`}>{c}</Link></li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="container footer-bottom">
                <span>© {new Date().getFullYear()} blueberryg</span>
                <span>Games belong to their respective developers and publishers.</span>
                <Link to="/settings" style={{ marginLeft: 'auto' }}>Settings</Link>
              </div>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}
