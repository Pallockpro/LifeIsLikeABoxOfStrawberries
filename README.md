# blueberryg

A browser game platform built with React, Vite and React Router.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # builds and copies the site to the repo root for GitHub Pages
```

## Pages

| Route | What it shows |
| --- | --- |
| `/` | Home: search, featured banner, recommendations, popular, recently added, categories |
| `/explore` | The full library in sections, with category filters, sorting and a name filter |
| `/explore/:collection` | "View all" pages (trending, new, action-adventure, puzzle, racing-sports, arcade, multiplayer, casual) with pagination |
| `/search?q=…` | Search results (partial and punctuation-insensitive: `paperio` finds Paper.io) |
| `/game/:id` | Player with fullscreen, restart, favorite, report, a related-games rail and a "more like this" grid |
| `/videos` | Vertical shorts feed |
| `/library` | Favorites, recently played and history (stored in localStorage) |
| `/settings` | Light / dark / system theme, clear history and favorites |

## UI structure

- `components/Layout.jsx` — the app shell: top bar, sidebar, content column, footer.
  The sidebar is pinned open above 1100px and becomes an overlay drawer below it.
- `components/Sidebar.jsx` — browse nav, top picks and all categories with counts.
- `components/Navbar.jsx` — logo, search, theme toggle, recently-played popover.
- `styles.css` — design tokens at the top (`--brand`, `--surface`, radii, shadows)
  with a light-blue default theme and a navy dark theme. Change a token there and
  it applies across the whole site.

## Adding games

Source code is in `app/`. The files at the repo root (`index.html`, `assets/`, `games/`, `404.html`) are the built site that GitHub Pages serves, so run `npm run build` and commit after changing anything.

Every game lives in one place: `app/src/data/library.json` (catalog) and `app/src/data/originals.json` (games made for blueberryg).

```json
{
  "id": "my-game",
  "title": "My Game",
  "description": "One or two sentences.",
  "category": "Arcade",
  "tags": ["platformer"],
  "addedAt": "2026-11-21",
  "popularity": 500,
  "src": "/games/my-game.html"
}
```

Put the game file at `app/public/games/<id>.html`. On `npm run dev` / `npm run build`,
`scripts/sync-games.mjs` detects which files exist; only games whose file is present are listed.

`popularity` and `addedAt` also drive the tile badges: the 36 newest games show **New**,
anything at 600+ popularity shows **Hot**, and entries in `originals.json` show **Original**.

Categories: Action, Adventure, Arcade, Puzzle, Racing, Sports, Strategy, Multiplayer, Simulation, Casual.

Only add game files you have the rights to host.
