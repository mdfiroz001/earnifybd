import './styles.css';

const routeView = window.location.pathname.replace(/^\//, '') || 'home';
const supportedViews = new Set(['home', 'tasks', 'mining', 'games', 'wallet', 'leaderboard', 'profile', 'bonus']);

const state = {
  view: supportedViews.has(routeView) ? routeView : 'home',
  balance: 1250.5,
  today: 125.5,
  mining: { active: true, remaining: 2 * 3600 + 45 * 60 + 30, total: 7 * 3600 + 50 * 60 },
  copied: false,
};

const iconPaths = {
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  chart: '<path d="M4 19V9"/><path d="M10 19V5"/><path d="M16 19v-7"/><path d="M22 19H2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 6H3v2a4 4 0 0 0 4 4M17 6h4v2a4 4 0 0 1-4 4"/>',
  arrow: '<path d="m5 12 14 0M13 6l6 6-6 6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  zap: '<path d="m13 2-9 12h7l-1 8 9-12h-7Z"/>',
  gift: '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7H7.5a2.5 2.5 0 1 1 2.5-2.5C10 6 12 7 12 7ZM12 7h4.5A2.5 2.5 0 1 0 14 4.5C14 6 12 7 12 7Z"/>',
  game: '<path d="M6 11h4M8 9v4M15 10h.01M18 13h.01"/><path d="M7.3 7h9.4a4 4 0 0 1 3.8 5.25l-1.1 3.3a2 2 0 0 1-3.5.55l-1.4-1.8h-4.9l-1.4 1.8a2 2 0 0 1-3.5-.55l-1.1-3.3A4 4 0 0 1 7.3 7Z"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21v-7h6v7"/>',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6"/><path d="M16 14h.01"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/>',
  tasks: '<path d="M9 5h6M8 3h8a1 1 0 0 1 1 1v2H7V4a1 1 0 0 1 1-1Z"/><path d="M6 6H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-2"/><path d="m8 13 2 2 5-5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  spark: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7Z"/>',
};

function icon(name, size = 18, stroke = 1.9) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.spark}</svg>`;
}

function formatMoney(value) {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatTime(seconds) {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((safe % 3600) / 60).toString().padStart(2, '0');
  const secs = Math.floor(safe % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}:${secs}`;
}

function progress() {
  return Math.max(0, Math.min(100, Math.round((1 - state.mining.remaining / state.mining.total) * 100)));
}

function header() {
  return `
    <header class="topbar">
      <div class="brand-lockup">
        <div class="logo-badge" aria-label="Earnify BD logo"><span>E</span></div>
        <div class="wordmark"><strong>EARNIFY BD</strong><small>EARN • PLAY • GROW</small></div>
      </div>
      <div class="top-actions">
        <button class="icon-button" data-action="notifications" aria-label="Notifications">${icon('bell', 20)}<span class="notification-dot"></span></button>
        <button class="icon-button" data-action="telegram" aria-label="Open Telegram">${icon('send', 20)}</button>
      </div>
    </header>`;
}

function greeting() {
  return `
    <section class="greeting-row">
      <div class="greeting-copy">
        <span class="eyebrow">শুভ সকাল, Firoz</span>
        <h1>আজকের ছোট জয়গুলো <em>জমুক</em></h1>
        <p>Earn • Play • Grow — আপনার প্রতিটি অ্যাকশন মূল্যবান</p>
      </div>
      <div class="avatar" aria-label="Firoz profile">F</div>
    </section>`;
}

function walletHero() {
  return `
    <section class="hero-grid">
      <article class="wallet-card">
        <div class="wallet-top">
          <div><h2>Your Wallet Balance <span class="verified">${icon('check', 14, 2.8)}</span></h2><p>Virtual rewards • Updated just now</p></div>
          <div class="coin-orbit" aria-hidden="true">E</div>
        </div>
        <div class="balance"><strong>${formatMoney(state.balance)}</strong><span>EARNIFY Coin</span></div>
        <div class="wallet-bottom"><span class="ghost-caption">Available to use in app</span><button class="outline-action" data-action="withdraw">${icon('wallet', 15)} Withdraw ${icon('arrow', 15)}</button></div>
      </article>
      <div class="stats-grid">
        <article class="stat-card"><div class="stat-icon green">${icon('chart', 21)}</div><div class="stat-copy"><p>আজকের আয়</p><strong>+${formatMoney(state.today)}</strong><small>↑ 12.4% today</small></div></article>
        <article class="stat-card"><div class="stat-icon">${icon('users', 21)}</div><div class="stat-copy"><p>মোট রেফারেল</p><strong>48</strong><small>+3 this week</small></div></article>
        <article class="stat-card"><div class="stat-icon gold">${icon('trophy', 21)}</div><div class="stat-copy"><p>আপনার র‍্যাঙ্ক</p><strong>#12</strong><small>↑ 4 places</small></div></article>
      </div>
    </section>`;
}

