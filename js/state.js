import { getGiftById } from './catalog.js?v=20261220h';
import { playSound, setSoundEnabled } from './sound.js?v=20261220h';
import { getAdminConfig } from './admin.js?v=20261220h';

const STORAGE_KEY = 'gift_money_state_v1';
export const TON_RATE = 180;
export const FREE_CASE_REQUIRED_REFS = 5;
export const STAR_USD = 0.015; // ~$0.015 per Telegram Star

const RATES_CACHE_KEY = 'gm_fx_rates_v2';
let fxRates = {
  starUsd: STAR_USD,
  tonUsd: 0.76,   // Gram (prev. Toncoin) — official 1:1 rebrand in 2026
  gramUsd: 0.76,
  usdtUsd: 1.0,
  live: false
};

try {
  const cached = JSON.parse(sessionStorage.getItem(RATES_CACHE_KEY) || 'null');
  if (cached && Date.now() - (cached.ts || 0) < 300000 && cached.tonUsd > 0) {
    fxRates = {
      ...fxRates,
      tonUsd: cached.tonUsd,
      gramUsd: cached.tonUsd,
      usdtUsd: cached.usdtUsd || 1.0,
      live: true
    };
  }
} catch {
  // ignore sessionStorage errors
}

export function getFxRates() {
  const adm = getAdminConfig();
  const starUsd = Number(adm.starUsd) > 0 ? Number(adm.starUsd) : STAR_USD;
  const tonOv = Number(adm.tonUsdOverride) > 0 ? Number(adm.tonUsdOverride) : 0;
  return {
    ...fxRates,
    starUsd,
    tonUsd: tonOv || fxRates.tonUsd,
    gramUsd: tonOv || fxRates.gramUsd
  };
}

export async function refreshFxRates() {
  try {
    // Official CoinGecko id 'the-open-network' = Gram (prev. Toncoin, 1:1 rebrand)
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=the-open-network,tether&vs_currencies=usd');
    if (!res.ok) return fxRates;
    const data = await res.json();
    const tonUsd = Number(data?.['the-open-network']?.usd);
    const usdtUsd = Number(data?.tether?.usd) || 1.0;
    if (tonUsd > 0) {
      fxRates = { ...fxRates, tonUsd, gramUsd: tonUsd, usdtUsd, live: true };
      try {
        sessionStorage.setItem(RATES_CACHE_KEY, JSON.stringify({ tonUsd, usdtUsd, ts: Date.now() }));
      } catch {
        // ignore
      }
      listeners.forEach((fn) => fn(state));
    }
  } catch {
    // keep fallback rates
  }
  return fxRates;
}

export function formatBalanceInCurrency(stars, cur) {
  const rates = getFxRates();
  const usd = (Number(stars) || 0) * rates.starUsd;
  switch (cur) {
    case 'ton':
    case 'gram': {
      const rate = cur === 'gram' ? rates.gramUsd : rates.tonUsd;
      const v = usd / rate;
      return v >= 100 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toFixed(3);
    }
    case 'usdt': {
      const v = usd / (rates.usdtUsd || 1);
      return v >= 100 ? v.toFixed(1) : v.toFixed(2);
    }
    case 'stars':
    default:
      return Math.round(Number(stars) || 0).toLocaleString('ru-RU');
  }
}

