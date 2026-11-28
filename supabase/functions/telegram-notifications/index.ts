import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function hmac(keyBytes: Uint8Array, message: string) {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}
function hex(bytes: Uint8Array) { return [...bytes].map(b => b.toString(16).padStart(2, '0')).join(''); }
async function verifyInitData(initData: string, botToken: string) {
  const params = new URLSearchParams(initData); const hash = params.get('hash');
  if (!hash) throw new Error('Telegram initData hash missing');
  params.delete('hash');
  const check = [...params.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => `${k}=${v}`).join('\n');
  const secret = await hmac(new TextEncoder().encode(botToken), 'WebAppData');
  const expected = hex(await hmac(secret, check));
  if (expected.length !== hash.length || !crypto.subtle) throw new Error('Invalid Telegram signature');
  let diff = 0; for (let i=0;i<expected.length;i++) diff |= expected.charCodeAt(i) ^ hash.toLowerCase().charCodeAt(i);
  if (diff !== 0) throw new Error('Telegram signature verification failed');
  const authDate = Number(params.get('auth_date') || 0);
  if (!authDate || Math.abs(Date.now()/1000 - authDate) > 86400) throw new Error('Telegram session expired; reopen the Mini App');
  const userRaw = params.get('user'); if (!userRaw) throw new Error('Telegram user missing');
  return JSON.parse(userRaw);
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const body = await req.json();
    const botToken = Deno.env.get('TELEGRAM_BOT_TOKEN') || '';
    const adminId = Deno.env.get('TELEGRAM_ADMIN_ID') || '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!botToken || !adminId || !supabaseUrl || !serviceKey) return json({ error: 'Server secrets are not configured' }, 503);
    const user = await verifyInitData(String(body.initData || ''), botToken);
    const db = createClient(supabaseUrl, serviceKey);
    const chatId = Number(user.id);
    if (!Number.isSafeInteger(chatId) || chatId <= 0) return json({ error: 'Invalid Telegram user' }, 401);
    const action = String(body.action || '');
    if (action === 'register') {
      const { error } = await db.from('telegram_bot_users').upsert({ telegram_user_id: chatId, chat_id: chatId, username: user.username || null, first_name: user.first_name || null, is_blocked: false, last_seen_at: new Date().toISOString() }, { onConflict: 'telegram_user_id' });
      if (error) throw error;
      return json({ ok: true, message: 'Telegram account registered' });
    }
    if (String(chatId) !== adminId) return json({ error: 'Admin permission denied' }, 403);
    if (action === 'send') {
      const target = String(body.chatId || '').trim(); const message = String(body.message || '').trim();
      if (!/^\d{5,20}$/.test(target) || !message || message.length > 4096) return json({ error: 'Valid User Telegram ID and message (max 4096 chars) are required' }, 400);
      const { error } = await db.from('telegram_notification_queue').insert({ telegram_user_id: Number(target), chat_id: Number(target), event_key: 'admin_direct_message', message });
      if (error) throw error;
      return json({ ok: true, message: 'ব্যক্তিগত Message Queue-তে যোগ হয়েছে। Dispatcher পাঠাবে।' });
    }
    if (action === 'broadcast') {
      const message = String(body.message || '').trim();
      if (!message || message.length > 4096) return json({ error: 'Message is required (max 4096 chars)' }, 400);
      const { data: queued, error } = await db.rpc('enqueue_telegram_broadcast', { p_admin_telegram_id: chatId, p_message: message });
      if (error) throw error;
      const count = Number(queued || 0);
      return json({ ok: true, queued: count, message: `${count} জন User-এর জন্য Broadcast Queue তৈরি হয়েছে।` });
    }
    return json({ error: 'Unsupported action' }, 400);
  } catch (e) { console.error(e); return json({ error: e instanceof Error ? e.message : 'Unexpected server error' }, 400); }
});
