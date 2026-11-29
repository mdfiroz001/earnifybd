# EARNIFY BD remaining production work

- [x] Admin Panel Telegram direct-message and broadcast UI
- [x] Server-side Telegram Mini App initData verification for admin actions
- [x] Telegram `/start` and `/stop` webhook registration
- [x] Notification queue, retry handling and delivery dispatcher
- [x] Shared event notification helper and supported event catalog
- [ ] Configure real Supabase project and secrets
- [ ] Deploy Edge Functions and set Telegram webhook
- [ ] Configure scheduled notification dispatcher
- [ ] Implement production Telegram authentication and shared user database
- [x] Add real Supabase users, balances, manual bKash/Nagad deposits and withdrawals
- [x] Add duplicate payment-ID protection and Admin approve/reject audit flow
- [ ] Run the new payment migration and deploy `earnify-api` in the configured Supabase project
- [ ] Move mining, tasks, games, quiz, bonus, referral, deposit, withdrawal and premium workflows to trusted backend functions; call `enqueueEarnifyEvent()` after successful commits
- [ ] End-to-end test with real bot users and admin Telegram account

The app UI's mining/wallet/tasks/games remain local demo functionality until the unchecked backend work is completed.