const defaultState = () => {
  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
  const fullName = tgUser
    ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ')
    : 'Семён';
  const initials =
    fullName
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'GM';

  return {
    user: {
      id: tgUser?.id || 777001,
      name: fullName,
      username: tgUser?.username || 'giftmoney_user',
      photoUrl: tgUser?.photo_url || '',
      initials
    },
    stars: 250,
    ton: 0.0,
    xp: 35,
    level: 1,
    gamesPlayed: 0,
    totalWon: 0,
    soundEnabled: true,
    betCurrency: 'stars',
    displayCurrency: 'stars',
    betHistory: [],
    withdrawals: [],
    inventory: [
      { uid: 'init_1', giftId: 'money_pot', acquiredAt: Date.now() }
    ],
    history: [
      { id: 'h1', text: 'Приветственный бонус GIFT MONEY', delta: '+250 ★', ts: Date.now() }
    ],
    completedTasks: [],
    usedPromos: [],
    dailyStreak: 0,
    lastDailyAt: 0,
    lastFreeCaseAt: 0,
    freeCaseCooldowns: {},
    referrals: {
      qualifiedCount: 0,
      invited: []
    },
    sportsBets: [],
    tonConnected: false,
    tonAddress: '',
    farming: {
      pending: 0,
      perSec: 0.2,
      tapPower: 1,
      upgradeLvl: 1,
      energy: 100,
      maxEnergy: 100,
      energyLvl: 1,
      passiveLvl: 1,
      tapLvl: 1,
      turboUntil: 0,
      lastTick: Date.now()
    }
  };
};

let state = loadState();
setSoundEnabled(state.soundEnabled !== false);
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      user: { ...base.user, ...(parsed.user || {}) },
      farming: { ...base.farming, ...(parsed.farming || {}) },
      betHistory: Array.isArray(parsed.betHistory) ? parsed.betHistory : [],
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : [],
      freeCaseCooldowns: parsed.freeCaseCooldowns && typeof parsed.freeCaseCooldowns === 'object' ? parsed.freeCaseCooldowns : {},
      referrals: {
        qualifiedCount: Math.max(0, Number(parsed.referrals?.qualifiedCount) || 0),
        invited: Array.isArray(parsed.referrals?.invited) ? parsed.referrals.invited : []
      },
      sportsBets: Array.isArray(parsed.sportsBets) ? parsed.sportsBets : [],
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : base.inventory,
      history: Array.isArray(parsed.history) ? parsed.history : base.history,
      completedTasks: Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [],
      usedPromos: Array.isArray(parsed.usedPromos) ? parsed.usedPromos : []
    };
  } catch {
    return defaultState();
  }
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function toggleSound() {
  state.soundEnabled = !(state.soundEnabled !== false);
  setSoundEnabled(state.soundEnabled);
  if (state.soundEnabled) playSound('click');
  saveState();
  return state.soundEnabled;
}

export function setBetCurrency(cur) {
  state.betCurrency = cur === 'ton' ? 'ton' : 'stars';
  playSound('click');
  saveState();
}

export function setDisplayCurrency(cur) {
  const allowed = ['stars', 'ton', 'gram', 'usdt'];
  state.displayCurrency = allowed.includes(cur) ? cur : 'stars';
  playSound('click');
  haptic('light');
  saveState();
}

export function haptic(type = 'light') {
  try {
    const hf = window.Telegram?.WebApp?.HapticFeedback;
    if (!hf) return;
    if (type === 'success' || type === 'error' || type === 'warning') {
      hf.notificationOccurred(type);
    } else {
      hf.impactOccurred(type);
    }
  } catch {
    // Ignore outside Telegram
  }
}

