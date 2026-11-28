# EARNIFY BD — Admin & Leaderboard UI Update

## What changed
- Added an Admin shortcut to the header.
- Added a responsive Admin Dashboard with demo metrics.
- Added local demo controls for mining rate, session duration, daily session limit, and weekly reset day.
- Added local wallet coin adjustment (add/deduct) with transaction history.
- Added announcement editor; saved announcement appears on Home.
- Added recent transaction list and Admin lock action.
- Rebuilt Leaderboard in the requested gold/yellow visual style: countdown panel, top-three podium, ranked list, current-user rank card, and Play & Earn action.
- Leaderboard sample rows are explicitly labelled as preview data; they are not real users or live rankings.

## Demo Admin Access
1. Open the app.
2. Tap **Admin** in the top header.
3. Enter demo PIN: `246810`.

This PIN is only for local UI preview. Do not use it for a public deployment.

## Important production limitation
This ZIP is a frontend/localStorage prototype. Admin settings, wallet adjustments, announcements, and leaderboard preview are stored only in the current browser. They do not affect other users and are not secure. A production admin panel requires Telegram `initData` verification, a server-verified single-admin Telegram ID, Supabase RLS policies, Edge Functions/RPCs, and database-backed leaderboard queries. No real deposits, withdrawals, Telegram broadcasts, or shared user management are implemented in this frontend-only ZIP.

## Build
Run `npm install` then `npm run build`. The JavaScript syntax check passed during this update. Dependency installation/build could not be fully completed in this environment due to timeout, so verify the build after installing dependencies locally.