function miningCard() {
  const percent = progress();
  return `
    <section class="section">
      <div class="section-head"><div><h2>Virtual Mining</h2><p>Virtual coin reward system — no real crypto mining</p></div><button class="text-button" data-view="mining">View details ${icon('arrow', 13)}</button></div>
      <article class="mining-card">
        <div class="mining-layout">
          <div class="fan-stage"><div class="fan ${state.mining.active ? 'is-active' : ''}" aria-label="Mining fan"><div class="blades"></div><div class="fan-core">E</div></div></div>
          <div class="mining-copy">
            <div class="live-pill ${state.mining.active ? '' : 'is-paused'}">${state.mining.active ? 'MINING ACTIVE' : 'MINING PAUSED'}</div>
            <h3>${formatTime(state.mining.remaining)}</h3><div class="timer-label">Remaining session time</div>
            <div class="progress-row"><div class="progress-track"><span style="width:${percent}%"></span></div><strong>${percent}%</strong></div>
            <div class="mining-meta"><div class="meta-chip">${icon('zap', 15)} +10 Coins/Hr</div><div class="meta-chip">${icon('clock', 15)} 12 Hours</div></div>
            <button class="primary-action ${state.mining.active ? '' : 'is-paused'}" data-action="toggle-mining">${state.mining.active ? icon('pause', 19) + ' Pause Mining' : icon('play', 19) + ' Resume Mining'}</button>
          </div>
        </div>
      </article>
    </section>`;
}

function quickActions() {
  const cards = [
    ['tasks', 'tasks', 'Tasks', 'Complete & Earn'],
    ['game', 'games', 'Games', 'Play & Win'],
    ['gift', 'bonus', 'Daily Bonus', 'Claim Now'],
    ['trophy', 'leaderboard', 'Leaderboard', 'Top Players'],
  ];
  return `
    <section class="section"><div class="section-head"><div><h2>Quick actions</h2><p>এক ট্যাপে আপনার earning বাড়ান</p></div></div>
      <div class="quick-grid">${cards.map(([iconName, view, title, caption]) => `<button class="quick-card" data-view="${view}"><span class="quick-top"><span class="quick-icon">${icon(iconName, 21)}</span><span class="chevron">${icon('arrow', 16)}</span></span><span><strong>${title}</strong><p>${caption}</p></span></button>`).join('')}</div>
    </section>`;
}

function leaderboard() {
  return `
    <section class="section"><div class="section-head"><div><h2>Leaderboard</h2><p>এই সপ্তাহের top players</p></div><button class="text-button" data-view="leaderboard">See all ${icon('arrow', 13)}</button></div>
      <article class="leaderboard-card">
        <div class="leaderboard-head"><div class="leaderboard-title"><div class="trophy-mark">${icon('trophy', 19)}</div><div><h2>Daily leaderboard</h2><p>Top 3 winners</p></div></div><span class="reset-pill">${icon('clock', 11)} Ends in 23h 12m</span></div>
        <div class="podium">
          <div class="podium-person"><div class="podium-avatar" data-rank="2">R</div><strong>Raihan</strong><span>720 coins</span></div>
          <div class="podium-person"><div class="podium-avatar" data-rank="1">F</div><strong>Fahim</strong><span>1,250 coins</span></div>
          <div class="podium-person"><div class="podium-avatar" data-rank="3">N</div><strong>Nusrat</strong><span>610 coins</span></div>
        </div>
      </article>
    </section>`;
}

function homeView() {
  return `${greeting()}${walletHero()}${miningCard()}${quickActions()}${leaderboard()}`;
}

