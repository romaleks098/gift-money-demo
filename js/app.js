import {
  getState,
  subscribe,
  toggleTonConnect,
  toggleSound,
  setDisplayCurrency,
  getFxRates,
  refreshFxRates,
  formatBalanceInCurrency,
  haptic
} from './state.js';
import { setSoundEnabled } from './sound.js';
import { mountGame, cleanupActiveGame } from './games.js';
import { renderSports, cleanupSports } from './sports.js';
import { initSnow } from './snow.js';
import {
  renderHub,
  renderCases,
  renderInventory,
  renderEarn,
  renderLeaders,
  renderProfile,
  openCashierModal,
  initLiveChat
} from './views.js';

let currentTab = 'hub';
let currentGame = null;

function initTelegram() {
  const tg = window.Telegram?.WebApp;
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    tg.disableVerticalSwipes?.();
    tg.setHeaderColor('#0F1221');
    tg.setBackgroundColor('#0F1221');
    tg.BackButton?.onClick?.(() => {
      if (currentGame || currentTab !== 'hub') {
        navigate('hub');
      }
    });
  } catch {
    // Ignore unsupported Telegram WebApp methods
  }
}

function syncTelegramBackButton() {
  const tg = window.Telegram?.WebApp;
  if (!tg?.BackButton) return;
  try {
    if (currentGame || currentTab !== 'hub') {
      tg.BackButton.show();
    } else {
      tg.BackButton.hide();
    }
  } catch {
    // Ignore unsupported Telegram BackButton methods
  }
}

function updateSoundButton(enabled) {
  const btn = document.getElementById('sound-toggle-btn');
  if (!btn) return;
  const onIco = btn.querySelector('.sound-ico-on');
  const offIco = btn.querySelector('.sound-ico-off');
  const active = enabled !== false;
  btn.classList.toggle('muted-off', !active);
  if (onIco) onIco.style.display = active ? 'block' : 'none';
  if (offIco) offIco.style.display = active ? 'none' : 'block';
}

