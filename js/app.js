import { getState, subscribe, toggleTonConnect, toggleSound, haptic } from './state.js';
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

function updateTopBar(s) {
  const avatarEl = document.getElementById('top-avatar');
  const starsEl = document.getElementById('top-stars');
  const tonEl = document.getElementById('top-ton');
  const tonBtn = document.getElementById('ton-connect-btn');
  const tonLabel = document.getElementById('ton-connect-label');

  if (avatarEl) {
    avatarEl.innerHTML = s.user.photoUrl
      ? `<img src="${s.user.photoUrl}" alt="${s.user.name}" />`
      : s.user.initials;
  }
  if (starsEl) starsEl.textContent = s.stars.toLocaleString('ru-RU');
  if (tonEl) tonEl.textContent = s.ton > 0 ? `${s.ton.toFixed(2)}◈` : '';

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