function genericView(view) {
  const content = {
    tasks: { label: 'Earn more', title: 'Tasks & Rewards', copy: 'ছোট ছোট কাজ সম্পন্ন করে আপনার ব্যালেন্স বাড়ান।', icon: 'tasks', rows: [['Join our community', 'Social task • 50 coins', '+50'], ['Daily check-in', 'Daily task • 25 coins', '+25'], ['Share with a friend', 'Referral task • 100 coins', '+100']] },
    games: { label: 'Play to earn', title: 'Games', copy: 'মজার গেম খেলুন, skill দেখান, virtual coin জিতুন।', icon: 'game', rows: [['Spin & Win', 'Lucky wheel • 1 play left', 'Play'], ['Lucky Box', 'Open your reward box', 'Open'], ['Memory Match', 'Beat your best score', 'Play']] },
    wallet: { label: 'Your rewards', title: 'Wallet', copy: 'আপনার virtual coin activity এক জায়গায় দেখুন।', icon: 'wallet', rows: [['Available balance', 'Ready to use', `${formatMoney(state.balance)}`], ['Pending rewards', 'Processing', '48.50'], ['Total earned', 'All-time rewards', '8,945.00']] },
    leaderboard: { label: 'Compete & grow', title: 'Leaderboard', copy: 'সপ্তাহের সেরা earners-এর সাথে আপনার অগ্রগতি মিলিয়ে দেখুন।', icon: 'trophy', rows: [['#12  Firoz', 'You • 1,250 coins', 'Current'], ['#11  Jannat', '1,304 coins', '+54'], ['#10  Arif', '1,410 coins', '+160']] },
    profile: { label: 'Your account', title: 'Profile', copy: 'Telegram account details এবং personal progress.', icon: 'user', rows: [['Firoz Hasan', '@firoz_earnify', 'Edit'], ['Referral code', 'EARN-FIROZ-48', 'Copy'], ['Account status', 'Verified member', 'Active']] },
    mining: { label: 'Virtual rewards', title: 'Mining control', copy: 'Virtual coin accumulation server-side integration-এর জন্য প্রস্তুত।', icon: 'zap', rows: [['Current rate', 'Standard plan', '+10 / hr'], ['Session status', state.mining.active ? 'Active now' : 'Paused', state.mining.active ? 'Live' : 'Resume'], ['Daily limit', 'One session per day', '12 hrs']] },
    bonus: { label: 'Keep your streak', title: 'Daily Bonus', copy: 'প্রতিদিন ফিরে এসে আপনার streak ধরে রাখুন।', icon: 'gift', rows: [['Day 04 reward', 'Claim today', '+75'], ['Current streak', 'Keep it going', '4 days'], ['Next milestone', 'Unlock in 3 days', 'Day 07']] },
  }[view] || null;
  if (!content) return homeView();
  return `<section class="section"><div class="view-card"><span class="eyebrow">${content.label}</span><h2>${content.title}</h2><p>${content.copy}</p>${view === 'profile' ? '<div class="profile-panel"><div class="avatar">F</div><div><h3>Firoz Hasan</h3><p>Telegram member • Joined March 2026</p></div></div>' : ''}<div class="task-list">${content.rows.map(([title, detail, action]) => `<div class="list-row"><div class="list-leading"><div class="list-icon">${icon(content.icon, 20)}</div><div class="list-copy"><strong>${title}</strong><span>${detail}</span></div></div><button class="reward-tag" data-action="row-action">${action}</button></div>`).join('')}</div></div></section>`;
}

function nav() {
  const items = [['home', 'home', 'Home'], ['tasks', 'tasks', 'Tasks'], ['mining', 'zap', 'Mining'], ['games', 'game', 'Games'], ['wallet', 'wallet', 'Wallet']];
  return `<nav class="bottom-nav" aria-label="Primary navigation">${items.map(([view, iconName, label]) => `<button class="nav-item ${state.view === view ? 'active' : ''}" data-view="${view}" aria-current="${state.view === view ? 'page' : 'false'}">${icon(iconName, 20)}<span>${label}</span></button>`).join('')}</nav>`;
}

function render() {
  const root = document.querySelector('#app');
  const content = state.view === 'home' ? homeView() : genericView(state.view);
  root.innerHTML = `<main class="dashboard">${header()}${content}${nav()}</main>`;
  bindInteractions();
}

function toast(message, type = 'success') {
  const region = document.querySelector('#toast-region');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'success' ? 'check' : 'spark', 17)}<span>${message}</span>`;
  region.appendChild(el);
  window.setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; window.setTimeout(() => el.remove(), 240); }, 2600);
}

function bindInteractions() {
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      state.view = button.dataset.view;
      history.replaceState({}, '', state.view === 'home' ? '/' : `/${state.view}`);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  document.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.action;
      if (action === 'toggle-mining') {
        state.mining.active = !state.mining.active;
        toast(state.mining.active ? 'Mining আবার চালু হয়েছে — আপনার coins জমছে।' : 'Mining pause করা হয়েছে।');
        render();
      } else if (action === 'notifications') {
        toast('আপনার ৩টি নতুন notification আছে।');
      } else if (action === 'telegram') {
        toast('Telegram Mini App connection ready for setup.');
      } else if (action === 'withdraw') {
        toast('Withdraw flow backend integration-এর জন্য প্রস্তুত হচ্ছে।');
      } else if (action === 'row-action') {
        toast('এই action-এর server-side verification শীঘ্রই যুক্ত হবে।');
      }
    });
  });
}

setInterval(() => {
  if (state.mining.active && state.mining.remaining > 0) {
    state.mining.remaining -= 1;
    if (state.view === 'home' || state.view === 'mining') render();
  }
}, 1000);

render();
window.setTimeout(() => document.querySelector('.boot-screen')?.classList.add('is-hidden'), 550);
