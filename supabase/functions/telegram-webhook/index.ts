import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const reply = (body: unknown, status=200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply({ ok: true });
  const expected = Deno.env.get('TELEGRAM_WEBHOOK_SECRET') || '';
  if (!expected || req.headers.get('x-telegram-bot-api-secret-token') !== expected) return reply({ error: 'Unauthorized' }, 401);
  try {
    const update = await req.json(); const msg = update.message;
    if (!msg?.chat?.id || !msg?.from?.id) return reply({ ok: true });
    const token = Deno.env.get('TELEGRAM_BOT_TOKEN') || '';
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const text = String(msg.text || ''); const id = Number(msg.from.id);
    if (text.startsWith('/start')) {
      await db.from('telegram_bot_users').upsert({ telegram_user_id:id, chat_id:Number(msg.chat.id), username:msg.from.username||null, first_name:msg.from.first_name||null, is_blocked:false, last_seen_at:new Date().toISOString() }, { onConflict:'telegram_user_id' });
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({ chat_id:msg.chat.id, text:'স্বাগতম! EARNIFY BD Bot চালু হয়েছে। Mini App-এ ফিরে যান এবং আপনার আপডেট পান।' }) });
    } else if (text.startsWith('/stop')) {
      await db.from('telegram_bot_users').update({ is_blocked:true }).eq('telegram_user_id',id);
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({ chat_id:msg.chat.id, text:'আপনার Notification বন্ধ করা হয়েছে। আবার চালু করতে /start লিখুন।' }) });
    }
    return reply({ ok:true });
  } catch (e) { console.error(e); return reply({ ok:false }, 500); }
});
