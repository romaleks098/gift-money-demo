import { GIFTS, CASES, GAMES, getGiftById } from './catalog.js?v=20261220h';
import {
  getState,
  saveState,
  addStars,
  addGift,
  addHistory,
  showToast,
  haptic,
  updateWithdrawalStatus,
  resetDemoAccount
} from './state.js?v=20261220h';
import { playSound } from './sound.js?v=20261220h';

const ADMIN_KEY = 'gm_admin_config_v1';
const EXPECTED_CHECK = [83, 101, 109, 121, 111, 110, 50, 48, 48, 49, 53, 50];

function verifyAdminPassword(input) {
  const s = String(input || '').trim();
  if (s.length !== EXPECTED_CHECK.length) return false;
  for (let i = 0; i < EXPECTED_CHECK.length; i++) {
    if (s.charCodeAt(i) !== EXPECTED_CHECK[i]) return false;
  }
  return true;
}

export const DEFAULT_ADMIN_CONFIG = {
  globalRtpBias: 0, // -50..+50% shift on win probabilities
  starUsd: 0.015,
  tonUsdOverride: 0, // 0 = live CoinGecko
  minBet: 1,
  maxBet: 50000,
  onlineBase: 5110,
  freeCaseRequiredRefs: 5,
  freeCaseCooldownMin: 60,
  upgrade: {
    houseFactor: 92, // % multiplier for chance formula
    minChance: 4,
    maxChance: 82,
    forceNext: 'auto' // 'auto' | 'win' | 'lose'
  },
  candy: {
    scatterChance: 2.4, // %
    bombChance: 2.8, // %
    payoutMult: 1.0, // multiplier for cluster payouts
    bonusBuyMult: 35, // bet * N
    fsCount: 10,
    speedMult: 1.0 // 0.5 slower .. 2.0 faster
  },
  rocket: {
    instantCrashPct: 10, // % crash at 1.01-1.15x
    maxFactor: 0.88, // 1 / (1 - r * maxFactor)
    growthRate: 0.175, // exp(growthRate * t)
    forceCrashAt: 0 // 0 = random
  },
  mines: {
    rtpPct: 96
  },
  plinko: {
    edgeBias: 0 // -30 (center) .. +30 (edges)
  },
  blackjack: {
    winMult: 2.0,
    bjMult: 2.5,
    dealerStand: 17
  },
  mansion: {
    floors: [1.45, 2.15, 3.25, 5.0, 8.5]
  },
  arena: {
    playerLuckBoost: 0 // -40..+80%
  },
  ufc: {
    playerWinPct: 50,
    koChancePct: 72,
    winMult: 2.0,
    koMult: 2.5
  },
  cases: {
    expensiveExp: 1.38,
    forceDropId: '', // '' = random, else gift id (auto-clears after 1 open)
    overrides: {} // { [caseId]: { enabled: true, price: number } }
  },
  ui: {
    disabledGames: [], // array of game IDs
    nyTheme: true,
    showLiveDrops: true,
    showLiveChat: true,
    heroTitle: '',
    heroSub: ''
  }
};

function deepMerge(base, patch) {
  const out = Array.isArray(base) ? [...base] : { ...base };
  if (!patch || typeof patch !== 'object') return out;
  Object.keys(patch).forEach((k) => {
    const bv = base[k];
    const pv = patch[k];
    if (pv === undefined) return;
    if (Array.isArray(pv)) {
      out[k] = [...pv];
    } else if (bv && typeof bv === 'object' && !Array.isArray(bv) && pv && typeof pv === 'object' && !Array.isArray(pv)) {
      out[k] = deepMerge(bv, pv);
    } else {
      out[k] = pv;
    }
  });
  return out;
}

function loadConfig() {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (!raw) return deepMerge(DEFAULT_ADMIN_CONFIG, null);
    return deepMerge(DEFAULT_ADMIN_CONFIG, JSON.parse(raw));
  } catch {
    return deepMerge(DEFAULT_ADMIN_CONFIG, null);
  }
}

let adminConfig = loadConfig();
const adminListeners = new Set();

export function getAdminConfig() {
  return adminConfig;
}

export function subscribeAdmin(fn) {
  adminListeners.add(fn);
  return () => adminListeners.delete(fn);
}

function persistConfig() {
  try {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(adminConfig));
  } catch {
    // ignore storage errors
  }
  applyAdminUiEffects();
  adminListeners.forEach((fn) => fn(adminConfig));
}

export function updateAdminConfig(patch) {
  adminConfig = deepMerge(adminConfig, patch);
  persistConfig();
  return adminConfig;
}

export function resetAdminConfig() {
  adminConfig = deepMerge(DEFAULT_ADMIN_CONFIG, null);
  persistConfig();
  return adminConfig;
}

