# EARNIFY BD — Telegram Rewards App + Manual Payment Backend

This source package contains the Bengali-first Telegram Mini App, secure Telegram identity verification, real Supabase-backed account state, and manual bKash/Nagad payment workflows.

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

## Manual payment rules
- bKash receiving number: `01321690069`
- Nagad receiving number: `01618632605`
- Minimum deposit: ৳200
- Minimum withdrawal: ৳100
- Conversion: 1,000 Coin = ৳1
- Withdrawal charge: 10%
- Deposits remain pending until an Admin verifies the sender number and transaction ID.
- Withdrawals reserve Coin immediately and return it automatically if rejected.

## Production activation
Run `supabase/migrations/202611290001_real_manual_payments.sql`, deploy the new `earnify-api` Edge Function, and configure the existing server-only secrets `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_ID=8300906841`, and `SUPABASE_SERVICE_ROLE_KEY`. Do not place the service-role key or Bot Token in Vite variables or GitHub. The frontend calls the API only from Telegram Mini App `initData`; opening the site outside Telegram cannot create a real balance or payment request.

The manual payment workflow is backend-backed. Mining, tasks, games, quiz, bonus, referral and premium must also be migrated to trusted RPCs before being advertised as real financial rewards; browser-only reward actions are not trusted and should not be used for production payouts.

No Telegram message can be delivered until the Bot, Supabase secrets, webhook, database migration and dispatcher are configured. The demo PIN is not production authentication; the message API separately validates Telegram initData and the configured Admin Telegram ID.