const CUR_ICONS = {
  stars: `<svg viewBox="0 0 64 64" fill="none"><defs><linearGradient id="tbStarO" x1="16" y1="8" x2="48" y2="58" gradientUnits="userSpaceOnUse"><stop stop-color="#FFE048"/><stop offset="0.55" stop-color="#FFB31A"/><stop offset="1" stop-color="#F57C00"/></linearGradient></defs><path d="M32 6.5c2.2 0 4.2 1.2 5.2 3.2l5.8 11.7c.8 1.6 2.3 2.7 4 2.9l12.9 1.9c2.2.3 4 1.8 4.7 3.9.7 2.1.1 4.4-1.5 5.9l-9.3 9.1c-1.3 1.2-1.8 3-1.5 4.7l2.2 12.8c.4 2.2-.5 4.4-2.3 5.7-1.8 1.3-4.2 1.5-6.1.4L34.6 58.6a5.8 5.8 0 0 0-5.4 0L17.9 64.7c-2 1-4.3.9-6.1-.4-1.8-1.3-2.7-3.5-2.3-5.7l2.2-12.8c.3-1.7-.3-3.5-1.5-4.7l-9.3-9.1c-1.6-1.5-2.2-3.8-1.5-5.9.7-2.1 2.5-3.6 4.7-3.9L17 24.3c1.7-.3 3.2-1.3 4-2.9l5.8-11.7c1-2 3-3.2 5.2-3.2z" transform="translate(0 -3) scale(1 0.94)" fill="url(#tbStarO)" stroke="#E57A00" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  ton: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="11" fill="#0098EA"/><path d="M12 5.5 6.3 10.6 12 18.8l5.7-8.2L12 5.5z" fill="#fff"/></svg>`,
  gram: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="11" fill="url(#grGrad)"/><path d="M12 5.5 6.5 11.4 12 18.5l5.5-7.1L12 5.5Zm0 2.7 3 3.2-3 3.9-3-3.9 3-3.2Z" fill="#0B1220"/><defs><linearGradient id="grGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stop-color="#38BDF8"/><stop offset="1" stop-color="#FACC15"/></linearGradient></defs></svg>`,
  usdt: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="11" fill="#26A17B"/><path d="M7.5 7.2h9v2h-3.4v1.7c2.4.15 4.1.68 4.1 1.32 0 .64-1.7 1.17-4.1 1.32V17h-2.2v-3.46c-2.4-.15-4.1-.68-4.1-1.32 0-.64 1.7-1.17 4.1-1.32V9.2H7.5v-2Zm4.5 5.45c1.85 0 3.35-.24 3.35-.43 0-.19-1.5-.43-3.35-.43s-3.35.24-3.35.43c0 .19 1.5.43 3.35.43Z" fill="#fff"/></svg>`
};

const CUR_META = [
  { id: 'stars', label: 'Звёзды', unit: '★' },
  { id: 'ton', label: 'TON', unit: 'TON' },
  { id: 'gram', label: 'GRAM', unit: 'GRAM' },
  { id: 'usdt', label: 'USDT', unit: 'USDT' }
];

function renderBalanceMenu(s) {
  const menu = document.getElementById('bal-currency-menu');
  if (!menu) return;
  const active = s.displayCurrency || 'stars';
  const rates = getFxRates();
  menu.innerHTML = `
    <div class="bal-menu-head">Отображать баланс в:</div>
    ${CUR_META.map((c) => {
      const val = formatBalanceInCurrency(s.stars, c.id);
      const disp = c.id === 'usdt' ? `$${val}` : `${val} ${c.unit}`;
      return `
        <button type="button" class="bal-menu-item ${active === c.id ? 'active' : ''}" data-cur="${c.id}" role="menuitemradio" aria-checked="${active === c.id}">
          <span class="bal-menu-left">
            <span class="bal-menu-ico">${CUR_ICONS[c.id]}</span>
            <span class="bal-menu-name">${c.label}</span>
          </span>
          <strong class="bal-menu-val">${disp}</strong>
        </button>
      `;
    }).join('')}
    <div class="bal-menu-foot">
      ${rates.live ? 'Курсы онлайн • CoinGecko' : 'Ориентировочный курс'} • 1 ★ ≈ $${rates.starUsd}
    </div>
  `;
  menu.querySelectorAll('.bal-menu-item').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDisplayCurrency(btn.dataset.cur);
      closeBalanceMenu();
    });
  });
}

function closeBalanceMenu() {
  const menu = document.getElementById('bal-currency-menu');
  const btn = document.getElementById('bal-switch-btn');
  if (menu) {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
  }
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function updateTopBar(s) {
  const avatarEl = document.getElementById('top-avatar');
  const starsEl = document.getElementById('top-stars');
  const icoEl = document.getElementById('bal-cur-ico');
  const unitEl = document.getElementById('bal-cur-unit');
  const tonEl = document.getElementById('top-ton');
  const tonBtn = document.getElementById('ton-connect-btn');
  const tonLabel = document.getElementById('ton-connect-label');

  const cur = s.displayCurrency || 'stars';
  if (icoEl) icoEl.innerHTML = CUR_ICONS[cur] || CUR_ICONS.stars;
  if (starsEl) {
    const formatted = formatBalanceInCurrency(s.stars, cur);
    starsEl.textContent = cur === 'usdt' ? `$${formatted}` : formatted;
  }
  if (unitEl) {
    unitEl.textContent = cur === 'stars' || cur === 'usdt' ? '' : cur.toUpperCase();
  }
  renderBalanceMenu(s);

  if (avatarEl) {
    avatarEl.innerHTML = s.user.photoUrl
      ? `<img src="${s.user.photoUrl}" alt="${s.user.name}" />`
      : s.user.initials;
  }
  if (tonEl) tonEl.textContent = cur === 'stars' && s.ton > 0 ? `${s.ton.toFixed(2)}◈` : '';

  if (tonBtn && tonLabel) {
    tonBtn.classList.toggle('connected', s.tonConnected);
    tonLabel.textContent = s.tonConnected ? s.tonAddress : 'TON';
  }

  updateSoundButton(s.soundEnabled);
}

function updateNavActive() {
  const gameBtn = document.getElementById('nav-hub');
  if (gameBtn) {
    gameBtn.classList.toggle('active', currentTab === 'hub');
  }
  document.querySelectorAll('.dock-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab && !currentGame);
  });
  document.querySelectorAll('.top-nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab && !currentGame);
  });
}

function navigate(tab, gameId = null, opts = {}) {
  if (gameId === 'sports') {
    tab = 'sports';
    gameId = null;
  }
  currentTab = tab;
  currentGame = gameId;
  document.body.classList.toggle('in-game', Boolean(currentGame));
  cleanupActiveGame();
  cleanupSports();
  updateNavActive();
  syncTelegramBackButton();

  const viewRoot = document.getElementById('app-view');
  if (!viewRoot) return;

  if (gameId) {
    mountGame(gameId, viewRoot, () => navigate('hub'), opts);
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  switch (tab) {
    case 'sports':
      renderSports(viewRoot);
      break;
    case 'cases':
      renderCases(viewRoot, (gid) => navigate('hub', gid));
      break;
    case 'inventory':
      renderInventory(
        viewRoot,
        () => navigate('cases'),
        (preselectUid) => navigate('hub', 'upgrade', { preselectUid })
      );
      break;
    case 'earn':
      renderEarn(viewRoot, (nextTab) => navigate(nextTab));
      break;
    case 'leaders':
      renderLeaders(viewRoot);
      break;
    case 'profile':
      renderProfile(viewRoot, (nextTab) => navigate(nextTab));
      break;
    case 'hub':
    default:
      renderHub(
        viewRoot,
        (gid) => navigate('hub', gid),
        (nextTab) => navigate(nextTab)
      );
      break;
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

document.addEventListener('DOMContentLoaded', () => {
  initTelegram();
  const initS = getState();
  setSoundEnabled(initS.soundEnabled !== false);
  updateTopBar(initS);
  subscribe(updateTopBar);

  initLiveChat();
  initSnow();
  refreshFxRates();

  document.getElementById('bal-switch-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const menu = document.getElementById('bal-currency-menu');
    const btn = document.getElementById('bal-switch-btn');
    if (!menu) return;
    const isOpen = menu.classList.toggle('open');
    menu.setAttribute('aria-hidden', String(!isOpen));
    if (btn) btn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) renderBalanceMenu(getState());
  });

  document.addEventListener('click', (e) => {
    const wrap = document.getElementById('balance-pill-wrap');
    if (wrap && !wrap.contains(e.target)) closeBalanceMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeBalanceMenu();
  });

  document.getElementById('sound-toggle-btn')?.addEventListener('click', () => {
    const on = toggleSound();
    updateSoundButton(on);
    haptic('light');
  });

  document.getElementById('nav-hub')?.addEventListener('click', () => {
    haptic('light');
    navigate('hub');
  });

  document.getElementById('brand-home-btn')?.addEventListener('click', () => {
    navigate('hub');
  });

  document.getElementById('top-user-btn')?.addEventListener('click', () => {
    navigate('profile');
  });

  document.getElementById('top-deposit-btn')?.addEventListener('click', () => {
    haptic('light');
    openCashierModal('deposit');
  });

  document.getElementById('top-withdraw-btn')?.addEventListener('click', () => {
    haptic('light');
    openCashierModal('withdraw');
  });

  document.getElementById('ton-connect-btn')?.addEventListener('click', () => {
    toggleTonConnect();
  });

  document.querySelectorAll('.dock-item, .top-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('light');
      navigate(btn.dataset.tab);
    });
  });

  navigate('hub');
});
