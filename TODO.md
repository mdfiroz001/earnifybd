# EARNIFY BD — delivery outcomes

## Premium responsive dashboard shell
- Recreate the supplied visual direction with a clean white/light-blue background, premium white glassmorphism cards, blue and purple gradients, rounded corners, soft shadows, professional SVG icons, and smooth responsive behavior.
- Render Bengali-first dashboard content with the EARNIFY BD brand, greeting, wallet balance, today's earnings, partner count, rank, mining status, quick actions, leaderboard preview, and sticky bottom navigation.

## Interactive front-end states
- Bottom navigation switches between Home, Tasks, Mining, Games, Wallet, Leaderboard, and Profile-like views without a full page reload.
- Mining view exposes Start Mining / Pause Mining behavior, countdown/progress, active status, and a visible animated fan only while mining is active.
- Task, game, reward, copy-referral, and notification actions provide visible feedback through toast notifications or state updates.

## Tooling and handoff readiness
- Serve a valid `GET /manus-routes.json` route manifest that reflects the app's top-level views.
- Keep the app runnable through the declared Vite development command on port 3000.
- Keep Telegram authentication, Supabase database, server-side reward calculation, RLS, admin controls, ads, payment methods, and notification delivery explicitly as future integration work rather than presenting them as complete.
