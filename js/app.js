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
} from './state.js?v=20261220h';
import { setSoundEnabled } from './sound.js?v=20261220h';
import { mountGame, cleanupActiveGame } from './games.js?v=20261220h';
import { renderSports, cleanupSports } from './sports.js?v=20261220h';
import { initSnow } from './snow.js?v=20261220h';
import { openAdminAuthModal, applyAdminUiEffects, subscribeAdmin } from './admin.js?v=20261220h';
import {
  renderHub,
  renderCases,
  renderInventory,
  renderEarn,
  renderLeaders,
  renderProfile,
  openCashierModal,
  initLiveChat
} from './views.js?v=20261220h';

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
  stars: `<img src="assets/currencies/star.svg" alt="★" class="cur-img-ico" />`,
  gram: `<img src="assets/currencies/gram.png" alt="GRAM" class="cur-img-ico" />`,
  ton: `<img src="assets/currencies/ton.svg" alt="TON" class="cur-img-ico" />`,
  usdt: `<img src="assets/currencies/usdt.svg" alt="USDT" class="cur-img-ico" />`
};

const CUR_META = [
  { id: 'stars', label: 'Звёзды', sub: 'Telegram Stars', unit: '★' },
  { id: 'gram', label: 'GRAM', sub: 'бывш. Toncoin', unit: 'GRAM' },
  { id: 'ton', label: 'TON', sub: '1:1 с GRAM', unit: 'TON' },
  { id: 'usdt', label: 'USDT', sub: 'Tether USD', unit: 'USDT' }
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
            <span class="bal-menu-txt">
              <span class="bal-menu-name">${c.label}</span>
              <span class="bal-menu-sub">${c.sub}</span>
            </span>
          </span>
          <strong class="bal-menu-val">${disp}</strong>
        </button>
      `;
    }).join('')}
    <div class="bal-menu-foot">
      ${rates.live ? 'CoinGecko онлайн' : 'Базовый курс'} • 1 GRAM ≈ $${rates.tonUsd.toFixed(2)} • 1 ★ ≈ $${rates.starUsd}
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
  applyAdminUiEffects();
  subscribeAdmin(() => {
    updateTopBar(getState());
    applyAdminUiEffects();
  });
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

  let logoTaps = [];
  document.getElementById('brand-home-btn')?.addEventListener('click', () => {
    const now = Date.now();
    logoTaps = logoTaps.filter((t) => now - t < 5000);
    logoTaps.push(now);
    if (logoTaps.length >= 10) {
      logoTaps = [];
      haptic('heavy');
      openAdminAuthModal(() => navigate(currentTab, currentGame));
      return;
    }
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
