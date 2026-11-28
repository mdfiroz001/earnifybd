# EARNIFY BD — Frontend Demo + Telegram Messaging Backend

This source package extends the EARNIFY BD frontend demo with a secure, queue-based Telegram Bot messaging subsystem.

## Frontend
```bash
npm install
npm run dev
npm run build
```

## Telegram Messaging
See **[TELEGRAM-BOT-MESSAGING.md](./TELEGRAM-BOT-MESSAGING.md)** for full Supabase SQL, Edge Function deployment, Bot webhook, dispatcher schedule, environment setup and event integration.

Included:
- Admin Panel: direct Telegram message and broadcast controls.
- Server-side Telegram Mini App initData signature validation and single-admin authorization.
- `/start` and `/stop` Bot webhook.
- Registered bot-user directory and queued notifications.
- Retry/backoff dispatcher and delivery status tracking.
- Shared `enqueueEarnifyEvent()` helper for secure business event notifications.

## Required setup before sending
1. Create a Supabase project and run `supabase/migrations/202611270001_telegram_messaging.sql`.
2. Configure `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_ID`, `TELEGRAM_WEBHOOK_SECRET`, and `TELEGRAM_DISPATCH_SECRET` as Supabase Edge Function secrets.
3. Deploy all three Edge Functions.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel.
5. Configure the Telegram webhook and scheduled dispatcher as documented.
6. Ensure every recipient has opened the bot and pressed `/start`.

## Honest project status
The existing EARNIFY BD UI still stores mining, tasks, games, wallet and profile demo data in browser localStorage. This package does **not** convert those demo features into a production database-backed earning app. A browser-only reward action cannot safely trigger a trusted success notification. To notify for all real activities, each production server-side action must call the provided `enqueueEarnifyEvent()` helper after its database transaction succeeds. Event names and message templates are included for mining, tasks, quiz, games, ads, daily bonus, referrals, deposits, withdrawals, premium and admin balance changes.

No Telegram message can be delivered until the Bot, Supabase secrets, webhook, database migration and dispatcher are configured. The demo PIN is not production authentication; the message API separately validates Telegram initData and the configured Admin Telegram ID.
