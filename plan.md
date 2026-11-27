# EARNIFY BD — implementation plan

## Scope
Build a polished, mobile-first Telegram Mini App front-end foundation inspired by the supplied EARNIFY BD reference: premium white glassmorphism, blue/purple reward gradients, soft shadows, rounded cards, Bengali-first copy, and a sticky mobile navigation. The first deliverable is an interactive dashboard experience; it does not claim that Telegram authentication, Supabase persistence, or real reward settlement are already configured.

## Implementation approach
- Use Vite + vanilla JavaScript for a small, maintainable web surface with no framework overhead.
- Keep the interface in one responsive shell with route-like view state for Home, Tasks, Mining, Games, Wallet, Leaderboard, and Profile.
- Keep reward/mining state in a single client state object for the front-end prototype, with clearly named service boundaries in `app.js` so server-backed calls can replace them later.
- Use inline SVG icon primitives rather than an icon font or emoji-heavy UI.
- Keep `/manus-routes.json` synchronized with the view routes for Webdev tooling.
- Use CSS keyframes for the mining fan, subtle shimmer, and card entrance motion.

## Design
### Design movement
- Soft fintech dashboard / premium white glassmorphism (0.06).
- Neon reward arcade with restrained motion (0.03).
- Editorial Bengali utility panel with warm gold accents (0.02).

Chosen movement: **Soft fintech dashboard / premium white glassmorphism**.

### Core principles
1. White space and translucent surfaces create trust; saturated accents are reserved for actions and reward moments.
2. Information is grouped into glanceable cards with a clear primary action per card.
3. Bengali copy is primary, with compact English labels where they improve recognition.
4. Motion signals state (active mining, progress, success) instead of decorating every surface.

### Color philosophy
A cool white canvas makes the product feel safe and lightweight. Cobalt and indigo communicate progress and reliability, while violet is used as a premium reward signal. Gold appears only in ranking and coin moments so it stays special.

### Layout paradigm
A narrow, app-like content rail with a persistent top utility row, a high-contrast wallet hero, a large mining control panel, and horizontally scrollable shortcut clusters. On wide screens the rail expands into a two-column dashboard without losing the mobile composition.

### Signature elements
- A deep-blue wallet ribbon with a glowing coin mark and a luminous balance.
- The cyan-to-violet mining ring with rotating fan blades.
- Frosted white cards with a thin blue edge-light and low-elevation shadows.

### Interaction philosophy
Every prominent card is tappable and gives immediate visual feedback. Mining toggles between “Start Mining” and “Pause Mining”; shortcut cards expose concise toast feedback; bottom navigation swaps the content view without a full page reload.

### Animation
Use short 180–260ms ease-out transitions for taps and view changes. Keep the mining fan continuously rotating only while active; use a slow shimmer on the primary wallet ribbon and a gentle pulse on live indicators. Respect `prefers-reduced-motion`.

### Typography system
Use `Inter` for compact interface labels and `Noto Sans Bengali` for Bengali copy, loaded from Google Fonts with a system fallback. Display numbers are bold and tightly tracked; eyebrow labels are 11–12px uppercase/letter-spaced; primary Bengali headings are 24–30px.

### Brand essence
Earnify BD is a friendly, gamified reward companion for Bengali Telegram users who want progress to feel visible and motivating. Personality: **bright, trustworthy, energetic**.

### Brand voice
Short, encouraging, and specific. Example lines: “আজকের ছোট জয়গুলো জমুক” and “Mining চালু আছে — আপনার ব্যালেন্স বাড়ছে।”

### Wordmark & logo
A circular midnight-blue medallion with a gold coin “E” and a small crown notch, paired with a two-line EARNIFY BD wordmark.

### Signature brand color
`#216BFF` — Earnify Electric Blue.

## Project structure
- `index.html`: app shell and semantic content mount.
- `styles.css`: responsive design system, components, states, and animations.
- `app.js`: view rendering, client interactions, icon primitives, and prototype state.
- `public/manus-routes.json`: declared view routes.
- `app.config.ts`: project metadata and logo URL placeholder/asset metadata.
- `TODO.md`: deliverable outcomes and known backend follow-ups.
