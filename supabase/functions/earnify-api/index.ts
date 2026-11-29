import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), {status, headers:{...cors,'Content-Type':'application/json'}});
async function hmac(key: Uint8Array, message: string) { const k=await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(message))); }
const hex=(b:Uint8Array)=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
async function verifyInitData(raw:string, token:string){
  const p=new URLSearchParams(raw), hash=p.get('hash'); if(!hash) throw new Error('Telegram signature missing'); p.delete('hash');
  const check=[...p.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${k}=${v}`).join('\n');
  const secret=await hmac(new TextEncoder().encode(token),'WebAppData'), expected=hex(await hmac(secret,check));
  if(expected.length!==hash.length || expected.toLowerCase()!==hash.toLowerCase()) throw new Error('Invalid Telegram signature');
  const authDate=Number(p.get('auth_date')||0); if(!authDate || Math.abs(Date.now()/1000-authDate)>86400) throw new Error('Telegram session expired');
  const user=JSON.parse(p.get('user')||'{}'); if(!Number.isSafeInteger(Number(user.id))) throw new Error('Telegram user missing'); return user;
}
const number=(v:number|string)=>{const n=Number(v); if(!Number.isFinite(n)) throw new Error('Invalid number'); return n;};
Deno.serve(async req=>{
 if(req.method==='OPTIONS') return new Response('ok',{headers:cors});
 try{
  const body=await req.json(), token=Deno.env.get('TELEGRAM_BOT_TOKEN')||'', adminId=Deno.env.get('TELEGRAM_ADMIN_ID')||'';
  const db=createClient(Deno.env.get('SUPABASE_URL')||'',Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'');
  if(!token || !adminId) return json({error:'Telegram server secrets are not configured'},503);
  const user=await verifyInitData(String(body.initData||''),token), uid=Number(user.id);
  const referralCode=`tg_${uid}`;
  await db.from('earnify_users').upsert({telegram_user_id:uid,username:user.username||null,first_name:user.first_name||null,referral_code:referralCode,updated_at:new Date().toISOString()},{onConflict:'telegram_user_id'});
  const action=String(body.action||'');
  if(action==='state'){
   const [{data:profile,error:pErr},{data:settings,error:sErr},{data:tx,error:tErr}]=await Promise.all([db.from('earnify_users').select('*').eq('telegram_user_id',uid).single(),db.from('earnify_settings').select('key,value'),db.from('earnify_transactions').select('id,kind,status,coins,fiat_amount,payment_method,transaction_code,note,created_at').eq('telegram_user_id',uid).order('created_at',{ascending:false}).limit(30)]);
   if(pErr||sErr||tErr) throw pErr||sErr||tErr; return json({ok:true,profile,settings:Object.fromEntries((settings||[]).map(x=>[x.key,x.value])),transactions:tx});
  }
  if(action==='deposit'){
   const payment=body.paymentMethod==='bkash'||body.paymentMethod==='nagad'?body.paymentMethod:''; const amount=number(body.amount), code=String(body.transactionCode||'').trim(), sender=String(body.senderNumber||'').trim();
   if(!payment || amount<200 || !/^01\d{9}$/.test(sender) || !/^[A-Za-z0-9_-]{5,80}$/.test(code)) return json({error:'Valid payment method, amount, sender number and transaction ID are required'},400);
   const {data:settings}=await db.from('earnify_settings').select('value').eq('key','payment').single(); const cfg=settings?.value||{coinsPerTaka:1000};
   const {data,error}=await db.from('earnify_transactions').insert({telegram_user_id:uid,kind:'deposit',status:'pending',coins:amount*Number(cfg.coinsPerTaka||1000),fiat_amount:amount,payment_method:payment,sender_number:sender,receiver_number:cfg[payment],transaction_code:code}).select('id').single();
   if(error){if(error.code==='23505') return json({error:'এই Transaction ID আগে জমা দেওয়া হয়েছে'},409); throw error;} return json({ok:true,id:data.id,message:'Deposit request Admin verification-এর জন্য জমা হয়েছে'});
  }
  if(action==='withdraw'){
   const payment=body.paymentMethod==='bkash'||body.paymentMethod==='nagad'?body.paymentMethod:''; const amount=number(body.amount), receiver=String(body.receiverNumber||'').trim();
   if(!payment || amount<100 || !/^01\d{9}$/.test(receiver)) return json({error:'Valid withdrawal method, minimum amount ৳100 and receiver number are required'},400);
   const {data:settings}=await db.from('earnify_settings').select('value').eq('key','payment').single(); const cfg=settings?.value||{coinsPerTaka:1000,withdrawalChargePercent:10};
   const grossCoins=amount*Number(cfg.coinsPerTaka||1000), charge=grossCoins*Number(cfg.withdrawalChargePercent||10)/100;
   const {data:id,error}=await db.rpc('create_withdrawal_request',{p_user_id:uid,p_coins:grossCoins,p_fiat_amount:amount,p_method:payment,p_receiver:receiver,p_note:`১০% withdrawal charge: ${charge} Coin`});
   if(error) throw error; return json({ok:true,id,message:'Withdrawal request pending Admin verification'});
  }
  if(action==='admin_requests' || action==='admin_review'){
   if(String(uid)!==adminId) return json({error:'Admin permission denied'},403);
   if(action==='admin_requests'){const {data,error}=await db.from('earnify_transactions').select('*,earnify_users(first_name,username,telegram_user_id)').in('status',['pending']).order('created_at',{ascending:false});if(error)throw error;return json({ok:true,requests:data});}
   const id=String(body.transactionId||''), approve=Boolean(body.approve); const {data,error}=await db.rpc('review_manual_payment',{p_transaction_id:id,p_admin_id:uid,p_approve:approve,p_note:String(body.note||'')}); if(error)throw error; return json({ok:true,result:data,message:approve?'Payment approved':'Payment rejected'});
  }
  return json({error:'Unsupported action'},400);
 }catch(e){console.error(e);return json({error:e instanceof Error?e.message:'Unexpected server error'},400);}
});
