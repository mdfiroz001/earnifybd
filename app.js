import './styles.css';

const STORE = 'earnify_bd_demo_v2';
let RATE_PER_HOUR = 10;
let SESSION_HOURS = 12;
const DAY = 86400000;
const defaults = {
  balance: 0, earned: 0, todayEarned: 0, referrals: 0,
  mining: { status: 'idle', startedAt: null, endsAt: null, pausedAt: null, elapsedBeforePause: 0, claimed: 0 },
  transactions: [],
  completedTasks: [], lastBonus: null, streak: 3, gamesPlayed: 0, notifications: [],
  user: {name:'Telegram User',username:'Connect Telegram',id:'Not connected'},
  adminSettings: {miningRate:10, sessionHours:12, dailyLimit:1, resetDay:1, announcement:'EARNIFY BD-তে স্বাগতম!', taskReward:25, bonusReward:50, spinCost:5, spinMaxReward:20, features:{tasks:true,games:true,bonus:true,referral:true,quiz:true,premium:true,wallet:true,leaderboard:true,telegram:true}},
  leaderboardUsers: [{name:'Sabbir',coins:24500},{name:'Nusrat',coins:21800},{name:'Rakib',coins:19400},{name:'Mim',coins:17250},{name:'Tanvir',coins:15800},{name:'Jannat',coins:14300},{name:'Fahim',coins:12900}],
};
function load() {
  try { return {...structuredClone(defaults), ...JSON.parse(localStorage.getItem(STORE) || '{}')}; }
  catch { return structuredClone(defaults); }
}
let data = load();
if(!window.Telegram?.WebApp?.initData && data.user?.id === 'Not connected') { data = structuredClone(defaults); save(); }
RATE_PER_HOUR = Number(data.adminSettings?.miningRate || RATE_PER_HOUR);
SESSION_HOURS = Number(data.adminSettings?.sessionHours || SESSION_HOURS);
let view = (location.pathname.replace(/^\/+/, '') || 'home');
const routes = ['home','tasks','mining','games','wallet','leaderboard','profile','bonus','referral','quiz','premium','notifications','admin'];
let adminUnlocked = false;
let lastMiningStatus = data.mining.status;
if (!routes.includes(view)) view = 'home';
let toastTimer;
const $ = (s,root=document)=>root.querySelector(s);
const fmt = n => Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => `${fmt(n)} <small>COIN</small>`;
function featureEnabled(name){return data.adminSettings?.features?.[name]!==false;}
function featureLocked(title,copy){return `<section class="section"><div class="feature-locked"><div class="feature-locked-icon">${icon('clock',25)}</div><span class="eyebrow">TEMPORARILY UNAVAILABLE</span><h2>${title} বন্ধ আছে</h2><p>${copy}</p></div></section>`;}
function save(){ localStorage.setItem(STORE,JSON.stringify(data)); }
function addTx(type,amount,status='Completed'){
  data.transactions.unshift({id:'TX-'+Date.now().toString(36).toUpperCase(),type,amount,status,at:Date.now()});
  data.transactions=data.transactions.slice(0,100);
}
function toast(msg,type='success'){
  const r=$('#toast-region'); if(!r)return;
  r.innerHTML=`<div class="toast ${type}"><span>${type==='success'?'✓':'ⓘ'}</span><span>${esc(msg)}</span></div>`;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>r.innerHTML='',2600);
}
function closeModal(){document.querySelector('.modal-backdrop')?.remove();document.body.classList.remove('modal-open');}
function openModal({title,body='',label='',value='',type='text',confirmLabel='Confirm',onConfirm}){
 closeModal(); const wrap=document.createElement('div'); wrap.className='modal-backdrop'; wrap.innerHTML=`<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button class="modal-x" data-modal-close aria-label="Close">×</button><span class="eyebrow">EARNIFY BD</span><h2 id="modal-title">${title}</h2><p>${body}</p>${label?`<label class="modal-label">${label}<input id="modal-input" class="modal-input" type="${type}" value="${esc(value)}" autocomplete="off"></label>`:''}<div class="modal-actions"><button class="modal-cancel" data-modal-close>Cancel</button><button class="modal-confirm">${confirmLabel}</button></div></div>`; document.body.appendChild(wrap); document.body.classList.add('modal-open'); const input=wrap.querySelector('#modal-input'); if(input){input.focus();input.select();} wrap.querySelectorAll('[data-modal-close]').forEach(b=>b.addEventListener('click',closeModal)); wrap.querySelector('.modal-confirm').addEventListener('click',()=>{const val=input?.value??null; closeModal(); onConfirm?.(val);}); wrap.addEventListener('click',e=>{if(e.target===wrap)closeModal();});}
function dismissKeyboard(){const el=document.activeElement;if(el&&['INPUT','TEXTAREA','SELECT'].includes(el.tagName)){el.blur();} if(window.visualViewport)window.scrollTo({top:window.scrollY,behavior:'smooth'});}

