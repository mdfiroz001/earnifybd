# EARNIFY BD — Telegram Bot Messaging

This update adds a server-side Telegram messaging module to the existing frontend demo.

## Included
- Admin-only direct message to one Telegram chat ID.
- Admin-only broadcast to all users registered through `/start` or verified Mini App initData.
- Telegram webhook handles `/start` and `/stop` and stores chat IDs.
- Queue-based delivery with retry/backoff and blocked-user handling.
- Server-side Telegram Mini App `initData` HMAC verification; admin ID is checked on the server.
- Notification queue schema and a shared event helper for all reward/business workflows.
- Bot token and service-role key are never exposed to the browser.

## Important existing-project limitation
The supplied EARNIFY BD project is currently a localStorage demo. It has no production user database or server-side task/mining/game/deposit/withdrawal handlers. Therefore browser-only actions cannot safely generate trusted real Telegram notifications. The messaging infrastructure is ready, but every production business Edge Function must call `enqueueEarnifyEvent()` (or the SQL RPC `enqueue_telegram_event`) **after** its database transaction succeeds. Do not trust client-supplied claims such as “reward earned”.

## Setup
1. Create a Supabase project.
2. Run `supabase/migrations/202611270001_telegram_messaging.sql` in the Supabase SQL Editor.
3. Set Edge Function secrets:

```bash
supabase secrets set TELEGRAM_BOT_TOKEN="YOUR_BOT_TOKEN" \
  TELEGRAM_ADMIN_ID="YOUR_NUMERIC_TELEGRAM_ID" \
  TELEGRAM_WEBHOOK_SECRET="LONG_RANDOM_WEBHOOK_SECRET" \
  TELEGRAM_DISPATCH_SECRET="A_DIFFERENT_LONG_RANDOM_SECRET"
```

4. Deploy functions:

```bash
supabase functions deploy telegram-notifications
supabase functions deploy telegram-webhook
supabase functions deploy telegram-dispatch
```

5. Configure Vercel environment variables from `.env.example`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

6. Set Telegram webhook (replace values):

```bash
curl -X POST "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook" \
  -d "url=https://YOUR_PROJECT_REF.supabase.co/functions/v1/telegram-webhook" \
  -d "secret_token=YOUR_WEBHOOK_SECRET"
```

7. Add a scheduled job (Supabase Cron or external scheduler) to POST every minute to:
   `https://YOUR_PROJECT_REF.supabase.co/functions/v1/telegram-dispatch`
   with header `x-dispatch-secret: YOUR_TELEGRAM_DISPATCH_SECRET`.
   The dispatcher processes up to 25 messages per run; call again for larger broadcasts.
8. Ask users to open the bot and press `/start`. Telegram does not allow bots to initiate a private chat with users who have never started the bot.
9. Open the Mini App inside Telegram as the configured Admin. Open Admin → Telegram Bot Messaging. Admin actions are independently verified against Telegram `initData` and `TELEGRAM_ADMIN_ID`; the demo PIN alone cannot authorize sending.

## Event notification integration
Use `supabase/functions/_shared/telegram-events.ts` from trusted Edge Functions after the underlying action commits:

```ts
await enqueueEarnifyEvent(telegramUserId, 'mining_claimed', {
  coins: rewardAmount,
  sessionId,
});
```

Supported events:
- `account_created`
- `mining_started`, `mining_claimed`
- `task_completed`
- `quiz_completed`, `game_played`, `ad_rewarded`
- `daily_bonus_claimed`
- `referral_joined`, `referral_rewarded`
- `deposit_submitted`, `deposit_approved`, `deposit_rejected`
- `withdrawal_submitted`, `withdrawal_approved`, `withdrawal_rejected`
- `premium_activated`
- `admin_balance_adjustment`

Call only after successful server-side validation and database commit. For failures, send no success notification. For a business operation that has no Edge Function/RPC yet in this starter, its notification is not live until that operation is implemented server-side.

## Admin UI
The Admin Panel includes:
- Send to User: numeric Telegram ID + message.
- Send to All Users: broadcast to registered bot users.
- Result output showing queue status.

Broadcasts are queued, not sent instantly. Telegram rate limits are respected by the dispatcher pacing and retry handling. Failed or blocked chats are logged in `telegram_notification_queue`; `/stop` disables future broadcasts until `/start`.

## Security notes
- Never put `TELEGRAM_BOT_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, webhook secret, or dispatch secret in Vercel frontend variables or source code.
- The local Demo PIN is not production authentication. Sending is authorized only by server-verified Telegram `initData` and the configured Admin Telegram ID.
- A user must start the bot before private bot messages can be delivered.
- Telegram messages are best-effort; users can block the bot and delivery can fail.
