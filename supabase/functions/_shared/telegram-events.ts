// Import this helper from trusted Edge Functions after a business transaction commits.
// Never call it directly from an untrusted browser with client-supplied reward claims.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
export type EarnifyEvent = 'account_created'|'mining_started'|'mining_claimed'|'task_completed'|'quiz_completed'|'game_played'|'ad_rewarded'|'daily_bonus_claimed'|'referral_joined'|'referral_rewarded'|'deposit_submitted'|'deposit_approved'|'deposit_rejected'|'withdrawal_submitted'|'withdrawal_approved'|'withdrawal_rejected'|'premium_activated'|'admin_balance_adjustment';
const labels:Record<EarnifyEvent,string>={
 account_created:'আপনার EARNIFY BD অ্যাকাউন্ট তৈরি হয়েছে।',mining_started:'আপনার Virtual Mining Session শুরু হয়েছে।',mining_claimed:'আপনার Mining Reward Wallet-এ যোগ হয়েছে।',task_completed:'আপনার Task সফলভাবে সম্পন্ন হয়েছে।',quiz_completed:'আপনার Quiz সম্পন্ন হয়েছে।',game_played:'আপনার Game Session সম্পন্ন হয়েছে।',ad_rewarded:'আপনার Ad Reward Wallet-এ যোগ হয়েছে।',daily_bonus_claimed:'আপনার Daily Bonus Claim সফল হয়েছে।',referral_joined:'আপনার Referral Link দিয়ে নতুন User যুক্ত হয়েছে।',referral_rewarded:'আপনার Referral Reward যোগ হয়েছে।',deposit_submitted:'আপনার Deposit Request গ্রহণ করা হয়েছে।',deposit_approved:'আপনার Deposit Approved হয়েছে।',deposit_rejected:'আপনার Deposit Request Rejected হয়েছে।',withdrawal_submitted:'আপনার Withdrawal Request গ্রহণ করা হয়েছে।',withdrawal_approved:'আপনার Withdrawal Approved হয়েছে।',withdrawal_rejected:'আপনার Withdrawal Request Rejected হয়েছে।',premium_activated:'আপনার Premium Plan Active হয়েছে।',admin_balance_adjustment:'আপনার Wallet Balance Admin দ্বারা আপডেট করা হয়েছে।'
};
export async function enqueueEarnifyEvent(userId:number,event:EarnifyEvent,details:Record<string,unknown>={}){
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 const suffix=Object.entries(details).map(([k,v])=>`${k}: ${String(v)}`).join('\n');
 const message=[`🔔 EARNIFY BD`,labels[event],suffix].filter(Boolean).join('\n\n').slice(0,4000);
 const {error}=await db.rpc('enqueue_telegram_event',{p_telegram_user_id:userId,p_event_key:event,p_message:message,p_payload:details});
 if(error)throw error;
}
