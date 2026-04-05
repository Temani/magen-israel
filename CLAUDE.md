# CLAUDE.md — Magen Israel (מגן ישראל)

This file provides essential context for AI assistants working on this codebase.

---

## Project Overview

**Magen Israel** ("Shield of Israel") is a browser-based tower defense / defense management game built with React. Players deploy Israeli defense systems (Iron Dome, David's Sling, Arrow 3, Patriot) on an interactive map of Israel to intercept incoming missiles and protect 14 major cities.

- **Language:** Hebrew throughout (UI text, comments, city names, event messages)
- **Game mechanics:** Real-time missile simulation, budget/power resource management, morale tracking, difficulty scaling
- **Data persistence:** Entity ORM pattern (described below) — not a pure frontend app

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19.1.0 + TypeScript 5.8.3 |
| Build | Vite 7.0.0 |
| Styling | TailwindCSS 4.1.11 (CSS custom properties, oklch color space) |
| UI Components | shadcn/ui (new-york style) + Radix UI |
| Icons | Lucide React |
| State | React hooks (primary); Zustand 5.0.6 (installed, not yet used) |
| Maps | Leaflet 1.9.4 + react-leaflet 5.0.0 |
| Geospatial | @turf/turf 7.2.0 |
| Linting | ESLint 9 + typescript-eslint |
| Deployment | gh-pages (GitHub Pages) |

---

## Development Commands

```bash
npm run dev       # Start Vite dev server with HMR (localhost:5173)
npm run build     # TypeScript compile (tsc -b) + Vite production bundle → dist/
npm run lint      # ESLint across the entire project
npm run preview   # Serve the production build locally
```

There is **no test runner configured**. If adding tests, use vitest (recommended for Vite projects) + @testing-library/react.

---

## Project Structure

```
magen-israel/
├── src/
│   ├── App.jsx                  # Root component + all game state + game loop
│   ├── main.tsx                 # ReactDOM entry point
│   ├── main.js                  # (duplicate — prefer main.tsx)
│   ├── layout.js                # Layout helper
│   ├── mission.jsx              # Mission-related UI
│   ├── styles.css               # TailwindCSS directives + CSS custom properties (theme)
│   ├── index.css                # Base styles
│   ├── App.css                  # App-level styles
│   ├── vite-env.d.ts            # Vite environment type declarations
│   │
│   ├── components/
│   │   ├── game/                # Game-specific components
│   │   │   ├── RealIsraelMap.jsx        # Interactive SVG game board (cities, systems, missiles)
│   │   │   ├── DefenseSystemsPanel.jsx  # Purchase and manage defense systems
│   │   │   ├── TopBar.jsx               # Score, resources, pause/resume
│   │   │   ├── EventLogPanel.jsx        # Real-time scrolling event history
│   │   │   ├── DifficultySelector.jsx   # 4-level difficulty selection screen
│   │   │   └── IsraelMap.jsx            # Leaflet-based alternative map (less used)
│   │   └── ui/                  # shadcn/ui components (button, card, badge, alert, progress, scroll-area)
│   │
│   ├── Entities/                # JSON Schema definitions for data models
│   │   ├── GameState.json       # Main game state schema
│   │   ├── EventLog.json        # Event log schema
│   │   └── DifficultyLevel.json # Difficulty settings schema
│   │
│   ├── lib/
│   │   ├── utils.ts             # cn() utility (clsx + tailwind-merge)
│   │   └── utils.js             # (duplicate — prefer utils.ts)
│   │
│   └── assets/
│       ├── missile.png
│       └── react.svg
│
├── public/
│   └── vite.svg
│
├── vite.config.ts               # Vite config — defines @ alias for ./src
├── tsconfig.json                # Base TS config
├── tsconfig.app.json            # App TS config (strict, noUnusedLocals, ES2022)
├── tsconfig.node.json           # Build/node TS config
├── components.json              # shadcn/ui config (new-york style, lucide icons)
├── eslint.config.js             # ESLint flat config
├── index.html                   # HTML entry point
└── package.json
```

---

## Architecture

### Component Hierarchy

```
App.jsx (GameDashboard)          ← all game state lives here
├── DifficultySelector           ← shown before game starts
├── TopBar                       ← score, budget, morale, active threats
├── RealIsraelMap                ← SVG canvas: cities, defense systems, missiles
├── DefenseSystemsPanel          ← purchase systems; budget/power progress bars
└── EventLogPanel                ← auto-scrolling color-coded event history
```

### Game Loop

The game loop runs via `setInterval` in `App.jsx`. The interval is dynamically calculated from difficulty:

```js
const updateInterval = Math.max(500, 2000 - (selectedDifficulty.stats.missile_speed * 100));
setInterval(() => updateGameLogic(), updateInterval);
```

`updateGameLogic()` per tick:
1. Optionally spawns new missiles based on `missile_frequency`
2. Moves existing missiles toward their target city
3. Checks interception (each active defense system has a 70% base chance; varies by missile type)
4. Applies city damage and morale loss on direct hits
5. Auto-heals cities (+0.1 protection/tick)
6. Logs events via `EventLog.create()`
7. Persists state via `GameState.update()`

### Entity ORM Pattern (Backend Abstraction)

All persistence goes through static methods on the entity classes imported from `@/Entities/`:

```js
// Reading
const states = await GameState.list('-created_date', 1);
const events = await EventLog.filter({ game_id: id }, '-created_date', 20);

// Writing
const newGame  = await GameState.create(initialState);
await GameState.update(gameState.id, updatedState);
await EventLog.create({ game_id, event_type, message, severity, location });
```

These methods suggest a BaaS backend (e.g., Appwrite, Firebase, or a Wasp ORM). The schemas in `src/Entities/*.json` define the shape of each entity.

---

## Data Models

### GameState

| Field | Type | Notes |
|-------|------|-------|
| `player_name` | string | Defaults to `"מפקד ההגנה"` |
| `level` | number | Increases over time |
| `score` | number | Accumulates from interceptions |
| `budget` | number | Currency for purchasing systems |
| `power_consumption` | number | 0–100%, capped by difficulty's `power_limit` |
| `morale` | number | 0–100%, decreases on hits |
| `defense_systems` | array | `{ id, type, name, x, y, range, active, ammo }` |
| `cities` | array | `{ name, x, y, population, protection, damaged }` |
| `missiles` | array | `{ id, x, y, target_x, target_y, speed, intercepted, type }` |
| `game_time` | number | Seconds elapsed |
| `is_paused` | boolean | |
| `weather` | enum | `sunny \| cloudy \| rainy \| stormy` |
| `difficulty_id` | string | References a DifficultyLevel |
| `difficulty_stats` | object | Snapshot of difficulty at game start |

### EventLog

| Field | Type | Notes |
|-------|------|-------|
| `game_id` | string | FK to GameState |
| `event_type` | enum | `missile_launch \| interception \| hit \| system_purchase \| mission_complete \| alert` |
| `message` | string | Hebrew text |
| `severity` | enum | `info \| warning \| critical \| success` |
| `location` | string | Optional city/region name |

### DifficultyLevel

| Field | Type | Notes |
|-------|------|-------|
| `name` | string | Hebrew (e.g., `"טירון"` = Rookie) |
| `level` | number | 1–4 |
| `missile_frequency` | number | 0.15–0.6 (probability per tick) |
| `missile_speed` | number | 1–3 (affects interval timing) |
| `starting_budget` | number | Initial budget |
| `power_limit` | number | 90–120% max power |
| `threat_types` | array | E.g., `["short_range", "ballistic"]` |
| `description` | string | Hebrew description |

---

## Coding Conventions

### Imports

Use the `@` alias for all src imports — configured in both `vite.config.ts` and `tsconfig.json`:

```tsx
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GameState } from "@/Entities/GameState";
```

### Components

- Functional components with default export
- Props destructured in function signature
- React hooks (useState, useEffect, useCallback, useRef) — no class components
- Hebrew-language UI text directly in JSX

```jsx
export default function DefenseSystemsPanel({ gameState, onPurchase }) {
  // ...
}
```

### Styling

- **Tailwind CSS utility classes only** — no inline styles, no CSS modules
- Use `cn()` from `@/lib/utils` for conditional class merging:
  ```jsx
  import { cn } from "@/lib/utils";
  className={cn("base-class", condition && "conditional-class")}
  ```
- Dark theme by default: `bg-slate-900`, `bg-slate-800` backgrounds
- Status color coding: green → healthy, yellow → warning, red → critical, blue → primary
- RTL support: apply `hebrew-font` CSS class on Hebrew text containers

### State Updates

Always use immutable spread pattern:

```js
const updated = { ...gameState, is_paused: true };
await GameState.update(gameState.id, updated);
setGameState(updated);
```

### Error Handling

Wrap async operations in try/catch; log errors in English to console, display messages in Hebrew to users:

```js
try {
  await GameState.create(data);
} catch (error) {
  console.error('Failed to create game state:', error);
  setError('שגיאה ביצירת המשחק');
}
```

### Hebrew Locale

Use `'he-IL'` locale for all date/time formatting:

```js
new Date().toLocaleTimeString('he-IL')
```

---

## Known Issues & Gotchas

1. **Duplicate files:** Several files have both `.tsx`/`.ts` and `.js` versions (`main.tsx` + `main.js`, `utils.ts` + `utils.js`, and all shadcn/ui components). Prefer the `.tsx`/`.ts` versions. The `.js` duplicates should eventually be removed.

2. **Zustand unused:** Zustand is installed but the codebase uses React's `useState` for all state. Don't assume global Zustand stores exist.

3. **No authentication:** The game has no login system — `player_name` is hardcoded to `"מפקד ההגנה"`.

4. **No tests:** There is no test runner configured. Don't expect `npm test` to work.

5. **Generic README:** `README.md` is the default Vite template — it does not describe this project.

6. **RTL layout:** The UI uses Hebrew text but does not have a Tailwind RTL plugin configured. Test RTL rendering manually.

7. **Backend dependency:** The Entity ORM methods (`GameState.create`, etc.) require a backend to be configured and running. Without it, all persistence calls will fail.

---

## Deployment

```bash
npm run build          # Produces dist/
# Deploy dist/ to GitHub Pages via gh-pages package
```

The `homepage` in `package.json` points to `https://github.com/Temani/WebProject`.

---

## Git Conventions

- **Main branch:** `main`
- **Feature branches:** `claude/<description>-<id>` (e.g., `claude/add-claude-documentation-aU2ws`)
- Commit messages should be descriptive; use conventional commit prefixes where appropriate (`feat:`, `fix:`, `docs:`, `refactor:`)