export function showToast(msg, variant = 'ok') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${variant === 'error' ? 'error' : ''}`;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2600);
}

export function addHistory(text, delta = '') {
  state.history.unshift({
    id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    text,
    delta,
    ts: Date.now()
  });
  if (state.history.length > 40) state.history.length = 40;
}

export function addXP(amount) {
  state.xp += amount;
  while (state.xp >= 100) {
    state.xp -= 100;
    state.level += 1;
    showToast(`Новый уровень ${state.level}!`);
  }
}

export function addStars(amount, reason = '') {
  const val = Math.round(amount);
  if (val <= 0) return;
  state.stars += val;
  state.totalWon += val;
  if (reason) addHistory(reason, `+${val} ★`);
  addXP(Math.min(25, Math.max(4, Math.floor(val / 10))));
  saveState();
}

export function spendStars(amount, reason = '') {
  const val = Math.round(amount);
  if (val <= 0) return false;
  if (state.stars < val) {
    showToast('Недостаточно Stars! Пополните баланс (+)', 'error');
    haptic('error');
    playSound('lose');
    return false;
  }
  state.stars -= val;
  state.gamesPlayed += 1;
  if (reason) addHistory(reason, `-${val} ★`);
  addXP(6);
  saveState();
  return true;
}

export function placeBet(starsAmount, gameName = 'Игра') {
  const adm = getAdminConfig();
  const minB = Math.max(1, Math.floor(Number(adm.minBet) || 1));
  const maxB = Math.max(minB, Math.floor(Number(adm.maxBet) || 50000));
  const rawVal = Math.max(1, Math.round(Number(starsAmount) || 0));
  if (rawVal < minB) {
    showToast(`Минимальная ставка: ${minB} ★`, 'error');
    haptic('error');
    return { ok: false, stakeStars: rawVal };
  }
  if (rawVal > maxB) {
    showToast(`Максимальная ставка: ${maxB.toLocaleString('ru-RU')} ★`, 'error');
    haptic('error');
    return { ok: false, stakeStars: rawVal };
  }
  const val = rawVal;
  if (state.betCurrency === 'ton') {
    const tonCost = Number((val / TON_RATE).toFixed(4));
    if (state.ton >= tonCost && tonCost > 0) {
      state.ton = Number((state.ton - tonCost).toFixed(4));
      state.gamesPlayed += 1;
      addHistory(`${gameName} (${tonCost.toFixed(2)} TON)`, `-${tonCost.toFixed(2)} ◈`);
      addXP(6);
      playSound('coin');
      saveState();
      return { ok: true, stakeStars: val, currency: 'ton', tonCost };
    }
    if (state.stars < val) {
      showToast('Недостаточно TON и Stars! Пополните баланс (+)', 'error');
      haptic('error');
      playSound('lose');
      return { ok: false, stakeStars: val };
    }
    // Fallback cleanly to Stars if TON balance is 0
    showToast(`Недостаточно TON — списано ${val} ★`);
  }

  if (!spendStars(val, gameName)) {
    return { ok: false, stakeStars: val };
  }
  playSound('coin');
  return { ok: true, stakeStars: val, currency: 'stars' };
}

export function recordBetResult(gameName, stakeStars, payoutStars, mult = 0) {
  const payout = Math.max(0, Math.round(payoutStars));
  const win = payout > 0;
  state.betHistory.unshift({
    id: `bh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    game: gameName,
    bet: Math.round(stakeStars),
    mult: Number(Number(mult || 0).toFixed(2)),
    payout,
    win,
    ts: Date.now()
  });
  if (state.betHistory.length > 40) state.betHistory.length = 40;
  if (payout > 0) {
    addStars(payout, `${gameName} (${mult ? `${Number(mult).toFixed(2)}x` : 'Выигрыш'})`);
  } else {
    saveState();
  }
}

export function getRequiredRefs() {
  const n = Number(getAdminConfig()?.freeCaseRequiredRefs);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : FREE_CASE_REQUIRED_REFS;
}

export function getQualifiedRefCount() {
  return Math.max(0, Number(state.referrals?.qualifiedCount) || 0);
}

export function isFreeGiftLocked(item) {
  return Boolean(item && item.fromFreeCase && getQualifiedRefCount() < getRequiredRefs());
}

export function getReferralLink() {
  return `https://t.me/GiftMoneyDemoBot?start=ref_${state.user.id}`;
}

export function addDemoQualifiedReferral() {
  const req = getRequiredRefs();
  if (!state.referrals) state.referrals = { qualifiedCount: 0, invited: [] };
  if (state.referrals.qualifiedCount >= req) return false;
  state.referrals.qualifiedCount += 1;
  const idx = state.referrals.qualifiedCount;
  state.referrals.invited.push({
    name: `Демо-друг #${idx}`,
    openedCase: true,
    refsDone: req,
    ts: Date.now()
  });
  addHistory(`Реферал выполнен (${idx}/${req}): Демо-друг #${idx}`, '✓');
  saveState();
  return true;
}