function icon(name,size=19){
 const p={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21v-7h6v7"/>',tasks:'<path d="M9 5h6M8 3h8v4H8zM6 7H4v14h16V7h-2"/><path d="m8 14 2 2 5-5"/>',zap:'<path d="m13 2-9 12h7l-1 8 9-12h-7z"/>',game:'<path d="M7 8h10a4 4 0 0 1 3.8 5.2l-1 3a2 2 0 0 1-3.5.6L14 15h-4l-2.3 1.8a2 2 0 0 1-3.5-.6l-1-3A4 4 0 0 1 7 8Z"/><path d="M8 10v4m-2-2h4"/>',wallet:'<path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6"/><path d="M16 14h.01"/>',trophy:'<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',gift:'<path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7H7a2.5 2.5 0 1 1 2.5-2.5C10 6 12 7 12 7Zm0 0h5a2.5 2.5 0 1 0-2.5-2.5C14 6 12 7 12 7Z"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',star:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',check:'<path d="m5 12 4 4L19 6"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-.6-.6-1.5-1-3-1-1.7 0-3 .8-3 2s1.2 1.8 3 2 3 .8 3 2-1.3 2-3 2c-1.3 0-2.4-.4-3.1-1.1M12 5v14"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>'};
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p[name]||p.star}</svg>`;
}
function miningStatus(){
 const m=data.mining;
 if(m.status==='active' && Date.now()>=m.endsAt) m.status='claimable';
 return m.status;
}
function accrued(){
 const m=data.mining;
 if(m.status==='active') return Math.min(SESSION_HOURS*RATE_PER_HOUR,Math.max(0,(Date.now()-m.startedAt)/3600000*RATE_PER_HOUR));
 if(m.status==='claimable') return SESSION_HOURS*RATE_PER_HOUR;
 if(m.status==='paused') return Math.min(SESSION_HOURS*RATE_PER_HOUR,m.elapsedBeforePause/3600000*RATE_PER_HOUR);
 return 0;
}
function remaining(){
 const m=data.mining;
 if(m.status==='active') return Math.max(0,m.endsAt-Date.now());
 if(m.status==='paused') return Math.max(0,SESSION_HOURS*3600000-m.elapsedBeforePause);
 return 0;
}
function time(ms){
 const s=Math.max(0,Math.floor(ms/1000));
 return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(v=>String(v).padStart(2,'0')).join(':');
}
function startMining(){
 if(!['idle','claimed'].includes(miningStatus())) return toast('চলমান Mining Session আগে Claim বা Resume করুন।','error');
 const todayStart=new Date();todayStart.setHours(0,0,0,0);const used=data.transactions.filter(t=>t.type==='Mining Reward'&&t.at>=todayStart.getTime()).length;
 if(used>=Number(data.adminSettings?.dailyLimit||1))return toast('আজকের Mining Session Limit শেষ হয়েছে।','error');
 data.mining={status:'active',startedAt:Date.now(),endsAt:Date.now()+SESSION_HOURS*3600000,pausedAt:null,elapsedBeforePause:0,claimed:0};
 save(); render(); toast('Mining শুরু হয়েছে। ১২ ঘণ্টা পর Reward Claim করতে পারবেন।');
}
function pauseMining(){
 const m=data.mining;
 if(m.status!=='active') return;
 m.elapsedBeforePause=Math.min(SESSION_HOURS*3600000,Date.now()-m.startedAt);
 m.status='paused';m.pausedAt=Date.now();save();render();toast('Mining Pause হয়েছে। আপনার অগ্রগতি সংরক্ষিত আছে।');
}
function resumeMining(){
 const m=data.mining;
 if(m.status!=='paused')return;
 m.startedAt=Date.now()-m.elapsedBeforePause;m.endsAt=m.startedAt+SESSION_HOURS*3600000;m.status='active';m.pausedAt=null;save();render();toast('Mining আবার চালু হয়েছে।');
}
function claimMining(){
 if(miningStatus()!=='claimable')return toast('Session শেষ হলে Reward Claim করতে পারবেন।','error');
 const reward=Number(accrued().toFixed(4));
 if(reward<=0)return toast('Claim করার মতো Reward নেই।','error');
 data.balance+=reward;data.earned+=reward;data.todayEarned+=reward;data.mining.status='claimed';data.mining.claimed=reward;addTx('Mining Reward',reward);save();render();toast(`${fmt(reward)} Coin Wallet-এ যোগ হয়েছে।`);
}
 function header(){
 return `<header class="topbar"><div class="brand-lockup"><div class="logo-badge"><span>E</span></div><div class="wordmark"><strong>EARNIFY BD</strong><small>EARN • PLAY • GROW</small></div></div><div class="top-actions"><span class="demo-pill">${window.Telegram?.WebApp?.initData?'TELEGRAM LIVE':'OPEN IN TELEGRAM'}</span><button class="icon-button" data-view="notifications" aria-label="Notifications">${icon('bell',20)}</button></div></header>`;
}
function greeting(){return `<section class="greeting-row"><div class="greeting-copy"><span class="eyebrow">EARNIFY BD • REWARDS</span><h1>স্বাগতম, <em>${esc(data.user.name)}</em></h1><p>আজকের ছোট জয়গুলো জমুক।</p></div><div class="avatar">${esc((data.user.name||'U').slice(0,1).toUpperCase())}</div></section>`;}
function walletHero(){return `<section class="hero-grid"><article class="wallet-card"><div class="wallet-top"><div><h2>আপনার Wallet Balance</h2><p>Virtual in-app coin balance</p></div><div class="coin-orbit">E</div></div><div class="balance"><strong>${fmt(data.balance)}</strong><span>EARNIFY COIN</span></div><div class="wallet-bottom"><span class="ghost-caption">Demo balance • এই ডিভাইসে সংরক্ষিত</span><button class="outline-action" data-view="wallet">${icon('wallet',15)} Wallet ${icon('arrow',15)}</button></div></article><div class="stats-grid"><article class="stat-card"><div class="stat-icon green">${icon('chart',21)}</div><div class="stat-copy"><p>আজকের আয়</p><strong>+${fmt(data.todayEarned)}</strong><small>Virtual rewards</small></div></article><article class="stat-card"><div class="stat-icon">${icon('users',21)}</div><div class="stat-copy"><p>রেফারেল</p><strong>${data.referrals}</strong><small>Demo profile</small></div></article><article class="stat-card"><div class="stat-icon gold">${icon('trophy',21)}</div><div class="stat-copy"><p>আপনার র‍্যাঙ্ক</p><strong>#—</strong><small>Live rank unavailable</small></div></article></div></section>`;}
function fan(){return `<div class="fan-stage"><div class="fan ${miningStatus()==='active'?'is-active':''}"><div class="blades"></div><div class="fan-core">E</div></div></div>`;}
function miningCard(){
 const st=miningStatus(),p=Math.min(100,accrued()/(SESSION_HOURS*RATE_PER_HOUR)*100);
 let action=st==='idle'||st==='claimed'?`<button class="primary-action" data-action="mine-start">${icon('play')} Start Mining</button>`:st==='active'?`<div class="action-pair"><button class="primary-action" data-action="mine-pause">${icon('pause')} Pause</button><button class="primary-action secondary-action" data-action="mine-claim" disabled>Claim after timer</button></div>`:st==='paused'?`<div class="action-pair"><button class="primary-action" data-action="mine-resume">${icon('play')} Resume</button><button class="primary-action secondary-action" data-action="mine-reset">Cancel</button></div>`:`<button class="primary-action" data-action="mine-claim">${icon('coin')} Claim ${fmt(accrued())} Coins</button>`;
 return `<section class="section"><div class="section-head"><div><h2>Virtual Mining</h2><p>১২ ঘণ্টার Virtual Coin Reward Session</p></div><button class="text-button" data-view="mining">বিস্তারিত ${icon('arrow',13)}</button></div><article class="mining-card"><div class="mining-layout">${fan()}<div class="mining-copy"><div class="live-pill ${st==='active'?'':'is-paused'}" data-mining-status>${st==='active'?'MINING ACTIVE':st==='paused'?'MINING PAUSED':st==='claimable'?'REWARD READY':'MINING INACTIVE'}</div><h3 data-mining-time>${st==='active'||st==='paused'?time(remaining()):st==='claimable'?'00:00:00':'12:00:00'}</h3><div class="timer-label">${st==='claimable'?'আপনার Reward Claim করার জন্য প্রস্তুত':'Remaining session time'}</div><div class="progress-row"><div class="progress-track"><span data-mining-progress style="width:${p}%"></span></div><strong data-mining-percent>${Math.floor(p)}%</strong></div><div class="mining-meta"><div class="meta-chip">${icon('zap',15)} ${RATE_PER_HOUR} Coins/Hour</div><div class="meta-chip">${icon('clock',15)} ${SESSION_HOURS} Hours</div></div>${action}<p class="mining-note">Reward সময়ের অনুপাতে হিসাব করা হয়; Pause করলে সময় গণনা বন্ধ থাকে।</p></div></div></article></section>`;
}
function quick(){const a=[['tasks','tasks','Tasks','কাজ করে Coin নিন'],['games','game','Games','গেম খেলুন'],['bonus','gift','Daily Bonus','দৈনিক বোনাস'],['leaderboard','trophy','Leaderboard','র‍্যাঙ্ক দেখুন']];return `<section class="section"><div class="section-head"><div><h2>Quick Actions</h2><p>আপনার পছন্দের ফিচার বেছে নিন</p></div></div><div class="quick-grid">${a.map(([v,i,t,c])=>`<button class="quick-card" data-view="${v}"><span class="quick-top"><span class="quick-icon">${icon(i,21)}</span>${icon('arrow',15)}</span><span><strong>${t}</strong><p>${c}</p></span></button>`).join('')}</div></section>`;}
function home(){const notice=data.adminSettings?.announcement;return `${greeting()}${notice?`<div class="home-announcement"><span>📢</span><div><b>Announcement</b><p>${esc(notice)}</p></div></div>`:''}${walletHero()}${miningCard()}${quick()}${transactions(3)}`;}
function transactions(limit=20){return `<section class="section"><div class="section-head"><div><h2>সাম্প্রতিক লেনদেন</h2><p>আপনার Coin activity</p></div></div><div class="view-card"><div class="wallet-list">${data.transactions.slice(0,limit).map(t=>`<div class="list-row"><div class="list-leading"><div class="list-icon">${icon('coin')}</div><div class="list-copy"><strong>${esc(t.type)}</strong><span>${new Date(t.at).toLocaleString()}</span></div></div><div class="reward-tag">+${fmt(t.amount)}</div></div>`).join('')||'<p>এখনো কোনো লেনদেন নেই।</p>'}</div></div></section>`;}
function miningPage(){return `<section class="section"><div class="view-card"><span class="eyebrow">VIRTUAL REWARD ENGINE</span><h2>Mining Control Center</h2><p>এটি Virtual Coin System; বাস্তব Crypto Mining নয়।</p>${miningCard()}<div class="stats-grid"><article class="stat-card"><div class="stat-copy"><p>Mining Rate</p><strong>${RATE_PER_HOUR} Coin/hr</strong></div></article><article class="stat-card"><div class="stat-copy"><p>Session Length</p><strong>${SESSION_HOURS} Hours</strong></div></article><article class="stat-card"><div class="stat-copy"><p>Current Accrued</p><strong>${fmt(accrued())}</strong></div></article></div><p class="mining-note">একটি Session শেষ না হওয়া পর্যন্ত নতুন Session শুরু করা যাবে না। Claim একবারই করা যাবে।</p></div></section>${transactions()}`;}
const taskItems=[{id:'welcome',title:'কমিউনিটি সম্পর্কে জানুন',desc:'EARNIFY BD-এর নিয়ম ও ফিচার পড়ুন',reward:25},{id:'profile',title:'প্রোফাইল সম্পূর্ণ করুন',desc:'আপনার Demo Profile তথ্য আপডেট করুন',reward:30},{id:'daily-read',title:'আজকের গাইড পড়ুন',desc:'Reward System কীভাবে কাজ করে জানুন',reward:15}];
function tasks(){if(!featureEnabled('tasks'))return featureLocked('Tasks','Admin panel থেকে Tasks আবার চালু করলে ব্যবহারকারীরা কাজ দেখতে পারবেন।');return `<section class="section"><div class="view-card"><span class="eyebrow">COMPLETE & EARN</span><h2>Tasks & Rewards</h2><p>Demo Task সম্পন্ন করলে এই ব্রাউজারের Virtual Balance-এ Coin যোগ হবে।</p><div class="task-list">${taskItems.map(t=>{let done=data.completedTasks.includes(t.id);return `<div class="list-row"><div class="list-leading"><div class="list-icon">${icon(done?'check':'tasks')}</div><div class="list-copy"><strong>${t.title}</strong><span>${t.desc} • +${t.reward} Coin</span></div></div><button class="reward-tag" data-action="task" data-id="${t.id}" ${done?'disabled':''}>${done?'Completed':'Claim'}</button></div>`}).join('')}</div></div></section>`;}
function games(){if(!featureEnabled('games'))return featureLocked('Games','Admin panel থেকে Games আবার চালু করলে ব্যবহারকারীরা খেলতে পারবেন।');return `<section class="section"><div class="view-card"><span class="eyebrow">PLAY & HAVE FUN</span><h2>Mini Games</h2><p>এগুলো Local Demo Game; ফলাফল ও Coin এই ডিভাইসে সংরক্ষিত হবে।</p><div class="task-list"><div class="list-row"><div class="list-leading"><div class="list-icon">${icon('star')}</div><div class="list-copy"><strong>Lucky Spin</strong><span>প্রতি Play-তে ${data.adminSettings.spinCost||5} Coin খরচ; ০–${data.adminSettings.spinMaxReward||20} Coin Reward</span></div></div><button class="reward-tag" data-action="spin">Spin</button></div><div class="list-row"><div class="list-leading"><div class="list-icon">${icon('game')}</div><div class="list-copy"><strong>Lucky Number</strong><span>Number Guess • সঠিক হলে ১৫ Coin</span></div></div><button class="reward-tag" data-action="guess">Play</button></div></div></div></section>`;}
function wallet(){if(!featureEnabled('wallet'))return featureLocked('Wallet','Admin panel থেকে Wallet চালু করা হলে এই অংশ দেখা যাবে.');const pay=data.adminSettings.payment||{bkash:'01321690069',nagad:'01618632605',minDeposit:200,minWithdrawal:100};return `<section class="section"><div class="view-card real-wallet-card"><span class="eyebrow">REAL MANUAL PAYMENT</span><h2>Wallet</h2><p>১,০০০ Coin = ৳১। Deposit ও withdrawal Admin যাচাইয়ের পর সম্পন্ন হবে।</p><div class="stats-grid"><article class="stat-card"><div class="stat-copy"><p>Available</p><strong>${fmt(data.balance)}</strong></div></article><article class="stat-card"><div class="stat-copy"><p>Locked</p><strong>${fmt(data.lockedCoins||0)}</strong></div></article><article class="stat-card"><div class="stat-copy"><p>৳ Value</p><strong>৳${fmt(data.balance/1000)}</strong></div></article></div><div class="payment-number-grid"><div><small>bKash Personal</small><b>${pay.bkash}</b></div><div><small>Nagad Personal</small><b>${pay.nagad}</b></div></div><div class="payment-form-grid"><div class="payment-form"><h3>Deposit Request</h3><label>Method<select id="deposit-method"><option value="bkash">bKash</option><option value="nagad">Nagad</option></select></label><label>Amount (minimum ৳${pay.minDeposit})<input id="deposit-amount" type="number" min="${pay.minDeposit}" inputmode="decimal"></label><label>Sender Number<input id="deposit-sender" inputmode="tel" placeholder="01XXXXXXXXX"></label><label>Transaction ID<input id="deposit-code" maxlength="80"></label><button class="primary-action" data-action="deposit-request">Submit Deposit</button></div><div class="payment-form"><h3>Withdrawal Request</h3><label>Method<select id="withdraw-method"><option value="bkash">bKash</option><option value="nagad">Nagad</option></select></label><label>Amount (minimum ৳${pay.minWithdrawal})<input id="withdraw-amount" type="number" min="${pay.minWithdrawal}" inputmode="decimal"></label><label>Receiver Number<input id="withdraw-receiver" inputmode="tel" placeholder="01XXXXXXXXX"></label><p class="payment-note">১০% withdrawal charge প্রযোজ্য। Approval-এর আগে Coin locked থাকবে।</p><button class="primary-action secondary-action" data-action="withdraw-request">Submit Withdrawal</button></div></div></div></section>${transactions()}`;}
function bonus(){if(!featureEnabled('bonus'))return featureLocked('Daily Bonus','Admin panel থেকে Daily Bonus আবার চালু করলে ব্যবহারকারীরা claim করতে পারবেন।');const today=new Date().toISOString().slice(0,10),claimed=data.lastBonus===today;return `<section class="section"><div class="view-card"><span class="eyebrow">DAILY STREAK</span><h2>Daily Bonus</h2><p>প্রতিদিন একবার Bonus Claim করুন।</p><div class="profile-panel"><div class="avatar">${icon('gift',28)}</div><div><h3>${data.streak} Day Streak</h3><p>আজকের Reward: ${data.adminSettings.bonusReward||50} Coin</p></div></div><button class="primary-action" data-action="bonus" ${claimed?'disabled':''}>${claimed?'আজকের Bonus নেওয়া হয়েছে':`Claim Daily Bonus +${data.adminSettings.bonusReward||50}`}</button></div></section>`;}
function referral(){if(!featureEnabled('referral'))return featureLocked('Referral','Admin panel থেকে Referral চালু করা হলে referral link দেখা যাবে।');const link=`https://t.me/EARNIFY_BD_BOT?start=demo_${data.user.id}`;return `<section class="section"><div class="view-card"><span class="eyebrow">INVITE FRIENDS</span><h2>Referral Program</h2><p>Demo referral link তৈরি করা হয়েছে। Telegram Bot-এ সংযুক্ত না থাকায় বাস্তব referral tracking হবে না।</p><div class="list-row"><div class="list-copy"><strong>Your Referral Link</strong><span>${esc(link)}</span></div><button class="reward-tag" data-action="copy">Copy</button></div><div class="stats-grid"><article class="stat-card"><div class="stat-copy"><p>Invited</p><strong>${data.referrals}</strong></div></article><article class="stat-card"><div class="stat-copy"><p>Referral Reward</p><strong>100 Coin</strong></div></article></div></div></section>`;}
function leaderboard(){
 if(!featureEnabled('leaderboard'))return featureLocked('Leaderboard','Admin panel থেকে Leaderboard চালু করা হলে ranking দেখা যাবে।');
 const resetDay=Number(data.adminSettings?.resetDay ?? 1), now=new Date(), next=new Date(now); next.setHours(0,0,0,0);
 const day=(resetDay-next.getDay()+7)%7 || 7; next.setDate(next.getDate()+day);
 const left=Math.max(0,next.getTime()-now.getTime()), countdown=`${String(Math.floor(left/86400000)).padStart(2,'0')}d ${String(Math.floor(left%86400000/3600000)).padStart(2,'0')}h ${String(Math.floor(left%3600000/60000)).padStart(2,'0')}m`;
 const rows=[...(data.leaderboardUsers||[])].sort((a,b)=>b.coins-a.coins); const mine={name:data.user.name||'You',coins:Number(data.earned||0),isMe:true}; rows.push(mine); rows.sort((a,b)=>b.coins-a.coins);
 const podium=rows.slice(0,3), rest=rows.slice(3); const myRank=rows.findIndex(x=>x.isMe)+1;
 const podiumCard=(u,rank)=>`<div class="gold-podium-person rank-${rank}"><div class="gold-avatar">${esc((u.name||'?').slice(0,1).toUpperCase())}<span class="crown">${rank===1?'♛':rank}</span></div><strong>${esc(u.name)}</strong><span>${fmt(u.coins)} <small>COIN</small></span><div class="podium-block">${rank}</div></div>`;
 return `<section class="section leaderboard-page"><div class="gold-leader-hero"><div class="gold-orb"></div><div class="gold-topline"><span class="gold-kicker">EARNIFY BD • HALL OF FAME</span><span class="gold-live">● WEEKLY RANKING</span></div><h1>Leaderboard</h1><p>সেরা Earners-দের সঙ্গে নিজের অবস্থান দেখুন</p><div class="reset-count"><span>⏳ RESET IN</span><strong id="leader-countdown">${countdown}</strong><small>প্রতি সপ্তাহে র‍্যাঙ্ক রিসেট হবে</small></div><div class="gold-stats"><div><small>PARTICIPANTS</small><b>${rows.length.toLocaleString('en-US')}</b></div><div><small>TOP REWARD</small><b>${fmt(podium[0]?.coins||0)} <small>COIN</small></b></div></div></div><div class="podium-stage"><div class="podium-caption">🏆 TOP PERFORMERS</div><div class="gold-podium">${podium[1]?podiumCard(podium[1],2):''}${podium[0]?podiumCard(podium[0],1):''}${podium[2]?podiumCard(podium[2],3):''}</div></div><div class="rank-list-card"><div class="rank-list-head"><div><h3>Top Earners</h3><p>এই সপ্তাহের সেরা ব্যবহারকারী</p></div><span class="weekly-tag">WEEKLY</span></div>${rest.map((u,i)=>`<div class="rank-row ${u.isMe?'is-current':''}"><span class="rank-number">${i+4}</span><span class="rank-avatar">${esc((u.name||'?').slice(0,1).toUpperCase())}</span><span class="rank-user"><b>${esc(u.name)} ${u.isMe?'<em>YOU</em>':''}</b><small>${u.isMe?'আপনার বর্তমান অবস্থান':'EARNIFY member'}</small></span><strong class="rank-coins">${fmt(u.coins)} <small>COIN</small></strong></div>`).join('')}</div><div class="my-rank-sticky"><div class="my-rank-left"><span class="my-rank-badge">#${myRank}</span><span><b>Your Position</b><small>${esc(mine.name)} • ${fmt(mine.coins)} Coin</small></span></div><button data-view="tasks" class="gold-play-btn">Play & Earn ${icon('arrow',14)}</button></div><p class="leaderboard-disclaimer">Preview ranking: এই ZIP-এ ranking data local demo। Live ranking-এর জন্য Supabase server query সংযুক্ত করতে হবে।</p></section>`;
}

function telegramConfig(){
 const env=import.meta.env||{};
 return {url:String(env.VITE_SUPABASE_URL||'').replace(/\/$/,''),key:env.VITE_SUPABASE_ANON_KEY||''};
}
async function telegramRequest(action,payload={}){
 const cfg=telegramConfig();
 if(!cfg.url||!cfg.key) throw new Error('Supabase URL ও Anon Key .env ফাইলে সেট করা নেই।');
 const initData=window.Telegram?.WebApp?.initData||'';
 if(!initData) throw new Error('Telegram Mini App-এর ভিতর থেকে খুলুন; Telegram initData পাওয়া যায়নি।');
 const response=await fetch(`${cfg.url}/functions/v1/telegram-notifications`,{
  method:'POST',headers:{'Content-Type':'application/json','apikey':cfg.key,'Authorization':`Bearer ${cfg.key}`},
  body:JSON.stringify({action,initData,...payload})
 });
 const result=await response.json().catch(()=>({error:'Invalid server response'}));
 if(!response.ok) throw new Error(result.error||`Telegram service error (${response.status})`);
 return result;
}
async function realRequest(action,payload={}){
 const cfg=telegramConfig(),initData=window.Telegram?.WebApp?.initData||'';
 if(!cfg.url||!cfg.key)throw new Error('Supabase configuration missing');
 if(!initData)throw new Error('Real balance/payment চালাতে Telegram Mini App-এর ভিতর থেকে খুলুন');
 const r=await fetch(`${cfg.url}/functions/v1/earnify-api`,{method:'POST',headers:{'Content-Type':'application/json','apikey':cfg.key,'Authorization':`Bearer ${cfg.key}`},body:JSON.stringify({action,initData,...payload})});
 const out=await r.json().catch(()=>({error:'Invalid server response'})); if(!r.ok)throw new Error(out.error||'Server request failed'); return out;
}
async function syncRealState(){
 if(!window.Telegram?.WebApp?.initData)return;
 try{const out=await realRequest('state');data.balance=Number(out.profile.balance_coins||0);data.earned=Number(out.profile.lifetime_earned||0);data.lockedCoins=Number(out.profile.locked_coins||0);data.user={...data.user,name:out.profile.first_name||data.user.name,username:out.profile.username||data.user.username,id:String(out.profile.telegram_user_id)};data.transactions=(out.transactions||[]).map(t=>({id:t.id,type:t.kind,amount:Number(t.kind==='withdrawal'?-t.coins:t.coins),status:t.status,at:new Date(t.created_at).getTime()}));if(out.settings?.payment)data.adminSettings={...data.adminSettings,payment:out.settings.payment};save();render();}catch(e){console.warn('Real state sync:',e.message);}
}
async function registerTelegramUser(){
 const cfg=telegramConfig();
 if(!cfg.url||!cfg.key||!window.Telegram?.WebApp?.initData)return;
 try{await telegramRequest('register');}catch(e){console.warn('Telegram registration:',e.message);}
}
async function sendAdminTelegram(action,btn){
 if(btn){btn.disabled=true;btn.dataset.oldText=btn.textContent;btn.textContent='Sending…';}
 try{
  let result;
  if(action==='send'){
   const chatId=$('#tg-chat-id')?.value.trim(),message=$('#tg-single-message')?.value.trim();
   if(!chatId||!message)throw new Error('User Telegram ID এবং Message লিখুন।');
   result=await telegramRequest('send',{chatId,message});$('#tg-single-message').value='';
  }else{
   const message=$('#tg-broadcast-message')?.value.trim();
   if(!message)throw new Error('Broadcast Message লিখুন।');
   return openModal({title:'Broadcast পাঠাবেন?',body:'সব Registered Bot User-কে এই Message পাঠানো হবে।',confirmLabel:'Send Broadcast',onConfirm:async()=>{try{const sent=await telegramRequest('broadcast',{message});$('#tg-broadcast-message').value='';toast(sent.message||'Broadcast queued');}catch(e){toast(e.message,'error');}}});
   result=await telegramRequest('broadcast',{message});$('#tg-broadcast-message').value='';
  }
  toast(result.message||'Telegram request accepted.');
  const log=$('#tg-send-result');if(log)log.textContent=JSON.stringify(result,null,2);
 }catch(e){toast(e.message,'error');const log=$('#tg-send-result');if(log)log.textContent=e.message;}
 finally{if(btn){btn.disabled=false;btn.textContent=btn.dataset.oldText||'Send';}}
}

function featureControls(){
 const st=data.adminSettings||defaults.adminSettings, f=st.features||defaults.adminSettings.features;
 const toggle=(key,label)=>`<label class="feature-toggle"><span><b>${label}</b><small>${f[key]?'Enabled':'Disabled'}</small></span><input type="checkbox" id="adm-feature-${key}" ${f[key]?'checked':''}><i></i></label>`;
 return `<div class="admin-section-card"><div class="admin-section-title"><div><h3>🎛 Feature Control Center</h3><p>প্রতিটি User-facing feature চালু/বন্ধ এবং reward value নিয়ন্ত্রণ করুন</p></div><span class="admin-chip">ALL FEATURES</span></div><div class="feature-toggle-grid">${toggle('tasks','Tasks & Rewards')}${toggle('games','Mini Games')}${toggle('bonus','Daily Bonus')}${toggle('referral','Referral')}${toggle('quiz','Daily Quiz')}${toggle('premium','Premium Plan')}${toggle('wallet','Wallet')}${toggle('leaderboard','Leaderboard')}${toggle('telegram','Telegram Messaging')}</div><div class="admin-form-grid admin-reward-grid"><label>Task Reward<input id="adm-task-reward" type="number" min="0" value="${st.taskReward||25}"></label><label>Daily Bonus<input id="adm-bonus-reward" type="number" min="0" value="${st.bonusReward||50}"></label><label>Spin Cost<input id="adm-spin-cost" type="number" min="0" value="${st.spinCost||5}"></label><label>Spin Max Reward<input id="adm-spin-max" type="number" min="0" value="${st.spinMaxReward||20}"></label></div><button class="admin-save-btn" data-action="admin-save-features">Save All Feature Controls</button></div>`;
}

function adminPage(){
 if(!adminUnlocked)return `<section class="section"><div class="view-card admin-lock"><div class="admin-lock-icon">${icon('user',30)}</div><span class="eyebrow">RESTRICTED AREA</span><h2>Admin Access</h2><p>ডেমো অ্যাডমিন প্যানেল খুলতে Admin Access চাপুন।</p><button class="primary-action" data-action="admin-access">Unlock Admin Panel</button><small>Demo PIN: 246810 • Production-এ এটি ব্যবহার করবেন না</small></div></section>`;
 const st=data.adminSettings||defaults.adminSettings;
 return `<section class="section admin-page"><div class="admin-hero"><div><span class="admin-kicker">EARNIFY BD CONTROL CENTER</span><h1>Admin Dashboard</h1><p>অ্যাপের Demo Settings ও Local Data পরিচালনা করুন</p></div><span class="admin-status">● ADMIN</span></div><div class="admin-metrics"><article><small>TOTAL USERS</small><b>1</b><span>Local demo account</span></article><article><small>TOTAL COINS</small><b>${fmt(data.balance)}</b><span>Current wallet</span></article><article><small>COMPLETED TASKS</small><b>${data.completedTasks.length}</b><span>On this device</span></article><article><small>MINING STATUS</small><b>${miningStatus().toUpperCase()}</b><span>Current session</span></article></div>${featureControls()}<div class="admin-section-card admin-payment-review"><div class="admin-section-title"><div><h3>💳 Manual Payment Review</h3><p>Pending deposit ও withdrawal যাচাই করে Approve বা Reject করুন</p></div><span class="admin-chip">REAL PAYMENTS</span></div><button class="admin-save-btn" id="admin-load-requests" data-action="admin-load-requests">Load Pending Requests</button><div id="admin-requests" class="admin-requests"><p>Load করলে pending requests এখানে দেখা যাবে।</p></div></div><div class="admin-section-card"><div class="admin-section-title"><div><h3>⚙ Mining Configuration</h3><p>পরিবর্তনগুলো এই Browser Demo-তে সংরক্ষিত হবে</p></div><span class="admin-chip">MINING</span></div><div class="admin-form-grid"><label>Reward / Hour<input id="adm-rate" type="number" min="0.1" max="10000" step="0.1" value="${st.miningRate}"></label><label>Session Duration (Hours)<input id="adm-hours" type="number" min="1" max="168" value="${st.sessionHours}"></label><label>Daily Session Limit<input id="adm-limit" type="number" min="1" max="20" value="${st.dailyLimit}"></label><label>Leaderboard Reset Day<select id="adm-reset"><option value="1" ${st.resetDay===1?'selected':''}>Monday</option><option value="0" ${st.resetDay===0?'selected':''}>Sunday</option><option value="6" ${st.resetDay===6?'selected':''}>Saturday</option></select></label></div><button class="admin-save-btn" data-action="admin-save-mining">Save Configuration</button></div><div class="admin-section-card"><div class="admin-section-title"><div><h3>💰 User Wallet Management</h3><p>বর্তমান Local Demo User-এর Coin সমন্বয়</p></div></div><div class="admin-inline-form"><input id="adm-adjust" type="number" min="1" placeholder="Coin amount"><button data-action="admin-add-coins">Add Coins</button><button class="admin-danger" data-action="admin-remove-coins">Deduct</button></div><div class="admin-user-line"><span class="rank-avatar">${esc((data.user.name||'U').slice(0,1))}</span><span><b>${esc(data.user.name)}</b><small>${esc(data.user.id)} • Balance ${fmt(data.balance)} Coin</small></span></div></div><div class="admin-section-card"><div class="admin-section-title"><div><h3>📢 Announcement</h3><p>Home notice text update করুন</p></div></div><textarea id="adm-announcement" rows="3" placeholder="Announcement">${esc(st.announcement||'')}</textarea><button class="admin-save-btn" data-action="admin-save-announcement">Save Announcement</button></div><div class="admin-section-card telegram-admin-card"><div class="admin-section-title"><div><h3>✈️ Telegram Bot Messaging</h3><p>নির্দিষ্ট User-কে Message অথবা Registered সব User-কে Broadcast পাঠান</p></div><span class="admin-chip">BOT</span></div><div class="telegram-status"><span class="telegram-status-dot"></span><div><b>Secure server-side delivery</b><small>Bot Token শুধু Supabase Secret-এ থাকবে; Browser-এ নয়</small></div></div><label class="field-label" for="tg-chat-id">User Telegram ID</label><input class="field-input" id="tg-chat-id" inputmode="numeric" placeholder="যেমন: 123456789"><label class="field-label" for="tg-single-message">ব্যক্তিগত Message</label><textarea class="field-input" id="tg-single-message" rows="3" maxlength="4000" placeholder="একজন User-কে Message লিখুন"></textarea><button class="admin-save-btn" data-action="telegram-send-one">Send to User</button><div class="telegram-divider"></div><label class="field-label" for="tg-broadcast-message">Broadcast Message</label><textarea class="field-input" id="tg-broadcast-message" rows="4" maxlength="4000" placeholder="সব Registered Bot User-এর জন্য Announcement লিখুন"></textarea><button class="admin-save-btn telegram-broadcast-btn" data-action="telegram-broadcast">Send to All Users</button><p class="admin-hint">শুধু Bot-এ /start করা এবং নিবন্ধিত ব্যবহারকারীদের কাছে Broadcast যাবে। Telegram Block করা বা Bot Start না করা User-এর কাছে যাবে না।</p><pre id="tg-send-result" class="telegram-result" aria-live="polite">Server response এখানে দেখা যাবে।</pre></div><div class="admin-section-card"><div class="admin-section-title"><div><h3>🧾 Recent Transactions</h3><p>সর্বশেষ ৮টি Local transaction</p></div></div>${data.transactions.slice(0,8).map(t=>`<div class="admin-tx"><span>${esc(t.type)}</span><b class="${t.amount>=0?'positive':'negative'}">${t.amount>0?'+':''}${fmt(t.amount)}</b><small>${new Date(t.at).toLocaleString()}</small></div>`).join('')||'<p>No transactions yet</p>'}</div><div class="admin-warning">Security note: এটি Local Demo Admin Panel। বাস্তব ব্যবহারকারীর Admin Access, shared database, Telegram broadcast, deposits/withdrawals approve করতে Supabase backend এবং server-side role verification আবশ্যক।</div><button class="admin-logout" data-action="admin-logout">Lock Admin Panel</button></section>`;
}
function profile(){return `<section class="section"><div class="view-card"><span class="eyebrow">ACCOUNT</span><h2>Profile</h2><div class="profile-panel"><div class="avatar">${esc((data.user.name||'U').slice(0,1))}</div><div><h3>${esc(data.user.name)}</h3><p>${esc(data.user.username)} • ${esc(data.user.id)}</p></div></div><label class="field-label">Display Name</label><input class="field-input" id="profile-name" value="${esc(data.user.name)}" maxlength="40"><button class="primary-action" data-action="save-profile">Save Profile</button><button class="text-button" data-action="reset-demo">Reset Demo Data</button></div></section>`;}
function quiz(){if(!featureEnabled('quiz'))return featureLocked('Quiz','Admin panel থেকে Quiz চালু করা হলে প্রশ্ন দেখা যাবে।');return `<section class="section"><div class="view-card"><span class="eyebrow">KNOWLEDGE CHALLENGE</span><h2>Daily Quiz</h2><p>বাংলাদেশ সম্পর্কে একটি প্রশ্নের উত্তর দিন।</p><strong>বাংলাদেশের জাতীয় ফুল কোনটি?</strong><div class="task-list">${['শাপলা','গোলাপ','জবা','বেলি'].map((v,i)=>`<button class="list-row quiz-option" data-action="quiz" data-answer="${i}">${v}</button>`).join('')}</div></div></section>`;}
function premium(){if(!featureEnabled('premium'))return featureLocked('Premium','Admin panel থেকে Premium চালু করা হলে plan দেখা যাবে।');return `<section class="section"><div class="view-card"><span class="eyebrow">UPGRADE</span><h2>Premium Plan</h2><p>Premium subscription checkout এখনো payment provider-এর সঙ্গে যুক্ত নয়।</p><div class="list-row"><div class="list-copy"><strong>Premium • 30 Days</strong><span>Extra virtual mining rate, bonus tasks, premium badge</span></div><strong>৳99</strong></div><button class="primary-action" data-action="premium">Request Premium (Demo)</button></div></section>`;}
function notifications(){return `<section class="section"><div class="view-card"><span class="eyebrow">UPDATES</span><h2>Notifications</h2><p>এই Demo App-এর local notifications.</p>${data.notifications.map(n=>`<div class="list-row"><div class="list-copy"><strong>${esc(n.title)}</strong><span>${esc(n.body)}</span></div></div>`).join('')||'<p>কোনো নতুন Notification নেই।</p>'}</div></section>`;}
function content(){switch(view){case'home':return home();case'mining':return miningPage();case'tasks':return tasks();case'games':return games();case'wallet':return wallet();case'leaderboard':return leaderboard();case'profile':return profile();case'bonus':return bonus();case'referral':return referral();case'quiz':return quiz();case'premium':return premium();case'notifications':return notifications();case'admin':return adminPage();default:return home();}}
function nav(){const items=[['home','home','Home'],['tasks','tasks','Tasks'],['mining','zap','Mining'],['games','game','Games'],['wallet','wallet','Wallet']];return `<nav class="bottom-nav">${items.map(([v,i,l])=>`<button class="nav-item ${view===v?'active':''}" data-view="${v}">${icon(i,20)}<span>${l}</span></button>`).join('')}</nav>`;}
function adminHeader(){return `<header class="topbar admin-topbar"><div class="brand-lockup"><div class="logo-badge"><span>E</span></div><div class="wordmark"><strong>EARNIFY BD</strong><small>ADMIN CONTROL CENTER</small></div></div><a class="admin-back" href="/">Open User App ${icon('arrow',14)}</a></header>`;}
function render(){const root=$('#app');root.innerHTML=view==='admin'?`<main class="dashboard admin-shell">${adminHeader()}${content()}</main>`:`<main class="dashboard">${header()}${content()}${nav()}</main>`;bind();}
function go(v){view=v;history.pushState({},'',v==='home'?'/':`/${v}`);render();window.scrollTo({top:0,behavior:'smooth'});}
function reward(type,amount){data.balance+=amount;data.earned+=amount;data.todayEarned+=amount;addTx(type,amount);save();}
function updateLiveMining(){
 const status=miningStatus();
 const timer=$('[data-mining-time]'), progress=$('[data-mining-progress]'), percent=$('[data-mining-percent]');
 if(!timer||!progress||!percent)return;
 const value=Math.min(100,accrued()/(SESSION_HOURS*RATE_PER_HOUR)*100);
 timer.textContent=status==='active'||status==='paused'?time(remaining()):status==='claimable'?'00:00:00':'12:00:00';
 progress.style.width=`${value}%`;
 percent.textContent=`${Math.floor(value)}%`;
}
function bind(){
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.view)));
 document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',async()=>{
  const a=b.dataset.action;
  if(a==='mine-start')startMining(); else if(a==='mine-pause')pauseMining(); else if(a==='mine-resume')resumeMining(); else if(a==='mine-claim')claimMining();
  else if(a==='mine-reset'){openModal({title:'Mining বাতিল করবেন?',body:'জমা Reward Claim করা যাবে না।',confirmLabel:'Cancel Session',onConfirm:()=>{data.mining={status:'idle',startedAt:null,endsAt:null,pausedAt:null,elapsedBeforePause:0,claimed:0};save();render();toast('Session বাতিল হয়েছে।');}});}
  else if(a==='task'){const t=taskItems.find(x=>x.id===b.dataset.id);if(t&&!data.completedTasks.includes(t.id)){data.completedTasks.push(t.id);reward('Task: '+t.title,Number(data.adminSettings.taskReward||t.reward));render();toast(`${t.reward} Coin যোগ হয়েছে।`);}}
  else if(a==='bonus'){const today=new Date().toISOString().slice(0,10);if(data.lastBonus===today)return toast('আজকের Bonus ইতোমধ্যে Claim করেছেন।','error');data.lastBonus=today;data.streak++;reward('Daily Bonus',Number(data.adminSettings.bonusReward||50));render();toast(`${data.adminSettings.bonusReward||50} Coin যোগ হয়েছে।`);}
  else if(a==='spin'){const spinCost=Number(data.adminSettings.spinCost||5),spinMax=Number(data.adminSettings.spinMaxReward||20);if(data.balance<spinCost)return toast(`Spin করার জন্য অন্তত ${spinCost} Coin দরকার।`,'error');data.balance-=spinCost;addTx('Lucky Spin Cost',-spinCost);const win=[0,Math.floor(spinMax*.1),Math.floor(spinMax*.25),Math.floor(spinMax*.5),spinMax][Math.floor(Math.random()*5)];if(win)reward('Lucky Spin Reward',win);else save();data.gamesPlayed++;render();toast(win?`অভিনন্দন! ${win} Coin জিতেছেন।`:'এইবার Reward হয়নি।');}
  else if(a==='guess'){if(data.balance<2)return toast('Play করতে ২ Coin দরকার।','error');openModal({title:'Lucky Number',body:'১ থেকে ৩-এর মধ্যে একটি সংখ্যা লিখুন।',label:'Your guess',type:'number',confirmLabel:'Play Now',onConfirm:value=>{const guess=Number(value);if(!Number.isInteger(guess)||guess<1||guess>3)return toast('সঠিক সংখ্যা দিন।','error');data.balance-=2;addTx('Lucky Number Cost',-2);const answer=1+Math.floor(Math.random()*3);if(guess===answer)reward('Lucky Number Win',15);else save();data.gamesPlayed++;render();toast(guess===answer?'সঠিক! ১৫ Coin জিতেছেন।':`সঠিক উত্তর ছিল ${answer}।`);}});}
  else if(a==='deposit-request'){try{const out=await realRequest('deposit',{paymentMethod:$('#deposit-method')?.value,amount:$('#deposit-amount')?.value,senderNumber:$('#deposit-sender')?.value,transactionCode:$('#deposit-code')?.value});toast(out.message||'Deposit request submitted');await syncRealState();}catch(e){toast(e.message,'error');}}
  else if(a==='withdraw-request'){try{const out=await realRequest('withdraw',{paymentMethod:$('#withdraw-method')?.value,amount:$('#withdraw-amount')?.value,receiverNumber:$('#withdraw-receiver')?.value});toast(out.message||'Withdrawal request submitted');await syncRealState();}catch(e){toast(e.message,'error');}}
  else if(a==='admin-load-requests'){try{const out=await realRequest('admin_requests');const box=$('#admin-requests');if(box)box.innerHTML=(out.requests||[]).map(r=>`<div class=\"admin-request-row\"><div><b>${esc(r.kind)} • ৳${fmt(r.fiat_amount||0)}</b><small>${esc(r.payment_method||'')} • ${esc(r.transaction_code||r.receiver_number||'')} • ${new Date(r.created_at).toLocaleString()}</small></div><span><button data-action=\"admin-review-approve\" data-tx=\"${r.id}\">Approve</button><button data-action=\"admin-review-reject\" data-tx=\"${r.id}\">Reject</button></span></div>`).join('')||'<p>No pending requests.</p>';}catch(e){toast(e.message,'error');}}
  else if(a==='admin-review-approve'||a==='admin-review-reject'){try{const out=await realRequest('admin_review',{transactionId:b.dataset.tx,approve:a==='admin-review-approve'});toast(out.message);$('#admin-load-requests')?.click();}catch(e){toast(e.message,'error');}}
  else if(a==='demo-deposit')toast('Demo Mode: বাস্তব Deposit গ্রহণ করা হয় না।','error');
  else if(a==='demo-withdraw')toast('Demo Mode: বাস্তব Withdraw চালু নেই।','error');
  else if(a==='copy'){const txt=`https://t.me/EARNIFY_BD_BOT?start=demo_${data.user.id}`;try{await navigator.clipboard.writeText(txt);toast('Referral Link Copy হয়েছে।');}catch{toast(txt,'error');}}
  else if(a==='save-profile'){const n=$('#profile-name')?.value.trim();if(!n)return toast('নাম লিখুন।','error');data.user.name=n;save();render();toast('Profile আপডেট হয়েছে।');}
  else if(a==='reset-demo'){openModal({title:'Demo Data Reset?',body:'সব Local Demo Data মুছে নতুন অবস্থায় ফিরে যাবে।',confirmLabel:'Reset Data',onConfirm:()=>{localStorage.removeItem(STORE);data=structuredClone(defaults);save();go('home');toast('Demo Data Reset হয়েছে।');}});}
  else if(a==='quiz'){const correct=Number(b.dataset.answer)===0;if(correct)reward('Quiz Reward',10);else save();render();toast(correct?'সঠিক উত্তর! ১০ Coin যোগ হয়েছে।':'ভুল উত্তর। আবার চেষ্টা করুন।',correct?'success':'error');}
  else if(a==='admin-access'){openModal({title:'Admin Access',body:'Demo Admin PIN লিখে আলাদা Admin Panel খুলুন।',label:'Admin PIN',type:'password',confirmLabel:'Unlock',onConfirm:pin=>{if(pin==='246810'){adminUnlocked=true;go('admin');toast('Admin Panel unlocked');}else toast('ভুল Admin PIN','error');}});}
  else if(a==='admin-logout'){adminUnlocked=false;go('home');toast('Admin Panel locked');}
  else if(a==='telegram-send-one'){dismissKeyboard(); await sendAdminTelegram('send',b);}
  else if(a==='telegram-broadcast'){dismissKeyboard();await sendAdminTelegram('broadcast',b);}
  else if(a==='admin-save-features'){const keys=['tasks','games','bonus','referral','quiz','premium','wallet','leaderboard','telegram'];const features=Object.fromEntries(keys.map(k=>[k,!!$('#adm-feature-'+k)?.checked]));const taskReward=Number($('#adm-task-reward')?.value),bonusReward=Number($('#adm-bonus-reward')?.value),spinCost=Number($('#adm-spin-cost')?.value),spinMaxReward=Number($('#adm-spin-max')?.value);if([taskReward,bonusReward,spinCost,spinMaxReward].some(v=>!Number.isFinite(v)||v<0))return toast('সঠিক reward settings দিন','error');data.adminSettings={...data.adminSettings,features,taskReward,bonusReward,spinCost,spinMaxReward};save();render();toast('সব feature controls saved');}
  else if(a==='admin-save-mining'){if(['active','paused'].includes(miningStatus()))return toast('চলমান Mining শেষ/Claim করার পর Configuration পরিবর্তন করুন','error');const rate=Number($('#adm-rate')?.value),hours=Number($('#adm-hours')?.value),limit=Number($('#adm-limit')?.value),reset=Number($('#adm-reset')?.value);if(!(rate>0&&hours>=1&&hours<=168&&limit>=1&&limit<=20))return toast('সঠিক Mining Configuration দিন','error');data.adminSettings={...data.adminSettings,miningRate:rate,sessionHours:hours,dailyLimit:limit,resetDay:reset};save();RATE_PER_HOUR=rate;SESSION_HOURS=hours;render();toast('Mining settings saved');}
  else if(a==='admin-add-coins'||a==='admin-remove-coins'){const amount=Number($('#adm-adjust')?.value);if(!(amount>0&&amount<=100000000))return toast('সঠিক Coin Amount দিন','error');if(a==='admin-remove-coins'&&amount>data.balance)return toast('Balance-এর চেয়ে বেশি Deduct করা যাবে না','error');if(a==='admin-add-coins'){data.balance+=amount;data.earned+=amount;addTx('Admin Adjustment',amount);}else{data.balance-=amount;addTx('Admin Deduction',-amount);}save();render();toast('Wallet updated');}
  else if(a==='admin-save-announcement'){const msg=$('#adm-announcement')?.value.trim();if(!msg)return toast('Announcement লিখুন','error');data.adminSettings.announcement=msg;save();render();toast('Announcement saved');}
  else if(a==='premium')toast('Premium Payment Gateway সংযুক্ত করা হয়নি।','error');
 }));
}
window.visualViewport?.addEventListener('resize',()=>{const open=window.innerHeight-window.visualViewport.height>140;document.body.classList.toggle('keyboard-open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
window.addEventListener('popstate',()=>{view=location.pathname.replace(/^\/+/, '')||'home';if(!routes.includes(view))view='home';render();});
render();
registerTelegramUser();
syncRealState();
setInterval(()=>{
 const status=miningStatus();
 if(status!==lastMiningStatus){
  lastMiningStatus=status;
  save();
  if(status==='claimable')toast('Mining Session শেষ! আপনার Reward Claim করুন।');
  render();
  return;
 }
 if(view==='home'||view==='mining')updateLiveMining();
},1000);
setTimeout(()=>$('.boot-screen')?.classList.add('is-hidden'),450);
