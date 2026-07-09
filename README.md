# Cook Journey

**Every recipe you love, one journey.** Cook Journey is a personal cookbook web
app: import recipes from any link, scale them to your table, and cook them
step by step — building a library that's truly yours.

![Home](https://img.shields.io/badge/status-market_ready-3AC4A5) ![Stack](https://img.shields.io/badge/stack-Vite_·_React_·_TS_·_Tailwind-F5B04C)

---

## What it does

- **Import from any URL** — paste a recipe link (blog, Instagram, anywhere) and
  Cook Journey extracts a structured recipe. An optional AI-enhanced mode
  reconstructs recipes from pages without standard recipe markup.
- **A beautiful, browsable library** — search across titles, ingredients,
  cuisines and tags; filter by cuisine, difficulty and tag; sort by newest,
  time or difficulty; infinite scroll.
- **Cook-focused recipe view** — a scalable ingredient list (with fraction
  support), a step-by-step checklist with progress, a servings scaler, and a
  distraction-free full-screen **cooking mode** that keeps the screen awake.
- **Favorites** — heart any recipe; favorites persist per user, instantly.
- **Shopping list** — turn a recipe's ingredients into a checkable list.
- **Dashboard** — stats and charts on your library: totals, top categories,
  and recipes added over time.

## Architecture

Cook Journey is **local-first with a Supabase backend**. This is the key design
decision that makes it resilient:

- The app reads and writes recipes and favorites to `localStorage` so it is
  fully usable offline, for guests, and on first launch (seeded with a set of
  curated demo recipes).
- When the Supabase backend is configured and reachable, recipe queries and
  writes go through it; if it is unreachable or empty, the app transparently
  falls back to the local library. A single health probe per session avoids
  repeated slow requests to a dead backend.
- Recipe imports run through Supabase Edge Functions
  (`instagram-recipe-extractor`, `free-model-recipe-generator`) and are also
  persisted locally, so an import survives a reload even if the remote write
  fails.

### Data flow

```
UI components
   └─ hooks (useRecipeSearch, useFavorites, useRecipeExtraction, useDashboardStats)
        └─ services (recipeApiService, favoriteService, recipeExtractionService)
             ├─ Supabase (recipes table + edge functions)
             └─ recipeStore  ← local-first source of truth (localStorage + demo seed)
```

### Key modules

| Path | Responsibility |
| --- | --- |
| `src/types/recipe.ts` | The single canonical `Recipe` type (times in minutes). |
| `src/services/recipeStore.ts` | Local-first store: query, save, delete, filter, sort. |
| `src/services/recipeApiService.ts` | Supabase-first fetch with local fallback + health tracking. |
| `src/services/favoriteService.ts` | Per-user favorites in `localStorage`, with subscriptions. |
| `src/data/demoRecipes.ts` | Curated starter recipes used to seed the library. |
| `src/utils/recipeScaler.ts` | Ingredient scaling with fraction/mixed-number support. |
| `src/utils/recipeMappers.ts` | Normalizes varied raw payloads into `Recipe`. |

## Tech stack

- **Vite** + **React 18** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (Radix primitives)
- **TanStack Query** for server-state and infinite scroll
- **Supabase** (Postgres + Edge Functions) as the optional backend
- **Recharts** for the dashboard (lazily loaded)
- **Jest** + **Testing Library** for unit/component tests

## Getting started

```sh
npm install
npm run dev        # start the dev server
```

> The dev server defaults to host `::` (IPv6). On environments without IPv6,
> run `npx vite --host 127.0.0.1`.

### Scripts

```sh
npm run dev        # Vite dev server
npm run build      # production build (route + vendor code-splitting)
npm run preview    # preview the production build
npm run lint       # ESLint
npm test           # Jest test suite
```

### Configuration

Supabase credentials live in `src/integrations/supabase/client.ts`. Because the
app is local-first, it runs with the built-in demo library even without a
reachable backend — no environment setup is required to try it.

## Design

A warm **"midnight kitchen"** dark theme: saffron and ember-coral accents on a
deep charcoal canvas, an editorial Playfair Display for headings and Satoshi for
body text. Design tokens live as CSS variables in `src/index.css` and the
Tailwind theme in `tailwind.config.ts`. The UI respects
`prefers-reduced-motion`.