export function updateWithdrawalStatus(id, status) {
  const req = state.withdrawals.find((w) => w.id === id);
  if (!req) return false;
  req.status = status;
  addHistory(`Статус заявки #${id}: ${status}`, status);
  saveState();
  return true;
}

export function resetDemoAccount() {
  resetDemoState();
}

export function addGift(giftId, reason = 'Получен подарок', meta = {}) {
  const gift = getGiftById(giftId);
  state.inventory.unshift({
    uid: `g_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    giftId: gift.id,
    acquiredAt: Date.now(),
    fromFreeCase: Boolean(meta.fromFreeCase),
    sourceCase: meta.sourceCase || ''
  });
  addHistory(`${reason}: ${gift.name}`, meta.fromFreeCase ? 'Бесплатный' : `+${gift.stars} ★`);
  saveState();
}

export function removeGift(uid) {
  const idx = state.inventory.findIndex((item) => item.uid === uid);
  if (idx === -1) return null;
  const [removed] = state.inventory.splice(idx, 1);
  saveState();
  return removed;
}

export function addWithdrawal(gift, username) {
  const cleanUser = String(username || state.user.username || 'user').replace(/^@+/, '');
  const req = {
    id: `wd_${Date.now().toString().slice(-6)}`,
    type: 'gift',
    giftId: gift.id,
    giftName: gift.name,
    stars: gift.stars,
    username: cleanUser,
    status: 'В обработке',
    ts: Date.now()
  };
  state.withdrawals.unshift(req);
  if (state.withdrawals.length > 30) state.withdrawals.length = 30;
  addHistory(`Вывод ${gift.name} → @${cleanUser}`, 'TG NFT');
  saveState();
  return req;
}

export function addBalanceWithdrawal(method, amountStars, target, displayAmount) {
  const val = Math.max(1, Math.round(Number(amountStars) || 0));
  if (state.stars < val) {
    showToast('Недостаточно Stars для вывода!', 'error');
    haptic('error');
    playSound('lose');
    return null;
  }
  state.stars -= val;
  const cleanTarget = String(target || state.user.username || 'user').trim();
  const req = {
    id: `wd_${Date.now().toString().slice(-6)}`,
    type: method,
    giftId: null,
    giftName: displayAmount || `${val} ★`,
    stars: val,
    username: cleanTarget.replace(/^@+/, ''),
    status: 'В обработке',
    ts: Date.now()
  };
  state.withdrawals.unshift(req);
  if (state.withdrawals.length > 30) state.withdrawals.length = 30;
  addHistory(`Вывод ${req.giftName} → ${cleanTarget}`, `-${val} ★`);
  saveState();
  return req;
}

export function addSportsBet(coupon) {
  state.sportsBets.unshift(coupon);
  if (state.sportsBets.length > 40) state.sportsBets.length = 40;
  saveState();
}

export function settleSportsBet(couponId, won) {
  const c = state.sportsBets.find((b) => b.id === couponId);
  if (!c || c.status !== 'active') return null;
  c.status = won ? 'won' : 'lost';
  c.settledAt = Date.now();
  const payout = won ? c.potentialWin : 0;
  recordBetResult('Ставки на спорт', c.stake, payout, won ? c.totalOdds : 0);
  saveState();
  return c;
}

export function generateFairHash(gameId = 'game') {
  const raw = `${gameId}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const partA = (h1 >>> 0).toString(16).padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${partA}${partB}`.slice(0, 12);
}

export function toggleTonConnect() {
  if (state.tonConnected) {
    state.tonConnected = false;
    state.tonAddress = '';
    showToast('TON-кошелек отключен');
  } else {
    state.tonConnected = true;
    state.tonAddress = 'UQDr...9xK4';
    state.ton = Number((state.ton + 1.5).toFixed(2));
    showToast('TON-кошелек подключен (+1.5 TON демо)');
    haptic('success');
    playSound('coin');
  }
  saveState();
}

export function resetDemoState() {
  state = defaultState();
  setSoundEnabled(true);
  saveState();
  showToast('Демо-профиль сброшен (250 ★)');
}
