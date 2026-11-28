import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
Deno.serve(async(req)=>{
 const secret=Deno.env.get('TELEGRAM_DISPATCH_SECRET')||'';
 if(req.headers.get('x-dispatch-secret')!==secret||!secret)return reply({error:'Unauthorized'},401);
 const token=Deno.env.get('TELEGRAM_BOT_TOKEN')||'';
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 const {data:jobs,error}=await db.rpc('claim_telegram_notifications',{p_limit:25});
 if(error)return reply({error:error.message},500);
 let sent=0,failed=0;
 for(const job of jobs||[]){
  try{
   const r=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:job.chat_id,text:job.message,disable_web_page_preview:true})});
   const result=await r.json();
   if(!r.ok||!result.ok)throw new Error(result.description||`Telegram HTTP ${r.status}`);
   await db.from('telegram_notification_queue').update({status:'sent',sent_at:new Date().toISOString(),last_error:null}).eq('id',job.id);sent++;
  }catch(e){
   const blocked=String(e).toLowerCase().includes('blocked')||String(e).toLowerCase().includes('chat not found');
   await db.from('telegram_notification_queue').update({status:job.attempts>=5?'failed':'pending',next_attempt_at:new Date(Date.now()+Math.min(3600000,30000*2**job.attempts)).toISOString(),last_error:String(e).slice(0,500)}).eq('id',job.id);
   if(blocked&&job.telegram_user_id)await db.from('telegram_bot_users').update({is_blocked:true}).eq('telegram_user_id',job.telegram_user_id);
   failed++;
  }
  await new Promise(r=>setTimeout(r,40));
 }
 return reply({ok:true,processed:(jobs||[]).length,sent,failed});
});