export function applyAdminUiEffects() {
  if (typeof document === 'undefined') return;
  const cfg = adminConfig;
  const ui = cfg.ui || {};

  document.body.classList.toggle('ny-theme', ui.nyTheme !== false);
  const garland = document.querySelector('.ny-garland');
  const snowCanvas = document.getElementById('ny-snow-canvas');
  if (garland) garland.style.display = ui.nyTheme !== false ? '' : 'none';
  if (snowCanvas && ui.nyTheme === false) snowCanvas.style.display = 'none';
  else if (snowCanvas && ui.nyTheme !== false) snowCanvas.style.display = '';

  const chatBar = document.getElementById('chat-mini-bar');
  const chatDrawer = document.getElementById('chat-drawer');
  if (chatBar) chatBar.style.display = ui.showLiveChat !== false ? '' : 'none';
  if (chatDrawer && ui.showLiveChat === false) chatDrawer.classList.remove('open');

  const onlineEl = document.getElementById('top-online-count');
  if (onlineEl) {
    const base = Math.max(0, Math.round(Number(cfg.onlineBase) || 5110));
    onlineEl.textContent = base.toLocaleString('ru-RU');
  }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openAdminAuthModal(onRefresh = null) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="adm-auth-backdrop">
      <div class="modal-sheet adm-auth-card" id="adm-auth-card">
        <div class="adm-auth-head">
          <div class="adm-shield-badge">ADMIN</div>
          <button type="button" class="back-pill-btn" id="adm-auth-close">✕</button>
        </div>
        <h3 class="adm-auth-title">Вход в админ-панель</h3>
        <p class="muted" style="font-size:12.5px;margin-bottom:14px">Введите пароль администратора для доступа к управлению шансами, кейсами и экономикой.</p>
        <form id="adm-auth-form" autocomplete="off">
          <input type="password" id="adm-pass-in" class="adm-input" placeholder="Пароль..." autofocus />
          <div class="adm-auth-err" id="adm-auth-err"></div>
          <button type="submit" class="btn-rubup-primary" style="width:100%;margin-top:10px">Войти</button>
        </form>
      </div>
    </div>
  `;
  const close = () => { modalRoot.innerHTML = ''; };
  modalRoot.querySelector('#adm-auth-close').onclick = close;
  modalRoot.querySelector('#adm-auth-backdrop').onclick = (e) => {
    if (e.target.id === 'adm-auth-backdrop') close();
  };
  const passIn = modalRoot.querySelector('#adm-pass-in');
  setTimeout(() => passIn?.focus(), 60);

  modalRoot.querySelector('#adm-auth-form').onsubmit = (e) => {
    e.preventDefault();
    const val = passIn.value;
    if (verifyAdminPassword(val)) {
      playSound('win');
      haptic('success');
      openAdminPanel(onRefresh);
    } else {
      playSound('lose');
      haptic('error');
      const err = modalRoot.querySelector('#adm-auth-err');
      const card = modalRoot.querySelector('#adm-auth-card');
      if (err) err.textContent = 'Неверный пароль';
      if (card) {
        card.classList.remove('adm-shake');
        void card.offsetWidth;
        card.classList.add('adm-shake');
      }
      passIn.select();
    }
  };
}

export function openAdminPanel(onRefresh = null) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  let activeTab = 'overview';
  let giftSearch = '';
  let forceSearch = '';

  const closePanel = () => {
    modalRoot.innerHTML = '';
    if (typeof onRefresh === 'function') onRefresh();
  };

  const renderSlider = (id, label, min, max, step, val, unit = '') => `
    <div class="adm-slider-row">
      <div class="row-between">
        <span class="adm-label">${label}</span>
        <strong class="adm-val" id="${id}-lbl">${val}${unit}</strong>
      </div>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" class="adm-range" />
    </div>
  `;

  const renderOverviewTab = () => {
    const s = getState();
    const invVal = s.inventory.reduce((acc, it) => acc + (getGiftById(it.giftId)?.stars || 0), 0);
    const filteredGifts = GIFTS.filter((g) => {
      if (!giftSearch.trim()) return true;
      const q = giftSearch.trim().toLowerCase();
      return g.name.toLowerCase().includes(q) || g.id.toLowerCase().includes(q) || g.rarity.includes(q);
    }).slice(0, 60);

    return `
      <div class="adm-stats-grid">
        <div class="adm-stat-box"><span>Баланс ★</span><strong>${s.stars.toLocaleString('ru-RU')}</strong></div>
        <div class="adm-stat-box"><span>Баланс TON</span><strong>${Number(s.ton || 0).toFixed(2)}</strong></div>
        <div class="adm-stat-box"><span>Инвентарь</span><strong>${s.inventory.length} шт. (${invVal.toLocaleString('ru-RU')} ★)</strong></div>
        <div class="adm-stat-box"><span>Сыграно / Выиграно</span><strong>${s.gamesPlayed} / ${s.totalWon.toLocaleString('ru-RU')} ★</strong></div>
        <div class="adm-stat-box"><span>Уровень / XP</span><strong>Lv.${s.level} (${s.xp}%)</strong></div>
        <div class="adm-stat-box"><span>Рефералы</span><strong>${s.referrals?.qualifiedCount || 0} / ${adminConfig.freeCaseRequiredRefs}</strong></div>
      </div>

      <div class="adm-card">
        <div class="adm-card-title">Управление балансом и профилем</div>
        <div class="adm-grid-2">
          <div>
            <label class="adm-label">Точный баланс ★</label>
            <div class="adm-inline-act">
              <input type="number" id="adm-set-stars" class="adm-input" value="${s.stars}" />
              <button type="button" class="adm-btn" id="adm-apply-stars">Задать</button>
            </div>
            <div class="adm-preset-row">
              <button type="button" class="adm-chip" data-add-stars="100">+100</button>
              <button type="button" class="adm-chip" data-add-stars="500">+500</button>
              <button type="button" class="adm-chip" data-add-stars="5000">+5 000</button>
              <button type="button" class="adm-chip" data-add-stars="50000">+50 000</button>
              <button type="button" class="adm-chip danger" id="adm-zero-stars">Обнулить</button>
            </div>
          </div>
          <div>
            <label class="adm-label">Точный баланс TON</label>
            <div class="adm-inline-act">
              <input type="number" step="0.1" id="adm-set-ton" class="adm-input" value="${Number(s.ton || 0).toFixed(2)}" />
              <button type="button" class="adm-btn" id="adm-apply-ton">Задать</button>
            </div>
            <div class="adm-preset-row">
              <button type="button" class="adm-chip" data-add-ton="1">+1 TON</button>
              <button type="button" class="adm-chip" data-add-ton="10">+10 TON</button>
              <button type="button" class="adm-chip" data-add-ton="100">+100 TON</button>
            </div>
          </div>
        </div>

        <div class="adm-grid-3" style="margin-top:10px">
          <div>
            <label class="adm-label">Имя игрока</label>
            <input type="text" id="adm-user-name" class="adm-input" value="${esc(s.user.name)}" />
          </div>
          <div>
            <label class="adm-label">Username</label>
            <input type="text" id="adm-user-handle" class="adm-input" value="${esc(s.user.username)}" />
          </div>
          <div>
            <label class="adm-label">Уровень / Рефералы</label>
            <div class="adm-inline-act">
              <input type="number" min="1" id="adm-set-lvl" class="adm-input" value="${s.level}" title="Уровень" />
              <input type="number" min="0" id="adm-set-refs" class="adm-input" value="${s.referrals?.qualifiedCount || 0}" title="Рефералы" />
              <button type="button" class="adm-btn" id="adm-apply-profile">OK</button>
            </div>
          </div>
        </div>
      </div>

      <div class="adm-card">
        <div class="row-between" style="margin-bottom:8px">
          <div class="adm-card-title" style="margin:0">Выдать любой подарок / NFT (${GIFTS.length} шт.)</div>
          <button type="button" class="adm-chip danger" id="adm-clear-inv">Очистить инвентарь</button>
        </div>
        <input type="text" id="adm-gift-search" class="adm-input" placeholder="Поиск по названию, ID или редкости..." value="${esc(giftSearch)}" />
        <div class="adm-gift-grid">
          ${filteredGifts
            .map(
              (g) => `
            <button type="button" class="adm-gift-btn" data-grant-gift="${g.id}" title="Выдать ${esc(g.name)}">
              ${
                g.isStars
                  ? `<span class="adm-gift-star">★</span>`
                  : `<img src="${g.image}" alt="" loading="lazy" />`
              }
              <span class="adm-gift-name">${esc(g.name)}</span>
              <span class="adm-gift-price">${g.stars.toLocaleString('ru-RU')} ★</span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  };

  const renderOddsTab = () => {
    const c = adminConfig;
    return `
      <div class="adm-card">
        <div class="adm-card-title">Глобальная подкрутка / RTP Bias</div>
        ${renderSlider('adm-global-rtp', 'Сдвиг шансов игрока во всех играх', -50, 50, 1, c.globalRtpBias, '%')}
        <div class="adm-preset-row">
          <button type="button" class="adm-chip danger" data-rtp-preset="-25">Жёсткий (-25%)</button>
          <button type="button" class="adm-chip" data-rtp-preset="0">Стандарт (0%)</button>
          <button type="button" class="adm-chip ok" data-rtp-preset="20">Занос (+20%)</button>
          <button type="button" class="adm-chip gold" data-rtp-preset="40">Стример (+40%)</button>
        </div>
      </div>

      <div class="adm-grid-2">
        <div class="adm-card">
          <div class="adm-card-title">Апгрейд</div>
          ${renderSlider('adm-upg-hf', 'Коэффициент шанса (House Factor)', 50, 130, 1, c.upgrade.houseFactor, '%')}
          ${renderSlider('adm-upg-min', 'Мин. шанс', 1, 25, 1, c.upgrade.minChance, '%')}
          ${renderSlider('adm-upg-max', 'Макс. шанс', 50, 99, 1, c.upgrade.maxChance, '%')}
          <div class="adm-row">
            <span class="adm-label">След. прокрут:</span>
            <select id="adm-upg-force" class="adm-select">
              <option value="auto" ${c.upgrade.forceNext === 'auto' ? 'selected' : ''}>Рандом</option>
              <option value="win" ${c.upgrade.forceNext === 'win' ? 'selected' : ''}>Форс ПОБЕДА</option>
              <option value="lose" ${c.upgrade.forceNext === 'lose' ? 'selected' : ''}>Форс ПРОИГРЫШ</option>
            </select>
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-title">Леденцовый Бум</div>
          ${renderSlider('adm-cb-scat', 'Шанс скаттера (леденец)', 0.5, 18, 0.5, c.candy.scatterChance, '%')}
          ${renderSlider('adm-cb-bomb', 'Шанс бомбы-множителя', 0.5, 22, 0.5, c.candy.bombChance, '%')}
          ${renderSlider('adm-cb-pay', 'Множитель выплат кластеров', 0.3, 4.0, 0.1, c.candy.payoutMult, '×')}
          <div class="adm-grid-3">
            <div>
              <label class="adm-label">Цена бонуса ×</label>
              <input type="number" min="5" max="200" id="adm-cb-buy" class="adm-input" value="${c.candy.bonusBuyMult}" />
            </div>
            <div>
              <label class="adm-label">Фриспинов</label>
              <input type="number" min="3" max="30" id="adm-cb-fs" class="adm-input" value="${c.candy.fsCount}" />
            </div>
            <div>
              <label class="adm-label">Скорость ×</label>
              <input type="number" step="0.1" min="0.4" max="2.5" id="adm-cb-spd" class="adm-input" value="${c.candy.speedMult}" />
            </div>
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-title">Ракетка (Crash)</div>
          ${renderSlider('adm-rk-inst', 'Шанс мгновенного краша (1.01–1.15×)', 0, 50, 1, c.rocket.instantCrashPct, '%')}
          ${renderSlider('adm-rk-maxf', 'Волатильность (ниже = короче полёты)', 0.4, 0.96, 0.02, c.rocket.maxFactor, '')}
          ${renderSlider('adm-rk-spd', 'Скорость роста множителя', 0.08, 0.35, 0.01, c.rocket.growthRate, '')}
          <div class="adm-row">
            <span class="adm-label">Форс след. краш (×, 0 = авто):</span>
            <input type="number" step="0.1" min="0" max="100" id="adm-rk-force" class="adm-input" style="width:96px" value="${c.rocket.forceCrashAt}" />
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-title">Мины & Plinko</div>
          ${renderSlider('adm-mn-rtp', 'Мины: RTP (%)', 60, 105, 1, c.mines.rtpPct, '%')}
          ${renderSlider('adm-pl-edge', 'Plinko: сдвиг к краям (больше иксов)', -30, 30, 1, c.plinko.edgeBias, '%')}
        </div>

        <div class="adm-card">
          <div class="adm-card-title">Блэкджек 21</div>
          <div class="adm-grid-3">
            <div>
              <label class="adm-label">Победа ×</label>
              <input type="number" step="0.1" min="1.2" max="5" id="adm-bj-win" class="adm-input" value="${c.blackjack.winMult}" />
            </div>
            <div>
              <label class="adm-label">BJ (21) ×</label>
              <input type="number" step="0.1" min="1.5" max="6" id="adm-bj-bj" class="adm-input" value="${c.blackjack.bjMult}" />
            </div>
            <div>
              <label class="adm-label">Стоп дилера</label>
              <input type="number" min="12" max="20" id="adm-bj-stand" class="adm-input" value="${c.blackjack.dealerStand}" />
            </div>
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-title">Особняк (множители 5 этажей)</div>
          <div class="adm-floors-grid">
            ${c.mansion.floors
              .map(
                (m, i) => `
              <div>
                <label class="adm-label">Эт.${i + 1}</label>
                <input type="number" step="0.05" min="1.05" max="50" class="adm-input adm-floor-in" data-fi="${i}" value="${m}" />
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-title">UFC Бой</div>
          ${renderSlider('adm-ufc-win', 'Базовый шанс победы выбранного угла', 10, 95, 1, c.ufc.playerWinPct, '%')}
          ${renderSlider('adm-ufc-ko', 'Шанс нокаута (KO)', 0, 100, 1, c.ufc.koChancePct, '%')}
          <div class="adm-grid-2">
            <div>
              <label class="adm-label">Множитель победы ×</label>
              <input type="number" step="0.1" min="1.1" max="5" id="adm-ufc-wmul" class="adm-input" value="${c.ufc.winMult}" />
            </div>
            <div>
              <label class="adm-label">Множитель KO ×</label>
              <input type="number" step="0.1" min="1.2" max="8" id="adm-ufc-kmul" class="adm-input" value="${c.ufc.koMult}" />
            </div>
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-title">Арена PvP</div>
          ${renderSlider('adm-ar-luck', 'Буст доли игрока в колесе', -40, 80, 1, c.arena.playerLuckBoost, '%')}
        </div>
      </div>

      <button type="button" class="btn-rubup-primary" id="adm-save-odds" style="width:100%;margin-top:8px">Сохранить все шансы и RTP</button>
    `;
  };

  const renderCasesTab = () => {
    const c = adminConfig.cases;
    const forceGift = c.forceDropId ? getGiftById(c.forceDropId) : null;
    const forceList = GIFTS.filter((g) => {
      if (!forceSearch.trim()) return true;
      const q = forceSearch.trim().toLowerCase();
      return g.name.toLowerCase().includes(q) || g.id.toLowerCase().includes(q);
    }).slice(0, 60);

    return `
      <div class="adm-card">
        <div class="adm-card-title">Общие настройки кейсов</div>
        ${renderSlider('adm-cs-exp', 'Сложность дорогих дропов (экспонента)', 0.6, 2.4, 0.05, c.expensiveExp, '')}
        <div class="adm-grid-2" style="margin-top:8px">
          <div>
            <label class="adm-label">Кулдаун бесплатных кейсов (мин)</label>
            <div class="adm-inline-act">
              <input type="number" min="0" max="1440" id="adm-cs-cd" class="adm-input" value="${adminConfig.freeCaseCooldownMin}" />
              <button type="button" class="adm-btn" id="adm-cs-cd-save">OK</button>
            </div>
          </div>
          <div style="display:flex;align-items:flex-end">
            <button type="button" class="adm-chip ok" id="adm-cs-reset-cd" style="width:100%;height:38px">Сбросить таймеры бесплатных кейсов</button>
          </div>
        </div>
      </div>

      <div class="adm-card">
        <div class="row-between" style="margin-bottom:6px">
          <div class="adm-card-title" style="margin:0">Форс-дроп на следующее открытие</div>
          ${forceGift ? `<button type="button" class="adm-chip danger" id="adm-force-clear">Сбросить (${esc(forceGift.name)})</button>` : '<span class="muted" style="font-size:11px">Авто (рандом)</span>'}
        </div>
        <input type="text" id="adm-force-search" class="adm-input" placeholder="Выберите подарок для форс-дропа..." value="${esc(forceSearch)}" />
        <div class="adm-gift-grid" style="max-height:160px">
          ${forceList
            .map(
              (g) => `
            <button type="button" class="adm-gift-btn ${c.forceDropId === g.id ? 'active' : ''}" data-force-gift="${g.id}">
              ${g.isStars ? `<span class="adm-gift-star">★</span>` : `<img src="${g.image}" alt="" loading="lazy" />`}
              <span class="adm-gift-name">${esc(g.name)}</span>
              <span class="adm-gift-price">${g.stars.toLocaleString('ru-RU')} ★</span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="row-between" style="margin-bottom:8px">
          <div class="adm-card-title" style="margin:0">Управление 12 кейсами</div>
          <button type="button" class="adm-btn" id="adm-cases-save">Сохранить цены</button>
        </div>
        <div class="adm-cases-list">
          ${CASES.map((box) => {
            const ov = c.overrides?.[box.id] || {};
            const enabled = ov.enabled !== false;
            const price = ov.price !== undefined ? ov.price : box.price;
            return `
              <div class="adm-case-row">
                <label class="adm-check">
                  <input type="checkbox" class="adm-case-en" data-cid="${box.id}" ${enabled ? 'checked' : ''} />
                  <span><strong>${esc(box.name)}</strong> <small class="muted">(${box.drops.length} шт.)</small></span>
                </label>
                <div class="adm-inline-act" style="width:130px">
                  <input type="number" min="0" max="50000" class="adm-input adm-case-pr" data-cid="${box.id}" value="${price}" />
                  <span class="muted">★</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  };

  const renderEconomyTab = () => {
    const s = getState();
    const wds = s.withdrawals || [];
    return `
      <div class="adm-card">
        <div class="adm-card-title">Курсы, лимиты и рефералы</div>
        <div class="adm-grid-3">
          <div>
            <label class="adm-label">Курс 1 ★ в USD</label>
            <input type="number" step="0.001" min="0.001" max="1" id="adm-ec-star" class="adm-input" value="${adminConfig.starUsd}" />
          </div>
          <div>
            <label class="adm-label">Курс TON/GRAM USD (0=авто)</label>
            <input type="number" step="0.01" min="0" max="100" id="adm-ec-ton" class="adm-input" value="${adminConfig.tonUsdOverride}" />
          </div>
          <div>
            <label class="adm-label">Друзей для вывода (беспл. кейс)</label>
            <input type="number" min="0" max="20" id="adm-ec-refs" class="adm-input" value="${adminConfig.freeCaseRequiredRefs}" />
          </div>
          <div>
            <label class="adm-label">Мин. ставка ★</label>
            <input type="number" min="1" max="10000" id="adm-ec-minbet" class="adm-input" value="${adminConfig.minBet}" />
          </div>
          <div>
            <label class="adm-label">Макс. ставка ★</label>
            <input type="number" min="10" max="1000000" id="adm-ec-maxbet" class="adm-input" value="${adminConfig.maxBet}" />
          </div>
          <div>
            <label class="adm-label">База онлайна в шапке</label>
            <input type="number" min="0" max="999999" id="adm-ec-online" class="adm-input" value="${adminConfig.onlineBase}" />
          </div>
        </div>
        <button type="button" class="btn-rubup-primary" id="adm-ec-save" style="width:100%;margin-top:10px">Сохранить экономику</button>
      </div>

      <div class="adm-card">
        <div class="adm-card-title">Заявки на вывод (${wds.length})</div>
        ${
          wds.length === 0
            ? '<div class="muted" style="font-size:12.5px;padding:12px 0">Заявок пока нет.</div>'
            : `<div class="adm-wd-list">
                ${wds
                  .map(
                    (w) => `
                  <div class="adm-wd-row">
                    <div>
                      <strong>${esc(w.giftName || w.amountLabel || 'Вывод')}</strong>
                      <div class="muted" style="font-size:11px">${esc(w.target || w.username || '')} • <b>${esc(w.status || 'В обработке')}</b></div>
                    </div>
                    <div class="adm-inline-act">
                      <button type="button" class="adm-chip ok" data-wd-ok="${esc(w.id)}">Одобрить</button>
                      <button type="button" class="adm-chip danger" data-wd-no="${esc(w.id)}">Отклонить</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
        }
      </div>
    `;
  };

  const renderUiTab = () => {
    const ui = adminConfig.ui;
    const disabled = new Set(ui.disabledGames || []);
    return `
      <div class="adm-card">
        <div class="adm-card-title">Визуал и блоки интерфейса</div>
        <div class="adm-checks-grid">
          <label class="adm-check"><input type="checkbox" id="adm-ui-ny" ${ui.nyTheme !== false ? 'checked' : ''} /><span>Новогодняя тема (снег, гирлянда, 2027)</span></label>
          <label class="adm-check"><input type="checkbox" id="adm-ui-drops" ${ui.showLiveDrops !== false ? 'checked' : ''} /><span>Живая лента дропов (LIVE)</span></label>
          <label class="adm-check"><input type="checkbox" id="adm-ui-chat" ${ui.showLiveChat !== false ? 'checked' : ''} /><span>Панель живого чата снизу</span></label>
        </div>
        <div class="adm-grid-2" style="margin-top:10px">
          <div>
            <label class="adm-label">Свой заголовок баннера (пусто = авто)</label>
            <input type="text" id="adm-ui-htitle" class="adm-input" value="${esc(ui.heroTitle)}" placeholder="ЗИМНИЙ ТУРНИР" />
          </div>
          <div>
            <label class="adm-label">Свой подзаголовок баннера</label>
            <input type="text" id="adm-ui-hsub" class="adm-input" value="${esc(ui.heroSub)}" placeholder="3 000 NFT на 3 млн ★" />
          </div>
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-title">Включение / отключение игр на главной</div>
        <div class="adm-checks-grid">
          ${GAMES.map(
            (g) => `
            <label class="adm-check">
              <input type="checkbox" class="adm-game-en" data-gid="${g.id}" ${!disabled.has(g.id) ? 'checked' : ''} />
              <span>${esc(g.title)} <small class="muted">(${g.id})</small></span>
            </label>
          `
          ).join('')}
        </div>
      </div>

      <button type="button" class="btn-rubup-primary" id="adm-ui-save" style="width:100%">Сохранить интерфейс</button>
    `;
  };

  const renderSystemTab = () => {
    const jsonStr = JSON.stringify(adminConfig, null, 2);
    return `
      <div class="adm-card">
        <div class="adm-card-title">Экспорт / Импорт JSON-конфига</div>
        <textarea id="adm-json-area" class="adm-textarea" spellcheck="false">${esc(jsonStr)}</textarea>
        <div class="adm-preset-row" style="margin-top:8px">
          <button type="button" class="adm-btn" id="adm-json-copy">Копировать JSON</button>
          <button type="button" class="adm-btn" id="adm-json-download">Скачать .json</button>
          <button type="button" class="adm-chip ok" id="adm-json-import">Импортировать из поля</button>
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-title">Сброс данных</div>
        <div class="adm-preset-row">
          <button type="button" class="adm-chip danger" id="adm-reset-cfg">Сбросить настройки админки</button>
          <button type="button" class="adm-chip danger" id="adm-reset-demo">Полный сброс демо-аккаунта</button>
        </div>
      </div>
    `;
  };

  const render = () => {
    const tabs = [
      ['overview', 'Игрок'],
      ['odds', 'Шансы и RTP'],
      ['cases', 'Кейсы'],
      ['economy', 'Экономика'],
      ['ui', 'Интерфейс'],
      ['system', 'Система']
    ];
    let bodyHtml = '';
    if (activeTab === 'overview') bodyHtml = renderOverviewTab();
    else if (activeTab === 'odds') bodyHtml = renderOddsTab();
    else if (activeTab === 'cases') bodyHtml = renderCasesTab();
    else if (activeTab === 'economy') bodyHtml = renderEconomyTab();
    else if (activeTab === 'ui') bodyHtml = renderUiTab();
    else bodyHtml = renderSystemTab();

    modalRoot.innerHTML = `
      <div class="modal-backdrop adm-backdrop" id="adm-backdrop">
        <div class="adm-shell">
          <div class="adm-header">
            <div class="inline-flex-ic" style="gap:8px">
              <span class="adm-shield-badge">ADMIN</span>
              <strong>GIFT MONEY • Панель управления</strong>
            </div>
            <button type="button" class="back-pill-btn" id="adm-close">✕ Закрыть</button>
          </div>
          <div class="adm-tabs">
            ${tabs.map(([id, label]) => `<button type="button" class="adm-tab ${activeTab === id ? 'active' : ''}" data-atab="${id}">${label}</button>`).join('')}
          </div>
          <div class="adm-body">${bodyHtml}</div>
        </div>
      </div>
    `;

    modalRoot.querySelector('#adm-close').onclick = closePanel;
    modalRoot.querySelector('#adm-backdrop').onclick = (e) => {
      if (e.target.id === 'adm-backdrop') closePanel();
    };
    modalRoot.querySelectorAll('.adm-tab').forEach((btn) => {
      btn.onclick = () => {
        playSound('click');
        activeTab = btn.dataset.atab;
        render();
      };
    });

    // Live slider label updates
    modalRoot.querySelectorAll('.adm-range').forEach((rng) => {
      const lbl = modalRoot.querySelector(`#${rng.id}-lbl`);
      const suffix = lbl ? lbl.textContent.replace(/^-?[\d.,]+/, '') : '';
      rng.oninput = () => {
        if (lbl) lbl.textContent = `${rng.value}${suffix}`;
      };
    });

    if (activeTab === 'overview') {
      modalRoot.querySelector('#adm-apply-stars').onclick = () => {
        const s = getState();
        s.stars = Math.max(0, Math.floor(Number(modalRoot.querySelector('#adm-set-stars').value) || 0));
        addHistory('Админ: установлен баланс', `${s.stars} ★`);
        saveState();
        showToast(`Баланс: ${s.stars.toLocaleString('ru-RU')} ★`);
        render();
      };
      modalRoot.querySelectorAll('[data-add-stars]').forEach((b) => {
        b.onclick = () => {
          addStars(Number(b.dataset.addStars), 'Админ-выдача');
          showToast(`+${b.dataset.addStars} ★`);
          render();
        };
      });
      modalRoot.querySelector('#adm-zero-stars').onclick = () => {
        const s = getState();
        s.stars = 0;
        saveState();
        showToast('Баланс обнулён');
        render();
      };
      modalRoot.querySelector('#adm-apply-ton').onclick = () => {
        const s = getState();
        s.ton = Math.max(0, Number(modalRoot.querySelector('#adm-set-ton').value) || 0);
        saveState();
        showToast(`TON: ${s.ton.toFixed(2)}`);
        render();
      };
      modalRoot.querySelectorAll('[data-add-ton]').forEach((b) => {
        b.onclick = () => {
          const s = getState();
          s.ton = Number(((s.ton || 0) + Number(b.dataset.addTon)).toFixed(2));
          saveState();
          showToast(`+${b.dataset.addTon} TON`);
          render();
        };
      });
      modalRoot.querySelector('#adm-apply-profile').onclick = () => {
        const s = getState();
        s.user.name = modalRoot.querySelector('#adm-user-name').value.trim() || s.user.name;
        s.user.username = modalRoot.querySelector('#adm-user-handle').value.trim() || s.user.username;
        s.level = Math.max(1, Math.floor(Number(modalRoot.querySelector('#adm-set-lvl').value) || 1));
        s.referrals.qualifiedCount = Math.max(0, Math.floor(Number(modalRoot.querySelector('#adm-set-refs').value) || 0));
        s.user.initials = s.user.name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase() || 'GM';
        saveState();
        showToast('Профиль обновлён');
        render();
      };
      modalRoot.querySelector('#adm-clear-inv').onclick = () => {
        const s = getState();
        s.inventory = [];
        saveState();
        showToast('Инвентарь очищен');
        render();
      };
      const gs = modalRoot.querySelector('#adm-gift-search');
      gs.oninput = () => {
        giftSearch = gs.value;
        const pos = gs.selectionStart;
        render();
        const ngs = modalRoot.querySelector('#adm-gift-search');
        if (ngs) { ngs.focus(); ngs.setSelectionRange(pos, pos); }
      };
      modalRoot.querySelectorAll('[data-grant-gift]').forEach((b) => {
        b.onclick = () => {
          const g = getGiftById(b.dataset.grantGift);
          if (g.isStars) addStars(g.stars, `Админ: ${g.name}`);
          else addGift(g.id, 'Админ-выдача');
          playSound('coin');
          showToast(`Выдано: ${g.name}`);
          render();
        };
      });
    }

    if (activeTab === 'odds') {
      modalRoot.querySelectorAll('[data-rtp-preset]').forEach((b) => {
        b.onclick = () => {
          const v = Number(b.dataset.rtpPreset);
          updateAdminConfig({ globalRtpBias: v });
          showToast(`Глобальный RTP Bias: ${v}%`);
          render();
        };
      });
      modalRoot.querySelector('#adm-save-odds').onclick = () => {
        const val = (id) => Number(modalRoot.querySelector(`#${id}`).value);
        const floors = Array.from(modalRoot.querySelectorAll('.adm-floor-in')).map((el) => Math.max(1.05, Number(el.value) || 1.5));
        updateAdminConfig({
          globalRtpBias: val('adm-global-rtp'),
          upgrade: {
            houseFactor: val('adm-upg-hf'),
            minChance: val('adm-upg-min'),
            maxChance: Math.max(val('adm-upg-min') + 1, val('adm-upg-max')),
            forceNext: modalRoot.querySelector('#adm-upg-force').value
          },
          candy: {
            scatterChance: val('adm-cb-scat'),
            bombChance: val('adm-cb-bomb'),
            payoutMult: val('adm-cb-pay'),
            bonusBuyMult: Math.max(5, Math.round(val('adm-cb-buy'))),
            fsCount: Math.max(3, Math.round(val('adm-cb-fs'))),
            speedMult: Math.max(0.4, val('adm-cb-spd'))
          },
          rocket: {
            instantCrashPct: val('adm-rk-inst'),
            maxFactor: val('adm-rk-maxf'),
            growthRate: val('adm-rk-spd'),
            forceCrashAt: Math.max(0, val('adm-rk-force'))
          },
          mines: { rtpPct: val('adm-mn-rtp') },
          plinko: { edgeBias: val('adm-pl-edge') },
          blackjack: {
            winMult: Math.max(1.2, val('adm-bj-win')),
            bjMult: Math.max(1.5, val('adm-bj-bj')),
            dealerStand: Math.max(12, Math.min(20, Math.round(val('adm-bj-stand'))))
          },
          mansion: { floors },
          arena: { playerLuckBoost: val('adm-ar-luck') },
          ufc: {
            playerWinPct: val('adm-ufc-win'),
            koChancePct: val('adm-ufc-ko'),
            winMult: Math.max(1.1, val('adm-ufc-wmul')),
            koMult: Math.max(1.2, val('adm-ufc-kmul'))
          }
        });
        playSound('win');
        showToast('Шансы и RTP всех игр сохранены');
        render();
      };
    }

    if (activeTab === 'cases') {
      const expEl = modalRoot.querySelector('#adm-cs-exp');
      expEl.onchange = () => {
        updateAdminConfig({ cases: { expensiveExp: Number(expEl.value) } });
        showToast(`Экспонента шансов: ${expEl.value}`);
      };
      modalRoot.querySelector('#adm-cs-cd-save').onclick = () => {
        const mins = Math.max(0, Math.floor(Number(modalRoot.querySelector('#adm-cs-cd').value) || 0));
        updateAdminConfig({ freeCaseCooldownMin: mins });
        showToast(`Кулдаун бесплатных кейсов: ${mins} мин.`);
      };
      modalRoot.querySelector('#adm-cs-reset-cd').onclick = () => {
        const s = getState();
        s.lastFreeCaseAt = 0;
        s.freeCaseCooldowns = {};
        saveState();
        showToast('Таймеры бесплатных кейсов сброшены');
      };
      const fs = modalRoot.querySelector('#adm-force-search');
      fs.oninput = () => {
        forceSearch = fs.value;
        const pos = fs.selectionStart;
        render();
        const nfs = modalRoot.querySelector('#adm-force-search');
        if (nfs) { nfs.focus(); nfs.setSelectionRange(pos, pos); }
      };
      const clr = modalRoot.querySelector('#adm-force-clear');
      if (clr) {
        clr.onclick = () => {
          updateAdminConfig({ cases: { forceDropId: '' } });
          showToast('Форс-дроп сброшен');
          render();
        };
      }
      modalRoot.querySelectorAll('[data-force-gift]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.forceGift;
          updateAdminConfig({ cases: { forceDropId: id } });
          showToast(`След. дроп: ${getGiftById(id).name}`);
          render();
        };
      });
      modalRoot.querySelector('#adm-cases-save').onclick = () => {
        const overrides = {};
        CASES.forEach((box) => {
          const en = modalRoot.querySelector(`.adm-case-en[data-cid="${box.id}"]`)?.checked !== false;
          const pr = Math.max(0, Math.floor(Number(modalRoot.querySelector(`.adm-case-pr[data-cid="${box.id}"]`)?.value) || 0));
          overrides[box.id] = { enabled: en, price: pr };
        });
        updateAdminConfig({ cases: { overrides } });
        playSound('win');
        showToast('Настройки всех 12 кейсов сохранены');
      };
    }

    if (activeTab === 'economy') {
      modalRoot.querySelector('#adm-ec-save').onclick = () => {
        updateAdminConfig({
          starUsd: Math.max(0.001, Number(modalRoot.querySelector('#adm-ec-star').value) || 0.015),
          tonUsdOverride: Math.max(0, Number(modalRoot.querySelector('#adm-ec-ton').value) || 0),
          freeCaseRequiredRefs: Math.max(0, Math.min(20, Math.floor(Number(modalRoot.querySelector('#adm-ec-refs').value) || 0))),
          minBet: Math.max(1, Math.floor(Number(modalRoot.querySelector('#adm-ec-minbet').value) || 1)),
          maxBet: Math.max(10, Math.floor(Number(modalRoot.querySelector('#adm-ec-maxbet').value) || 50000)),
          onlineBase: Math.max(0, Math.floor(Number(modalRoot.querySelector('#adm-ec-online').value) || 5110))
        });
        playSound('win');
        showToast('Экономика обновлена');
        render();
      };
      modalRoot.querySelectorAll('[data-wd-ok]').forEach((b) => {
        b.onclick = () => {
          updateWithdrawalStatus(b.dataset.wdOk, 'Одобрено');
          showToast('Заявка одобрена');
          render();
        };
      });
      modalRoot.querySelectorAll('[data-wd-no]').forEach((b) => {
        b.onclick = () => {
          updateWithdrawalStatus(b.dataset.wdNo, 'Отклонено');
          showToast('Заявка отклонена', 'error');
          render();
        };
      });
    }

    if (activeTab === 'ui') {
      modalRoot.querySelector('#adm-ui-save').onclick = () => {
        const disabledGames = [];
        modalRoot.querySelectorAll('.adm-game-en').forEach((el) => {
          if (!el.checked) disabledGames.push(el.dataset.gid);
        });
        updateAdminConfig({
          ui: {
            nyTheme: modalRoot.querySelector('#adm-ui-ny').checked,
            showLiveDrops: modalRoot.querySelector('#adm-ui-drops').checked,
            showLiveChat: modalRoot.querySelector('#adm-ui-chat').checked,
            heroTitle: modalRoot.querySelector('#adm-ui-htitle').value.trim(),
            heroSub: modalRoot.querySelector('#adm-ui-hsub').value.trim(),
            disabledGames
          }
        });
        playSound('win');
        showToast('Интерфейс обновлён');
        render();
      };
    }

    if (activeTab === 'system') {
      const area = modalRoot.querySelector('#adm-json-area');
      modalRoot.querySelector('#adm-json-copy').onclick = () => {
        navigator.clipboard?.writeText(area.value).catch(() => {});
        showToast('JSON скопирован');
      };
      modalRoot.querySelector('#adm-json-download').onclick = () => {
        const blob = new Blob([area.value], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'gift-money-admin-config.json';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast('Конфиг скачан');
      };
      modalRoot.querySelector('#adm-json-import').onclick = () => {
        try {
          const parsed = JSON.parse(area.value);
          updateAdminConfig(parsed);
          playSound('win');
          showToast('Конфиг импортирован!');
          render();
        } catch {
          showToast('Ошибка синтаксиса JSON', 'error');
        }
      };
      modalRoot.querySelector('#adm-reset-cfg').onclick = () => {
        resetAdminConfig();
        showToast('Настройки админки сброшены');
        render();
      };
      modalRoot.querySelector('#adm-reset-demo').onclick = () => {
        resetDemoAccount();
        showToast('Демо-аккаунт полностью сброшен');
        render();
      };
    }
  };

  render();
}
