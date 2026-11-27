# EARNIFY BD

EARNIFY BD is a responsive, Bengali-first virtual rewards dashboard inspired by the supplied mobile reference design. It uses a premium white glassmorphism visual system with blue/purple reward gradients, wallet balance cards, virtual mining, quick actions, leaderboard, tasks, games, wallet and profile views.

## Current scope

This repository contains the polished interactive front-end foundation. It includes responsive UI, route-like view switching, a live virtual mining countdown, persistent mobile navigation, toast feedback, Vite build tooling, a production Dockerfile, route manifest, and branded logo asset.

Telegram authentication, Supabase persistence, RLS policies, server-side reward settlement, admin controls, ad-provider verification, payment workflows, and Telegram notifications still require backend configuration and implementation. The UI does not claim real cryptocurrency mining or blockchain settlement.

## Run locally

```bash
npm install
npm run dev
```

The development server runs on port 3000.

## Production container

```bash
docker build -t earnifybd .
docker run --rm -p 3000:3000 -e PORT=3000 earnifybd
```

## Project files

- `index.html` — application shell.
- `app.js` — interactive view rendering and mining state.
- `styles.css` — responsive visual system and component styles.
- `public/manus-routes.json` — declared route manifest.
- `public/logo.svg` — EARNIFY BD brand mark.
- `Dockerfile` — production container contract.
- `plan.md` and `TODO.md` — design decisions and follow-up outcomes.
