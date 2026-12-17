import { GIFTS, CASES, getGiftById } from './catalog.js';
import { UI_ICONS, GAME_SPRITES, spriteToImage, giftSvg } from './icons.js';
import { playSound } from './sound.js';
import { pickWeightedGift } from './views.js';
import {
  TON_RATE,
  getState,
  addStars,
  addGift,
  removeGift,
  placeBet,
  recordBetResult,
  generateFairHash,
  showToast,
  haptic
} from './state.js';

let activeCleanup = null;

export function cleanupActiveGame() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderGameHeader(title, gameId = 'game') {
  const hash = generateFairHash(gameId);
  return `
    <div class="game-topbar">
      <button class="back-pill-btn" id="game-back-btn" type="button">← К играм</button>
      <div class="game-title-badge">${title}</div>
      <button type="button" class="fair-pill-btn" data-hash="${hash}" title="Provably Fair">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
        <span>Fair</span>
      </button>
    </div>
  `;
}

function bindHeaderActions(root, onBack) {
  const backBtn = root.querySelector('#game-back-btn');
  if (backBtn) {
    backBtn.onclick = () => {
      playSound('click');
      onBack();
    };
  }
  const fairBtn = root.querySelector('.fair-pill-btn');
  if (fairBtn) {
    fairBtn.onclick = () => {
      playSound('click');
      showToast(`Provably Fair SHA-256: #${fairBtn.dataset.hash}`);
    };
  }
}

export function mountGame(gameId, root, onBack, opts = {}) {
  cleanupActiveGame();

  const runners = {
    ufc: mountUFC,
    upgrade: mountUpgrade,
    storm: mountStorm,
    rocket: mountRocket,
    cases_pvp: mountCaseBattle,
    flight: mountFlight,
    mines: mountMines,
    plinko: mountPlinko,
    blackjack: mountBlackjack,
    mansion: mountMansion,
    arena: mountArena
  };

  const runner = runners[gameId] || mountUpgrade;
  activeCleanup = runner(root, onBack, opts) || null;
}

/* ==================================================
   1. АПГРЕЙД (RubUP 3-Col Top + Bottom Pickers)
   ================================================== */
function mountUpgrade(root, onBack, opts = {}) {
  let stakeStars = 50;
  let useInventoryUid = opts.preselectUid || null;
  let targetGiftId = 'durovs_cap';
  let modeOver = false;
  let spinning = false;
  let wheelDeg = 0;
  let searchTarget = '';
  let searchInv = '';
  let spinTimer = null;
  let tickTimers = [];

  const clearTickTimers = () => {
    tickTimers.forEach(clearTimeout);
    tickTimers = [];
  };

  const ensureValidTarget = (baseValue) => {
    const curTarget = getGiftById(targetGiftId);
    if (curTarget.stars <= baseValue) {
      const higher = GIFTS.find((g) => g.stars > baseValue) || GIFTS[GIFTS.length - 1];
      targetGiftId = higher.id;
    }
  };

  const calcMetrics = (baseValue, targetStars) => {
    const chance = Math.min(82, Math.max(4, Math.round((baseValue / targetStars) * 92)));
    const mult = (targetStars / Math.max(1, baseValue)).toFixed(2);
    const conicCss = modeOver
      ? `conic-gradient(#14182D 0% ${100 - chance}%, #F59E0B ${100 - chance}% 100%)`
      : `conic-gradient(#F59E0B 0% ${chance}%, #14182D ${chance}% 100%)`;
    return { chance, mult, conicCss };
  };

  const ticksSvg = `<svg class="upg-radar-ticks-svg" viewBox="0 0 264 264" aria-hidden="true">${Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 * Math.PI) / 180;
    const isMajor = i % 5 === 0;
    const r1 = isMajor ? 118 : 122;
    const r2 = 128;
    const x1 = (132 + r1 * Math.cos(a)).toFixed(1);
    const y1 = (132 + r1 * Math.sin(a)).toFixed(1);
    const x2 = (132 + r2 * Math.cos(a)).toFixed(1);
    const y2 = (132 + r2 * Math.sin(a)).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.14)'}" stroke-width="${isMajor ? 2 : 1.2}" stroke-linecap="round"/>`;
  }).join('')}</svg>`;

  const render = (statusMsg = '', statusTone = '') => {
    const s = getState();
    const selectedItem = s.inventory.find((i) => i.uid === useInventoryUid) || null;
    if (useInventoryUid && !selectedItem) useInventoryUid = null;

    const baseValue = selectedItem ? getGiftById(selectedItem.giftId).stars : stakeStars;
    ensureValidTarget(baseValue);
    const targetGift = getGiftById(targetGiftId);
    const { chance, mult, conicCss } = calcMetrics(baseValue, targetGift.stars);

    const targetsList = GIFTS.filter((g) => {
      if (g.stars <= baseValue) return false;
      if (searchTarget.trim()) {
        return g.name.toLowerCase().includes(searchTarget.trim().toLowerCase());
      }
      return true;
    });

    const invList = s.inventory.filter((item) => {
      const g = getGiftById(item.giftId);
      if (!searchInv.trim()) return true;
      return g.name.toLowerCase().includes(searchInv.trim().toLowerCase());
    });

    root.innerHTML = `
      ${renderGameHeader('Апгрейд', 'upgrade')}

      <div class="upgrade-3col">
        <!-- Left Box: Stake -->
        <div class="upg-box">
          <div class="upg-box-title">Выберите предмет или баланс</div>
          <div class="upg-slot-center">
            ${
              selectedItem
                ? `${giftSvg(selectedItem.giftId, 78)}
                   <strong>${getGiftById(selectedItem.giftId).name}</strong>
                   <span class="text-gold">${getGiftById(selectedItem.giftId).stars} ★</span>`
                : `<svg class="upg-chevron-svg" width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
                     <path d="M12 10L23 19L34 10" stroke="#F59E0B" stroke-opacity="0.32" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
                     <path d="M10 18L23 28L36 18" stroke="#F59E0B" stroke-opacity="0.65" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
                     <path d="M8 26L23 37L38 26" stroke="#FBBF24" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
                   </svg>
                   <strong class="text-gold" id="upg-stake-val" style="font-size:22px">${stakeStars} ★</strong>`
            }
          </div>
          <div class="upg-balance-slider">
            <span class="muted" style="font-size:11px">Сумма:</span>
            <input type="range" min="10" max="${Math.max(100, s.stars)}" step="5" value="${Math.min(Math.max(100, s.stars), stakeStars)}" id="upg-bal-slider" ${spinning || selectedItem ? 'disabled' : ''} />
            <input type="number" min="1" max="100000" value="${stakeStars}" id="upg-bal-num" class="upg-num-in" ${spinning || selectedItem ? 'disabled' : ''} />
          </div>
        </div>

        <!-- Center Radar Wheel -->
        <div class="upg-radar-col">
          <div class="upg-radar-wrap" id="upg-radar-wrap">
            ${ticksSvg}
            <div class="upg-radar-disc" id="upg-wheel" style="transform:rotate(${wheelDeg}deg);background:${conicCss}"></div>
            <div class="upg-radar-inner">
              <span class="upg-chance-num" id="upg-chance-num">${chance}%</span>
              <span class="muted" id="upg-mult-val" style="font-size:11px">шанс • x${mult}</span>
              <span class="upg-status-line ${statusTone}" id="upg-status">${escapeHtml(statusMsg)}</span>
            </div>
            <div class="upg-bottom-arrow" aria-hidden="true">
              <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                <path d="M12 2L22 18H2L12 2Z" fill="#FDE047" stroke="#0F1221" stroke-width="2" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>

          <button type="button" class="btn-rubup-primary upg-go-btn" id="upg-spin-btn" ${spinning ? 'disabled' : ''}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3.5 10L8 5.5L12.5 10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>${spinning ? 'Улучшаем...' : `Улучшить (${baseValue} ★)`}</span>
          </button>
        </div>

        <!-- Right Box: Target -->
        <div class="upg-box">
          <div class="upg-box-title">Выберите цель</div>
          <div class="upg-slot-center">
            ${giftSvg(targetGift.id, 82)}
            <strong>${targetGift.name}</strong>
            <span class="text-gold" style="font-weight:800">${targetGift.stars.toLocaleString('ru-RU')} ★</span>
          </div>
          <div class="upg-presets-row">
            <button type="button" class="upg-pre-btn ${modeOver ? 'active' : ''}" id="upg-flip-btn" title="Сторона сектора">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 5.5H13M13 5.5L10 2.5M13 5.5L10 8.5M14 10.5H3M3 10.5L6 7.5M3 10.5L6 13.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button type="button" class="upg-pre-btn upg-pre-m" data-m="2">×2</button>
            <button type="button" class="upg-pre-btn upg-pre-m" data-m="4">×4</button>
            <button type="button" class="upg-pre-btn upg-pre-m" data-m="8">×8</button>
            <button type="button" class="upg-pre-btn upg-pre-c" data-c="35">35%</button>
            <button type="button" class="upg-pre-btn upg-pre-c" data-c="55">55%</button>
            <button type="button" class="upg-pre-btn upg-pre-c" data-c="75">75%</button>
          </div>
        </div>
      </div>

      <div class="upgrade-pickers-2col">
        <div class="upg-picker-panel">
          <div class="row-between" style="margin-bottom:8px">
            <strong>Мои предметы (${s.inventory.length})</strong>
            ${selectedItem ? `<button type="button" class="hub-banner-cta" id="upg-clear-inv">Использовать ★</button>` : ''}
          </div>
          <input type="text" id="upg-inv-search" class="rubup-search-in" placeholder="Поиск в инвентаре..." value="${escapeHtml(searchInv)}" />
          <div class="upg-items-grid">
            ${
              invList.length === 0
                ? '<div class="muted" style="grid-column:1/-1;text-align:center;padding:20px">Пока пусто — используйте баланс ★</div>'
                : invList
                    .map((item) => {
                      const g = getGiftById(item.giftId);
                      return `
                        <button type="button" class="upg-item-card ${item.uid === useInventoryUid ? 'active' : ''}" data-uid="${item.uid}">
                          ${giftSvg(g.id, 46)}
                          <span class="upg-ic-name">${g.name}</span>
                          <span class="text-gold" style="font-size:11px;font-weight:800">${g.stars} ★</span>
                        </button>
                      `;
                    })
                    .join('')
            }
          </div>
        </div>

        <div class="upg-picker-panel">
          <div class="row-between" style="margin-bottom:8px">
            <strong>Выберите цель</strong>
            <span class="muted">Fragment NFT</span>
          </div>
          <input type="text" id="upg-target-search" class="rubup-search-in" placeholder="Поиск подарка..." value="${escapeHtml(searchTarget)}" />
          <div class="upg-items-grid">
            ${targetsList
              .map(
                (g) => `
              <button type="button" class="upg-item-card ${g.id === targetGiftId ? 'active' : ''}" data-gid="${g.id}">
                ${giftSvg(g.id, 46)}
                <span class="upg-ic-name">${g.name}</span>
                <span class="text-gold" style="font-size:11px;font-weight:800">${g.stars.toLocaleString('ru-RU')} ★</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);

    const slider = root.querySelector('#upg-bal-slider');
    const numIn = root.querySelector('#upg-bal-num');
    const applyStakeLive = (val) => {
      stakeStars = val;
      if (numIn) numIn.value = String(stakeStars);
      if (slider) slider.value = String(Math.min(Math.max(100, getState().stars), stakeStars));
      const stakeEl = root.querySelector('#upg-stake-val');
      if (stakeEl) stakeEl.textContent = `${stakeStars} ★`;
      ensureValidTarget(stakeStars);
      const tGift = getGiftById(targetGiftId);
      const m = calcMetrics(stakeStars, tGift.stars);
      const chEl = root.querySelector('#upg-chance-num');
      const muEl = root.querySelector('#upg-mult-val');
      const whEl = root.querySelector('#upg-wheel');
      const btnSpan = root.querySelector('#upg-spin-btn span');
      if (chEl) chEl.textContent = `${m.chance}%`;
      if (muEl) muEl.textContent = `шанс • x${m.mult}`;
      if (whEl) whEl.style.background = m.conicCss;
      if (btnSpan) btnSpan.textContent = `Улучшить (${stakeStars} ★)`;
    };

    if (slider) {
      slider.oninput = () => {
        if (spinning) return;
        applyStakeLive(Math.max(1, Number(slider.value) || 10));
      };
      slider.onchange = () => render();
    }
    if (numIn) {
      numIn.onchange = () => {
        if (spinning) return;
        stakeStars = Math.max(1, Math.min(100000, Math.floor(Number(numIn.value) || 10)));
        render();
      };
    }

    const clearInv = root.querySelector('#upg-clear-inv');
    if (clearInv) {
      clearInv.onclick = () => {
        if (spinning) return;
        useInventoryUid = null;
        render();
      };
    }

    root.querySelector('#upg-flip-btn').onclick = () => {
      if (spinning) return;
      modeOver = !modeOver;
      playSound('click');
      render();
    };

    root.querySelectorAll('.upg-pre-m').forEach((btn) => {
      btn.onclick = () => {
        if (spinning) return;
        const desired = baseValue * Number(btn.dataset.m);
        const cands = GIFTS.filter((g) => g.stars > baseValue);
        if (cands.length) {
          targetGiftId = cands.reduce((a, b) => (Math.abs(b.stars - desired) < Math.abs(a.stars - desired) ? b : a)).id;
          playSound('click');
          render();
        }
      };
    });

    root.querySelectorAll('.upg-pre-c').forEach((btn) => {
      btn.onclick = () => {
        if (spinning) return;
        const wantChance = Number(btn.dataset.c);
        const desired = Math.round((baseValue * 92) / wantChance);
        const cands = GIFTS.filter((g) => g.stars > baseValue);
        if (cands.length) {
          targetGiftId = cands.reduce((a, b) => (Math.abs(b.stars - desired) < Math.abs(a.stars - desired) ? b : a)).id;
          playSound('click');
          render();
        }
      };
    });

    root.querySelector('#upg-inv-search').oninput = (e) => {
      if (spinning) return;
      searchInv = e.target.value;
      render();
      const el = root.querySelector('#upg-inv-search');
      if (el) {
        el.focus();
        el.setSelectionRange(searchInv.length, searchInv.length);
      }
    };

    root.querySelector('#upg-target-search').oninput = (e) => {
      if (spinning) return;
      searchTarget = e.target.value;
      render();
      const el = root.querySelector('#upg-target-search');
      if (el) {
        el.focus();
        el.setSelectionRange(searchTarget.length, searchTarget.length);
      }
    };

    root.querySelectorAll('.upg-item-card[data-uid]').forEach((btn) => {
      btn.onclick = () => {
        if (spinning) return;
        useInventoryUid = btn.dataset.uid;
        playSound('click');
        render();
      };
    });

    root.querySelectorAll('.upg-item-card[data-gid]').forEach((btn) => {
      btn.onclick = () => {
        if (spinning) return;
        targetGiftId = btn.dataset.gid;
        playSound('click');
        render();
      };
    });

    root.querySelector('#upg-spin-btn').onclick = () => {
      if (spinning) return;
      if (selectedItem) {
        removeGift(selectedItem.uid);
        useInventoryUid = null;
      } else {
        const res = placeBet(stakeStars, 'Апгрейд');
        if (!res.ok) return;
      }

      spinning = true;
      const win = Math.random() * 100 < chance;
      const sliceDeg = (chance / 100) * 360;
      let targetAngle;
      if (!modeOver) {
        targetAngle = win
          ? 6 + Math.random() * Math.max(4, sliceDeg - 12)
          : sliceDeg + 6 + Math.random() * Math.max(8, 354 - sliceDeg);
      } else {
        const startOver = 360 - sliceDeg;
        targetAngle = win
          ? startOver + 6 + Math.random() * Math.max(4, sliceDeg - 12)
          : 6 + Math.random() * Math.max(8, startOver - 12);
      }

      // Bottom pointer sits at 180deg clockwise from 12 o'clock
      wheelDeg += 1440 + ((180 - targetAngle - (wheelDeg % 360) + 360) % 360);

      // Mutate existing DOM in-place so #upg-wheel keeps its CSS transition
      const wrapEl = root.querySelector('#upg-radar-wrap');
      const wheelEl = root.querySelector('#upg-wheel');
      const statusEl = root.querySelector('#upg-status');
      const spinBtn = root.querySelector('#upg-spin-btn');
      if (spinBtn) {
        spinBtn.disabled = true;
        const label = spinBtn.querySelector('span');
        if (label) label.textContent = 'Улучшаем...';
      }
      if (statusEl) {
        statusEl.textContent = 'Крутим...';
        statusEl.className = 'upg-status-line';
      }
      root
        .querySelectorAll('#upg-bal-slider, #upg-bal-num, #upg-clear-inv, #upg-inv-search, #upg-target-search, .upg-pre-btn, .upg-item-card')
        .forEach((el) => {
          el.disabled = true;
        });

      requestAnimationFrame(() => {
        if (wrapEl) wrapEl.classList.add('spinning');
        if (wheelEl) {
          void wheelEl.offsetWidth;
          wheelEl.style.transform = `rotate(${wheelDeg}deg)`;
        }
      });

      clearTickTimers();
      [40, 130, 230, 340, 470, 620, 790, 980, 1200, 1450, 1740, 2080, 2480, 2940, 3450].forEach((ms) => {
        tickTimers.push(setTimeout(() => playSound('tick'), ms));
      });

      spinTimer = setTimeout(() => {
        clearTickTimers();
        spinning = false;
        if (win) {
          addGift(targetGift.id, 'Успешный апгрейд');
          recordBetResult('Апгрейд', baseValue, 0, Number(mult));
          playSound('bigwin');
          haptic('success');
          showToast(`Апгрейд успешен! Выпал ${targetGift.name}`);
          render(`Выпало: ${targetGift.name}!`, 'win');
        } else {
          recordBetResult('Апгрейд', baseValue, 0, 0);
          playSound('lose');
          haptic('error');
          showToast('Апгрейд не прошёл', 'error');
          render('Не повезло', 'lose');
        }
      }, 3900);
    };
  };

  render();
  return () => {
    if (spinTimer) clearTimeout(spinTimer);
    clearTickTimers();
  };
}

/* ==================================================
   2. ШТОРМ (6x5 Cascade Slot like RubUP)
   ================================================== */
function mountStorm(root, onBack) {
  const SYMBOLS = [
    { id: 'durovs_cap', mult: 0.25 },
    { id: 'plush_pepe', mult: 0.65 },
    { id: 'magic_potion', mult: 0.35 },
    { id: 'lol_pop', mult: 0.2 },
    { id: 'happy_brownie', mult: 0.3 },
    { id: 'ion_gem', mult: 0.5 },
    { id: 'signet_ring', mult: 0.45 }
  ];
  const BOMB_MULTS = [2, 3, 5, 10, 25, 50, 100];

  let bet = 100;
  let doubleChance = false;
  let fastMode = false;
  let autoSpin = false;
  let spinning = false;
  let lastWin = 0;
  let board = [];
  let highlightedSet = new Set();
  const timers = [];

  const rollCell = () => {
    const bombProb = doubleChance ? 0.08 : 0.045;
    if (Math.random() < bombProb) {
      const m = BOMB_MULTS[Math.floor(Math.random() * BOMB_MULTS.length)];
      return { kind: 'bomb', mult: m };
    }
    const sym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    return { kind: 'sym', id: sym.id, base: sym.mult };
  };

  const initBoard = () => {
    board = Array.from({ length: 30 }, rollCell);
  };
  initBoard();

  const render = (statusMsg = 'Соберите 8+ одинаковых подарков!') => {
    const effBet = doubleChance ? Math.round(bet * 1.5) : bet;
    const bonusCost = bet * 25;

    root.innerHTML = `
      ${renderGameHeader('Шторм 6×5', 'storm')}

      <div class="storm-stage">
        <div class="storm-top-info">
          <span class="storm-status-pill">${statusMsg}</span>
          ${lastWin > 0 ? `<span class="storm-win-pill">+${lastWin.toLocaleString('ru-RU')} ★</span>` : ''}
        </div>

        <div class="storm-main-row">
          <div class="storm-grid-6x5">
            ${board
              .map((cell, idx) => {
                const isHit = highlightedSet.has(idx);
                if (cell.kind === 'bomb') {
                  return `
                    <div class="storm-cell bomb ${isHit ? 'hit-pop' : ''}">
                      ${UI_ICONS.diamond}
                      <span class="storm-bomb-txt">${cell.mult}x</span>
                    </div>
                  `;
                }
                return `
                  <div class="storm-cell ${isHit ? 'hit-pop' : ''}">
                    <img src="${getGiftById(cell.id).image}" alt="" />
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="storm-side-crystal">
            ${UI_ICONS.diamond}
            <strong>500x</strong>
            <span class="muted" style="font-size:10px">MAX</span>
          </div>
        </div>

        <div class="storm-bottom-bar">
          <button type="button" class="storm-buy-bonus" id="storm-bonus-btn" ${spinning ? 'disabled' : ''}>
            <strong>Купить бонус</strong>
            <span class="text-gold">${bonusCost.toLocaleString('ru-RU')} ★</span>
          </button>

          <button type="button" class="storm-double-btn ${doubleChance ? 'active' : ''}" id="storm-dbl-btn" ${spinning ? 'disabled' : ''}>
            <strong>Двойной шанс</strong>
            <span>Ставка ${effBet} ★</span>
          </button>

          <div class="storm-bet-stepper">
            <button type="button" id="storm-bet-minus" ${spinning ? 'disabled' : ''}>−</button>
            <strong class="text-gold">${bet} ★</strong>
            <button type="button" id="storm-bet-plus" ${spinning ? 'disabled' : ''}>+</button>
          </div>

          <button type="button" class="storm-mini-toggle ${fastMode ? 'active' : ''}" id="storm-fast-btn" ${spinning ? 'disabled' : ''}>
            ⚡ ${fastMode ? 'Быстро' : 'Обычно'}
          </button>

          <button type="button" class="storm-mini-toggle ${autoSpin ? 'active' : ''}" id="storm-auto-btn">
            ↻ Авто
          </button>

          <button type="button" class="storm-spin-circle ${spinning ? 'spinning' : ''}" id="storm-spin-btn" ${spinning ? 'disabled' : ''}>
            ⟳
          </button>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);

    root.querySelector('#storm-bet-minus').onclick = () => {
      if (spinning) return;
      bet = Math.max(10, Math.floor(bet / 2));
      playSound('click');
      render();
    };
    root.querySelector('#storm-bet-plus').onclick = () => {
      if (spinning) return;
      bet = Math.min(5000, bet * 2);
      playSound('click');
      render();
    };
    root.querySelector('#storm-dbl-btn').onclick = () => {
      if (spinning) return;
      doubleChance = !doubleChance;
      playSound('click');
      render();
    };
    root.querySelector('#storm-fast-btn').onclick = () => {
      if (spinning) return;
      fastMode = !fastMode;
      playSound('click');
      render();
    };
    root.querySelector('#storm-auto-btn').onclick = () => {
      autoSpin = !autoSpin;
      playSound('click');
      render();
      if (autoSpin && !spinning) runSpin(false);
    };

    const runSpin = (isBonus = false) => {
      if (spinning) return;
      const stake = isBonus ? bet * 25 : doubleChance ? Math.round(bet * 1.5) : bet;
      const res = placeBet(stake, isBonus ? 'Шторм (Бонус)' : 'Шторм');
      if (!res.ok) {
        autoSpin = false;
        return;
      }

      spinning = true;
      lastWin = 0;
      highlightedSet.clear();
      initBoard();
      if (isBonus) {
        // Guarantee extra multiplier bombs & match cluster in bonus buy
        board[2] = { kind: 'bomb', mult: 10 };
        board[14] = { kind: 'bomb', mult: 25 };
        for (let k = 6; k < 14; k++) board[k] = { kind: 'sym', id: 'plush_pepe', base: 0.65 };
      }
      playSound('tick');
      render('Шторм крутится...');

      const stepMs = fastMode ? 280 : 620;
      let totalRoundWin = 0;

      const resolveCascade = () => {
        const counts = {};
        board.forEach((c, idx) => {
          if (c.kind === 'sym') {
            if (!counts[c.id]) counts[c.id] = [];
            counts[c.id].push(idx);
          }
        });
        const winGroups = Object.entries(counts).filter(([, idxs]) => idxs.length >= 8);
        if (winGroups.length === 0) {
          spinning = false;
          if (totalRoundWin > 0) {
            recordBetResult('Шторм', stake, totalRoundWin, Number((totalRoundWin / stake).toFixed(2)));
            playSound(totalRoundWin >= stake * 3 ? 'bigwin' : 'win');
            showToast(`Шторм принёс +${totalRoundWin.toLocaleString('ru-RU')} ★!`);
            render(`Общий выигрыш: +${totalRoundWin.toLocaleString('ru-RU')} ★`);
          } else {
            recordBetResult('Шторм', stake, 0, 0);
            render('Попробуйте ещё спин!');
          }
          if (autoSpin) {
            const id = setTimeout(() => runSpin(false), fastMode ? 350 : 750);
            timers.push(id);
          }
          return;
        }

        highlightedSet = new Set();
        let stepWin = 0;
        winGroups.forEach(([symId, idxs]) => {
          idxs.forEach((i) => highlightedSet.add(i));
          const symObj = SYMBOLS.find((s) => s.id === symId) || SYMBOLS[0];
          stepWin += Math.round(bet * symObj.base * (idxs.length - 6));
        });

        let bombSum = 0;
        board.forEach((c, idx) => {
          if (c.kind === 'bomb') {
            bombSum += c.mult;
            highlightedSet.add(idx);
          }
        });
        if (bombSum > 0) stepWin *= Math.min(25, bombSum);

        totalRoundWin += stepWin;
        lastWin = totalRoundWin;
        playSound('gem');
        render(`Каскад! +${stepWin} ★`);

        const id = setTimeout(() => {
          highlightedSet.forEach((idx) => {
            board[idx] = rollCell();
          });
          highlightedSet.clear();
          resolveCascade();
        }, stepMs);
        timers.push(id);
      };

      const startId = setTimeout(resolveCascade, fastMode ? 240 : 480);
      timers.push(startId);
    };

    root.querySelector('#storm-spin-btn').onclick = () => runSpin(false);
    root.querySelector('#storm-bonus-btn').onclick = () => runSpin(true);
  };

  render();
  return () => {
    autoSpin = false;
    timers.forEach(clearTimeout);
  };
}

/* ==================================================
   3. РАКЕТКА (RubUP 2-Col Crash + Countdown + AutoCashout)
   ================================================== */
function mountRocket(root, onBack) {
  let bet = 10;
  let phase = 'waiting'; // waiting | flying | crashed
  let mult = 1.0;
  let crashAt = 2.5;
  let autoCash = true;
  let autoCashVal = 2.0;
  let myActiveBet = 0;
  let countdown = 5.0;
  let history = [1.0, 1.14, 4.68, 1.91, 15.82, 2.42, 1.06, 2.56, 2.17];
  let bots = [];
  let rafId = null;
  let lastTs = performance.now();
  let flyStartTs = 0;
  let particles = [];

  const stars = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 1.5,
    s: 0.03 + Math.random() * 0.08
  }));

  const genBots = () => {
    bots = [
      { name: 'Moone', bet: 585, target: 1.4 + Math.random() * 3.5, cashed: false, col: '#8B5CF6' },
      { name: '!G|O|A|T!', bet: 42, target: 1.8 + Math.random() * 2.2, cashed: false, col: '#3B82F6' },
      { name: 'Савельев', bet: 30, target: 1.2 + Math.random() * 1.4, cashed: false, col: '#06B6D4' },
      { name: 'wnepsssss', bet: 50, target: 2.1 + Math.random() * 4.0, cashed: false, col: '#6366F1' },
      { name: 'Yung fimoz', bet: 18, target: 1.5 + Math.random() * 2.0, cashed: false, col: '#EC4899' }
    ];
  };
  genBots();

  const stopRaf = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const renderLeftAndTop = () => {
    const histEl = root.querySelector('#rocket-hist-strip');
    if (histEl) {
      histEl.innerHTML = history
        .slice(0, 10)
        .map(
          (h) => `<span class="rocket-hchip ${h >= 10 ? 'gold' : h >= 2 ? 'blue' : ''}">${h.toFixed(2).replace('.', ',')}×</span>`
        )
        .join('');
    }
    const botsEl = root.querySelector('#rocket-bots-list');
    const bankEl = root.querySelector('#rocket-bank-txt');
    const totalBank = bots.reduce((a, b) => a + b.bet, myActiveBet);
    if (bankEl) bankEl.textContent = `Игроков ${bots.length + (myActiveBet ? 1 : 0)} • банк ${totalBank} ★`;
    if (botsEl) {
      botsEl.innerHTML = [
        ...(myActiveBet > 0
          ? [{ name: `${getState().user.name} (Вы)`, bet: myActiveBet, cashed: false, col: '#22C55E', isMe: true }]
          : []),
        ...bots
      ]
        .map(
          (b) => `
        <div class="rocket-bot-row ${b.cashed ? 'cashed' : ''}">
          <span class="rocket-bot-av" style="background:${b.col}">${b.name[0]}</span>
          <div style="min-width:0;flex:1">
            <div class="rocket-bot-name">${escapeHtml(b.name)}</div>
            <div class="text-gold" style="font-size:11px;font-weight:700">${b.bet} ★</div>
          </div>
          ${b.cashed ? `<span class="text-lime" style="font-size:11px;font-weight:800">${b.target.toFixed(2)}×</span>` : ''}
        </div>
      `
        )
        .join('');
    }

    const actBtn = root.querySelector('#rocket-action-btn');
    if (actBtn) {
      if (phase === 'waiting') {
        actBtn.disabled = myActiveBet > 0;
        actBtn.textContent = myActiveBet > 0 ? `Ставка принята (${myActiveBet} ★)` : `Поставить ${bet} ★`;
      } else if (phase === 'flying') {
        if (myActiveBet > 0) {
          actBtn.disabled = false;
          actBtn.textContent = `Забрать ${Math.round(myActiveBet * mult)} ★`;
          actBtn.classList.add('cashout-ready');
        } else {
          actBtn.disabled = true;
          actBtn.textContent = 'Раунд идёт...';
          actBtn.classList.remove('cashout-ready');
        }
      } else {
        actBtn.disabled = true;
        actBtn.textContent = `Краш ${crashAt.toFixed(2)}×`;
        actBtn.classList.remove('cashout-ready');
      }
    }
  };

  const rocketImg = spriteToImage(GAME_SPRITES.rocket);
  const drawFlame = (c, x, y, ang, scale = 1, now = performance.now()) => {
    const flicker = 0.85 + Math.sin(now * 0.045) * 0.2 + Math.random() * 0.15;
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    const gl = c.createRadialGradient(-44 * scale, 0, 2, -44 * scale, 0, 28 * scale);
    gl.addColorStop(0, 'rgba(251, 146, 60, 0.65)');
    gl.addColorStop(1, 'rgba(251, 146, 60, 0)');
    c.fillStyle = gl;
    c.beginPath();
    c.arc(-44 * scale, 0, 28 * scale, 0, Math.PI * 2);
    c.fill();

    // Outer orange flame
    c.fillStyle = '#F97316';
    c.beginPath();
    c.moveTo(-38 * scale, -8 * scale);
    c.quadraticCurveTo((-68 - 18 * flicker) * scale, 0, -38 * scale, 8 * scale);
    c.closePath();
    c.fill();

    // Inner bright core
    c.fillStyle = '#FEF08A';
    c.beginPath();
    c.moveTo(-38 * scale, -4.5 * scale);
    c.quadraticCurveTo((-56 - 10 * flicker) * scale, 0, -38 * scale, 4.5 * scale);
    c.closePath();
    c.fill();
    c.restore();
  };

  const drawCanvas = (dt) => {
    const canvas = root.querySelector('#rocket-canvas');
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 380;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const c = canvas.getContext('2d');
    c.save();
    c.scale(dpr, dpr);
    c.clearRect(0, 0, w, h);

    // Night sky stars
    stars.forEach((s) => {
      if (phase === 'flying') {
        s.x -= s.s * dt * 1.4;
        s.y += s.s * dt * 0.6;
      }
      if (s.x < 0) s.x = 1;
      if (s.y > 1) s.y = 0;
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.beginPath();
      c.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      c.fill();
    });

    // Layered fluffy clouds silhouette
    c.fillStyle = '#191E36';
    for (let cx = -20; cx <= w + 60; cx += 56) {
      c.beginPath();
      c.arc(cx, h - 4, 34, 0, Math.PI * 2);
      c.arc(cx + 26, h - 14, 24, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = 'rgba(129, 140, 248, 0.22)';
    c.lineWidth = 2;
    c.beginPath();
    for (let cx = -20; cx <= w + 60; cx += 56) {
      c.arc(cx + 26, h - 14, 24, Math.PI * 1.15, Math.PI * 1.85);
    }
    c.stroke();

    if (phase === 'waiting') {
      // Launchpad detailed rocket on bottom left
      const rx = 86;
      const ry = h - 46;
      c.save();
      c.translate(rx, ry);
      c.rotate(-0.26);
      if (rocketImg.complete && rocketImg.naturalWidth > 0) {
        c.drawImage(rocketImg, -48, -28, 96, 56);
      }
      c.restore();

      // Center countdown ring
      const cx = w / 2;
      const cy = h / 2 - 20;
      const pct = Math.max(0, countdown / 5);
      c.strokeStyle = 'rgba(255,255,255,0.12)';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(cx, cy, 42, 0, Math.PI * 2);
      c.stroke();

      c.strokeStyle = '#6366F1';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(cx, cy, 42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      c.stroke();

      c.fillStyle = '#FFFFFF';
      c.font = '900 32px Outfit, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(Math.ceil(countdown)), cx, cy + 2);
    } else {
      const progress = Math.min(1, Math.log(mult) / Math.log(7));
      const padL = 44;
      const padB = h - 38;
      const px = padL + progress * (w - 110);
      const py = padB - Math.pow(progress, 0.78) * (h - 110);

      // Curve
      const col = phase === 'crashed' ? '#FF4757' : '#818CF8';
      const grad = c.createLinearGradient(0, py, 0, padB);
      grad.addColorStop(0, phase === 'crashed' ? 'rgba(255,71,87,0.32)' : 'rgba(99,102,241,0.34)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      c.beginPath();
      c.moveTo(padL, padB);
      c.quadraticCurveTo((padL + px) * 0.55, padB, px, py);
      c.lineTo(px, padB);
      c.closePath();
      c.fillStyle = grad;
      c.fill();

      c.beginPath();
      c.moveTo(padL, padB);
      c.quadraticCurveTo((padL + px) * 0.55, padB, px, py);
      c.strokeStyle = col;
      c.lineWidth = 4;
      c.stroke();

      if (phase === 'flying') {
        particles.push({
          x: px - 12,
          y: py + 6,
          vx: -60 - Math.random() * 50,
          vy: 20 + Math.random() * 35,
          life: 0.4,
          col: '#F59E0B',
          r: 4
        });
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
        else {
          c.globalAlpha = Math.max(0, p.life * 2.2);
          c.fillStyle = p.col;
          c.beginPath();
          c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.globalAlpha = 1;

      if (phase === 'flying') {
        const ang = -0.34 - progress * 0.22;
        drawFlame(c, px, py, ang, 0.95);
        c.save();
        c.translate(px, py);
        c.rotate(ang);
        if (rocketImg.complete && rocketImg.naturalWidth > 0) {
          c.drawImage(rocketImg, -46, -27, 92, 54);
        }
        c.restore();
      }

      c.fillStyle = phase === 'crashed' ? '#FF4757' : '#FFFFFF';
      c.font = '900 44px Outfit, sans-serif';
      c.textAlign = 'center';
      c.fillText(`${mult.toFixed(2)}×`, w / 2, h / 2 - 14);
      if (phase === 'crashed') {
        c.fillStyle = '#FCA5A5';
        c.font = '700 14px Inter, sans-serif';
        c.fillText('РАКЕТА УЛЕТЕЛА', w / 2, h / 2 + 20);
      }
    }

    c.restore();
  };

  root.innerHTML = `
    ${renderGameHeader('Ракетка', 'rocket')}

    <div class="rubup-2col">
      <div class="rubup-left-panel">
        <div class="bet-amount-card">
          <div class="muted" style="font-size:11px;margin-bottom:4px">Сумма ставки</div>
          <div class="rubup-bet-box">
            <span class="text-gold">★</span>
            <input type="number" min="1" max="50000" value="${bet}" id="rocket-bet-in" />
            <button type="button" class="bet-inline-chip" id="r-half">1/2</button>
            <button type="button" class="bet-inline-chip" id="r-dbl">2× </button>
            <button type="button" class="bet-inline-chip" id="r-max">МАКС</button>
          </div>
        </div>

        <div class="bet-amount-card">
          <div class="row-between" style="margin-bottom:6px">
            <span class="muted" style="font-size:12px">Автовывод</span>
            <input type="checkbox" id="rocket-auto-chk" ${autoCash ? 'checked' : ''} />
          </div>
          <div class="rubup-bet-box" style="margin-bottom:6px">
            <span class="muted">×</span>
            <input type="number" step="0.1" min="1.1" max="50" value="${autoCashVal.toFixed(2)}" id="rocket-auto-in" />
          </div>
          <div class="bet-quick-row bet-quick-5" style="margin-bottom:0">
            ${[1.5, 2, 3, 5, 10]
              .map((m) => `<button type="button" class="quick-bet-btn r-pre" data-m="${m}">${m}×</button>`)
              .join('')}
          </div>
        </div>

        <button type="button" class="btn-rubup-primary" id="rocket-action-btn">Поставить ${bet} ★</button>

        <div class="bet-amount-card" style="margin-top:4px">
          <div class="row-between" style="margin-bottom:6px">
            <strong style="font-size:12.5px">Игроки раунда</strong>
            <span class="muted" id="rocket-bank-txt" style="font-size:11px"></span>
          </div>
          <div id="rocket-bots-list" class="rocket-bots-list"></div>
        </div>
      </div>

      <div class="rubup-right-stage rocket-stage-wrap">
        <div class="rocket-hist-strip" id="rocket-hist-strip"></div>
        <canvas id="rocket-canvas" class="rocket-canvas"></canvas>
      </div>
    </div>
  `;

  bindHeaderActions(root, onBack);
  renderLeftAndTop();

  const betIn = root.querySelector('#rocket-bet-in');
  betIn.oninput = () => {
    bet = Math.max(1, Math.floor(Number(betIn.value) || 1));
    renderLeftAndTop();
  };
  root.querySelector('#r-half').onclick = () => {
    bet = Math.max(1, Math.floor(bet / 2));
    betIn.value = String(bet);
    renderLeftAndTop();
  };
  root.querySelector('#r-dbl').onclick = () => {
    bet = Math.min(50000, bet * 2);
    betIn.value = String(bet);
    renderLeftAndTop();
  };
  root.querySelector('#r-max').onclick = () => {
    bet = Math.max(1, getState().stars);
    betIn.value = String(bet);
    renderLeftAndTop();
  };

  root.querySelector('#rocket-auto-chk').onchange = (e) => {
    autoCash = e.target.checked;
  };
  const autoIn = root.querySelector('#rocket-auto-in');
  autoIn.oninput = () => {
    autoCashVal = Math.max(1.1, Math.min(50, Number(autoIn.value) || 2.0));
  };
  root.querySelectorAll('.r-pre').forEach((btn) => {
    btn.onclick = () => {
      autoCashVal = Number(btn.dataset.m);
      autoIn.value = autoCashVal.toFixed(2);
      playSound('click');
    };
  });

  const cashoutUser = (isAuto = false) => {
    if (phase !== 'flying' || myActiveBet <= 0) return;
    const prize = Math.round(myActiveBet * mult);
    recordBetResult('Ракетка', myActiveBet, prize, mult);
    myActiveBet = 0;
    playSound(mult >= 3 ? 'bigwin' : 'win');
    haptic('success');
    showToast(`${isAuto ? 'Автовывод! ' : 'Забрали! '}+${prize} ★ (${mult.toFixed(2)}×)`);
    renderLeftAndTop();
  };

  root.querySelector('#rocket-action-btn').onclick = () => {
    if (phase === 'waiting' && myActiveBet === 0) {
      const res = placeBet(bet, 'Ракетка');
      if (!res.ok) return;
      myActiveBet = bet;
      renderLeftAndTop();
    } else if (phase === 'flying' && myActiveBet > 0) {
      cashoutUser(false);
    }
  };

  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (phase === 'waiting') {
      countdown -= dt;
      if (countdown <= 0) {
        phase = 'flying';
        mult = 1.0;
        flyStartTs = now;
        particles = [];
        const r = Math.random();
        crashAt = r < 0.1 ? 1.06 : Number((1 / (1 - Math.random() * 0.88)).toFixed(2));
        playSound('plane');
        renderLeftAndTop();
      }
    } else if (phase === 'flying') {
      const elapsed = (now - flyStartTs) / 1000;
      mult = Number(Math.pow(Math.E, 0.175 * elapsed).toFixed(2));

      let botsChanged = false;
      bots.forEach((b) => {
        if (!b.cashed && mult >= b.target && b.target < crashAt) {
          b.cashed = true;
          botsChanged = true;
        }
      });

      if (autoCash && myActiveBet > 0 && mult >= autoCashVal && autoCashVal < crashAt) {
        mult = autoCashVal;
        cashoutUser(true);
      }

      if (mult >= crashAt) {
        phase = 'crashed';
        mult = crashAt;
        history.unshift(crashAt);
        if (myActiveBet > 0) {
          recordBetResult('Ракетка', myActiveBet, 0, 0);
          myActiveBet = 0;
          showToast(`Краш на ${crashAt.toFixed(2)}×`, 'error');
        }
        playSound('crash');
        renderLeftAndTop();
        countdown = 2.6; // crash display pause
      } else if (botsChanged || myActiveBet > 0) {
        renderLeftAndTop();
      }
    } else if (phase === 'crashed') {
      countdown -= dt;
      if (countdown <= 0) {
        phase = 'waiting';
        countdown = 5.0;
        mult = 1.0;
        genBots();
        renderLeftAndTop();
      }
    }

    drawCanvas(dt);
    rafId = requestAnimationFrame(loop);
  };

  rafId = requestAnimationFrame(loop);
  return stopRaf;
}

/* ==================================================
   4. КЕЙС-БАТЛ PvP
   ================================================== */
function mountCaseBattle(root, onBack) {
  const paidCases = CASES.filter((c) => c.price > 0);
  let selectedId = paidCases[0].id;
  let battling = false;
  let timer = null;

  const render = (resHtml = '') => {
    const box = paidCases.find((c) => c.id === selectedId) || paidCases[0];
    const s = getState();

    root.innerHTML = `
      ${renderGameHeader('Кейс-батл PvP', 'cases_pvp')}

      <div class="panel-card">
        <strong style="display:block;margin-bottom:8px">Выберите кейс для дуэли 1 на 1:</strong>
        <div class="ufc-history-strip">
          ${paidCases
            .map(
              (c) => `
            <button type="button" class="history-chip inline-flex-ic ${c.id === selectedId ? 'blue' : ''} cb-pick" data-cid="${c.id}" ${battling ? 'disabled' : ''}>
              <img src="${c.image}" style="width:20px;height:20px;border-radius:5px;object-fit:cover" alt="" />
              ${c.name} (${c.price} ★)
            </button>
          `
            )
            .join('')}
        </div>

        <div class="cb-arena">
          <div class="cb-side">
            <span class="cb-tag you">${escapeHtml(s.user.name)} (Вы)</span>
            <div class="cb-slot" id="cb-slot-you">
              <img src="${box.image}" alt="${box.name}" style="width:76px;height:76px;border-radius:16px;object-fit:cover" />
              <span class="muted">Готов</span>
            </div>
          </div>
          <div class="cb-vs">VS</div>
          <div class="cb-side">
            <span class="cb-tag bot">CryptoWhale</span>
            <div class="cb-slot" id="cb-slot-bot">
              <img src="${box.image}" alt="${box.name}" style="width:76px;height:76px;border-radius:16px;object-fit:cover" />
              <span class="muted">Бот</span>
            </div>
          </div>
        </div>

        ${resHtml}

        <button type="button" class="btn-rubup-primary" id="cb-go-btn" ${battling ? 'disabled' : ''}>
          ${battling ? 'Открываем кейсы...' : `⚔ Начать батл за ${box.price} ★`}
        </button>
      </div>
    `;

    bindHeaderActions(root, onBack);
    root.querySelectorAll('.cb-pick').forEach((b) => {
      b.onclick = () => {
        if (battling) return;
        selectedId = b.dataset.cid;
        playSound('click');
        render();
      };
    });

    root.querySelector('#cb-go-btn').onclick = () => {
      if (battling) return;
      const res = placeBet(box.price, `Кейс-батл «${box.name}»`);
      if (!res.ok) return;

      battling = true;
      playSound('tick');
      const drops = box.drops.map(getGiftById);
      const yourGift = pickWeightedGift(drops);
      const botGift = pickWeightedGift(drops);

      const youEl = root.querySelector('#cb-slot-you');
      const botEl = root.querySelector('#cb-slot-bot');
      if (youEl) youEl.classList.add('spinning');
      if (botEl) botEl.classList.add('spinning');

      timer = setTimeout(() => {
        battling = false;
        const win = yourGift.stars >= botGift.stars;
        const total = yourGift.stars + botGift.stars;
        if (win) {
          addStars(total, `Победа в Кейс-батл (${yourGift.name} + ${botGift.name})`);
          recordBetResult('Кейс-батл', box.price, total, Number((total / box.price).toFixed(2)));
          playSound('bigwin');
          haptic('success');
          showToast(`Победа! Забрали оба дропа: +${total} ★`);
        } else {
          recordBetResult('Кейс-батл', box.price, 0, 0);
          playSound('lose');
          haptic('error');
          showToast(`Соперник выбил дороже (${botGift.stars} ★)`, 'error');
        }

        render(`
          <div class="cb-result-banner ${win ? 'win' : 'lose'}">
            <div>Вы: <strong>${yourGift.name}</strong> (${yourGift.stars}★) vs Бот: <strong>${botGift.name}</strong> (${botGift.stars}★)</div>
            <strong>${win ? `ПОБЕДА! +${total} ★` : 'ПОРАЖЕНИЕ'}</strong>
          </div>
        `);
      }, 1500);
    };
  };

  render();
  return () => {
    if (timer) clearTimeout(timer);
  };
}


/* ==================================================
   5. РЕЙС (RubUP Red Biplane over Night Island)
   ================================================== */
function mountFlight(root, onBack) {
  let bet = 20;
  let running = false;
  let crashed = false;
  let mult = 1.0;
  let heightM = 0;
  let distM = 0;
  let speedLv = 1;
  let waterProtect = false;
  let crashDist = 300;
  let rafId = null;
  let lastTs = performance.now();

  const stopRaf = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const biplaneImg = spriteToImage(GAME_SPRITES.biplane);
  const drawFlight = (dt) => {
    const canvas = root.querySelector('#flight-canvas');
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 300;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const c = canvas.getContext('2d');
    c.save();
    c.scale(dpr, dpr);

    // Night ocean sky gradient
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#071B44');
    sky.addColorStop(0.75, '#0D2B5C');
    sky.addColorStop(1, '#081833');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);

    // Distant silhouette clouds & ruins
    const scrollX = (distM * 1.4) % w;
    c.fillStyle = 'rgba(20, 52, 99, 0.55)';
    for (let i = -1; i <= 2; i++) {
      const ox = i * 320 - (scrollX % 320);
      c.beginPath();
      c.ellipse(ox + 120, h - 42, 130, 34, 0, Math.PI, Math.PI * 2);
      c.fill();
    }

    // Ocean wave strip
    c.fillStyle = '#0A254E';
    c.fillRect(0, h - 36, w, 36);
    c.strokeStyle = 'rgba(96, 165, 250, 0.25)';
    c.lineWidth = 2;
    c.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const wy = h - 34 + Math.sin((x + distM * 2) * 0.05) * 3;
      if (x === 0) c.moveTo(x, wy);
      else c.lineTo(x, wy);
    }
    c.stroke();

    // Island runway at start
    if (distM < 220) {
      const rwX = 40 - distM * 1.2;
      c.fillStyle = '#1E293B';
      c.fillRect(rwX, h - 44, 150, 10);
      c.strokeStyle = '#FBBF24';
      c.setLineDash([8, 8]);
      c.beginPath();
      c.moveTo(rwX + 10, h - 39);
      c.lineTo(rwX + 140, h - 39);
      c.stroke();
      c.setLineDash([]);
    }

    // Detailed Red Biplane + Spinning Propeller + Slipstream
    const planeX = running || crashed ? Math.min(w * 0.56, 95 + distM * 0.45) : 95;
    const planeY = running ? Math.max(58, h - 56 - heightM * 1.3) : crashed ? h - 24 : h - 56;
    const bpAngle = crashed ? 0.45 : running ? -0.13 : 0;

    if (running) {
      c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(planeX - 28, planeY - 14);
      c.lineTo(planeX - 66, planeY - 10);
      c.moveTo(planeX - 26, planeY + 8);
      c.lineTo(planeX - 58, planeY + 12);
      c.stroke();
    }

    c.save();
    c.translate(planeX, planeY);
    c.rotate(bpAngle);
    if (biplaneImg.complete && biplaneImg.naturalWidth > 0) {
      c.drawImage(biplaneImg, -48, -30, 96, 60);
    }
    // Live spinning propeller blur disc
    const propH = running ? 11 + Math.abs(Math.sin(performance.now() * 0.06)) * 10 : 14;
    c.fillStyle = 'rgba(226, 232, 240, 0.55)';
    c.beginPath();
    c.ellipse(42, 3, 3.2, propH, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();

    if (running) {
      c.fillStyle = '#FFFFFF';
      c.font = '900 13px Outfit, sans-serif';
      c.textAlign = 'center';
      c.fillText(`×${mult.toFixed(2)}`, planeX, planeY - 24);
    }

    c.restore();
  };

  const updateHud = () => {
    const hEl = root.querySelector('#flight-h');
    const dEl = root.querySelector('#flight-d');
    const mEl = root.querySelector('#flight-m');
    if (hEl) hEl.textContent = `${heightM.toFixed(1)} м`;
    if (dEl) dEl.textContent = `${distM.toFixed(1)} м`;
    if (mEl) mEl.textContent = `×${mult.toFixed(2)}`;
  };

  const render = () => {
    const totalStake = waterProtect ? Math.round(bet * 1.35) : bet;

    root.innerHTML = `
      ${renderGameHeader('Рейс', 'flight')}

      <div class="flight-stage-card">
        <div class="flight-banner-title">GIFT MONEY • РЕЙС</div>
        <canvas id="flight-canvas" class="flight-canvas"></canvas>
      </div>

      <div class="flight-telemetry-bar">
        <div class="flight-tel-box">
          <span class="muted">Высота</span>
          <strong id="flight-h">${heightM.toFixed(1)} м</strong>
        </div>
        <div class="flight-tel-box">
          <span class="muted">Дистанция</span>
          <strong id="flight-d">${distM.toFixed(1)} м</strong>
        </div>
        <div class="flight-tel-box">
          <span class="muted">Множитель</span>
          <strong class="text-lime" id="flight-m">×${mult.toFixed(2)}</strong>
        </div>

        <div class="flight-speeds">
          ${[1, 2, 3, 4]
            .map((sp) => `<button type="button" class="flight-sp-btn ${speedLv === sp ? 'active' : ''}" data-sp="${sp}">${sp}×</button>`)
            .join('')}
        </div>

        <button type="button" class="flight-water-btn ${waterProtect ? 'active' : ''}" id="flight-water-btn" ${running ? 'disabled' : ''}>
          <strong>Посадка на воду</strong>
          <span>Страховка 50% • +35%</span>
        </button>

        <div class="storm-bet-stepper">
          <button type="button" id="fl-minus" ${running ? 'disabled' : ''}>−</button>
          <strong class="text-gold">${totalStake} ★</strong>
          <button type="button" id="fl-plus" ${running ? 'disabled' : ''}>+</button>
        </div>

        <button type="button" class="storm-spin-circle ${running ? 'cashout' : ''}" id="flight-go-btn">
          ${running ? '★' : '▶'}
        </button>
      </div>
    `;

    bindHeaderActions(root, onBack);
    drawFlight(0.016);

    root.querySelectorAll('.flight-sp-btn').forEach((b) => {
      b.onclick = () => {
        speedLv = Number(b.dataset.sp);
        playSound('click');
        render();
      };
    });

    root.querySelector('#flight-water-btn').onclick = () => {
      if (running) return;
      waterProtect = !waterProtect;
      playSound('click');
      render();
    };

    root.querySelector('#fl-minus').onclick = () => {
      if (running) return;
      bet = Math.max(5, Math.floor(bet / 2));
      render();
    };
    root.querySelector('#fl-plus').onclick = () => {
      if (running) return;
      bet = Math.min(5000, bet * 2);
      render();
    };

    root.querySelector('#flight-go-btn').onclick = () => {
      if (running) {
        stopRaf();
        running = false;
        const win = Math.round(bet * mult);
        recordBetResult('Рейс', totalStake, win, mult);
        playSound('win');
        haptic('success');
        showToast(`Успешная посадка! +${win} ★ (×${mult.toFixed(2)})`);
        render();
        return;
      }

      const res = placeBet(totalStake, 'Рейс');
      if (!res.ok) return;

      running = true;
      crashed = false;
      mult = 1.0;
      heightM = 0;
      distM = 0;
      crashDist = 80 + Math.random() * 520;
      playSound('plane');
      render();

      lastTs = performance.now();
      const loop = (now) => {
        if (!running) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;
        const spd = speedLv * 58;
        distM += spd * dt;
        heightM = Math.min(115, heightM + 22 * dt * (1 + speedLv * 0.25));
        mult = Number((1 + distM * 0.011).toFixed(2));

        if (distM >= crashDist) {
          stopRaf();
          running = false;
          crashed = true;
          const refund = waterProtect ? Math.round(totalStake * 0.5) : 0;
          if (refund > 0) {
            addStars(refund, 'Рейс (Посадка на воду)');
            showToast(`Посадка на воду! Возвращено ${refund} ★`);
          } else {
            showToast(`Биплан упал в океан на ${distM.toFixed(0)} м!`, 'error');
          }
          recordBetResult('Рейс', totalStake, refund, refund ? 0.5 : 0);
          playSound('crash');
          render();
          return;
        }

        updateHud();
        drawFlight(dt);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    };
  };

  render();
  return stopRaf;
}

/* ==================================================
   6. МИНЫ (RubUP 2-Col + 5x5 Slate Grid)
   ================================================== */
function mountMines(root, onBack) {
  let bet = 10;
  let minesCount = 3;
  let playing = false;
  let turbo = false;
  let bombs = new Set();
  let revealed = new Set();
  let gameOver = false;

  const calcMult = (opened = revealed.size) => {
    if (opened === 0) return 1.0;
    let m = 1.0;
    for (let i = 0; i < opened; i++) {
      m *= (25 - i) / Math.max(1, 25 - minesCount - i);
    }
    return Number((m * 0.96).toFixed(2));
  };

  const render = () => {
    const mult = calcMult();
    const cashVal = Math.round(bet * mult);
    const crystalsLeft = 25 - minesCount - revealed.size;

    root.innerHTML = `
      ${renderGameHeader('Мины', 'mines')}

      <div class="rubup-2col">
        <div class="rubup-left-panel">
          <div class="bet-amount-card">
            <div class="muted" style="font-size:11px;margin-bottom:4px">Сумма ставки</div>
            <div class="rubup-bet-box">
              <span class="text-gold">★</span>
              <input type="number" min="1" max="50000" value="${bet}" id="mines-bet-in" ${playing ? 'disabled' : ''} />
              <button type="button" class="bet-inline-chip m-half" ${playing ? 'disabled' : ''}>1/2</button>
              <button type="button" class="bet-inline-chip m-dbl" ${playing ? 'disabled' : ''}>2×</button>
              <button type="button" class="bet-inline-chip m-max" ${playing ? 'disabled' : ''}>МАКС</button>
            </div>

            <div class="mines-counters-row">
              <div>
                <div class="muted" style="font-size:11px;margin-bottom:4px">Мины</div>
                <div class="mines-pm-box">
                  <button type="button" id="mines-dec" ${playing ? 'disabled' : ''}>−</button>
                  <span class="inline-flex-ic">${UI_ICONS.bomb} ${minesCount}</span>
                  <button type="button" id="mines-inc" ${playing ? 'disabled' : ''}>+</button>
                </div>
              </div>
              <div>
                <div class="muted" style="font-size:11px;margin-bottom:4px">Кристаллы</div>
                <div class="mines-pm-box"><span class="inline-flex-ic">${UI_ICONS.diamond} ${crystalsLeft}</span></div>
              </div>
            </div>

            <div class="bet-quick-row bet-quick-5" style="margin-bottom:0">
              ${[1, 3, 5, 10, 24]
                .map((m) => `<button type="button" class="quick-bet-btn m-preset ${minesCount === m ? 'active' : ''}" data-m="${m}" ${playing ? 'disabled' : ''}>${m}</button>`)
                .join('')}
            </div>
          </div>

          ${
            playing
              ? `<button type="button" class="btn-rubup-primary cashout-ready" id="mines-cashout" ${revealed.size === 0 ? 'disabled' : ''}>
                  Забрать ${cashVal} ★ (${mult}×)
                </button>
                <button type="button" class="btn-secondary" id="mines-rand">Случайная клетка</button>`
              : `<button type="button" class="btn-rubup-primary" id="mines-start">Начать игру (${bet} ★)</button>`
          }
        </div>

        <div class="rubup-right-stage mines-board-stage">
          <div class="mines-stage-topbar">
            <button type="button" class="mini-icon-btn ${turbo ? 'active' : ''}" id="mines-turbo-btn" title="Турбо">⚡</button>
            <span class="muted">След.: <strong class="text-lime">${calcMult(revealed.size + 1)}×</strong></span>
          </div>
          <div class="mines-grid-rubup">
            ${Array.from({ length: 25 })
              .map((_, idx) => {
                const isOpen = revealed.has(idx);
                const isBomb = bombs.has(idx);
                let cls = 'mine-cell-rubup';
                let inner = '';
                if (isOpen && !isBomb) {
                  cls += ' safe flip-in';
                  inner = UI_ICONS.diamond;
                } else if (isOpen && isBomb) {
                  cls += ' boom flip-in';
                  inner = UI_ICONS.bomb;
                } else if (gameOver && isBomb) {
                  cls += ' boom dimmed';
                  inner = UI_ICONS.bomb;
                } else if (gameOver && !isBomb) {
                  cls += ' safe dimmed';
                  inner = UI_ICONS.diamond;
                }
                return `<button type="button" class="${cls}" data-idx="${idx}" ${!playing || isOpen ? 'disabled' : ''}>${inner}</button>`;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);
    const betIn = root.querySelector('#mines-bet-in');
    if (betIn) {
      betIn.oninput = () => {
        bet = Math.max(1, Math.floor(Number(betIn.value) || 1));
      };
    }
    root.querySelector('.m-half').onclick = () => {
      if (playing) return;
      bet = Math.max(1, Math.floor(bet / 2));
      render();
    };
    root.querySelector('.m-dbl').onclick = () => {
      if (playing) return;
      bet = Math.min(50000, bet * 2);
      render();
    };
    root.querySelector('.m-max').onclick = () => {
      if (playing) return;
      bet = Math.max(1, getState().stars);
      render();
    };

    root.querySelector('#mines-dec').onclick = () => {
      if (playing) return;
      minesCount = Math.max(1, minesCount - 1);
      render();
    };
    root.querySelector('#mines-inc').onclick = () => {
      if (playing) return;
      minesCount = Math.min(24, minesCount + 1);
      render();
    };
    root.querySelectorAll('.m-preset').forEach((b) => {
      b.onclick = () => {
        if (playing) return;
        minesCount = Number(b.dataset.m);
        playSound('click');
        render();
      };
    });

    root.querySelector('#mines-turbo-btn').onclick = () => {
      turbo = !turbo;
      playSound('click');
      render();
    };

    const openCell = (idx) => {
      if (!playing || revealed.has(idx)) return;
      revealed.add(idx);
      if (bombs.has(idx)) {
        playing = false;
        gameOver = true;
        recordBetResult('Мины', bet, 0, 0);
        playSound('bomb');
        haptic('error');
        showToast('Вы попали на мину!', 'error');
      } else {
        playSound('gem');
        haptic('light');
        if (revealed.size >= 25 - minesCount) {
          const win = Math.round(bet * calcMult());
          playing = false;
          gameOver = true;
          recordBetResult('Мины', bet, win, calcMult());
          playSound('bigwin');
          showToast(`Все кристаллы найдены! +${win} ★`);
        }
      }
      render();
    };

    const startBtn = root.querySelector('#mines-start');
    if (startBtn) {
      startBtn.onclick = () => {
        const res = placeBet(bet, 'Мины');
        if (!res.ok) return;
        bombs = new Set();
        while (bombs.size < minesCount) bombs.add(Math.floor(Math.random() * 25));
        revealed = new Set();
        gameOver = false;
        playing = true;
        render();
      };
    }

    const randBtn = root.querySelector('#mines-rand');
    if (randBtn) {
      randBtn.onclick = () => {
        const closed = [];
        for (let i = 0; i < 25; i++) if (!revealed.has(i)) closed.push(i);
        if (closed.length) openCell(closed[Math.floor(Math.random() * closed.length)]);
      };
    }

    const cashBtn = root.querySelector('#mines-cashout');
    if (cashBtn) {
      cashBtn.onclick = () => {
        if (!playing || revealed.size === 0) return;
        const win = Math.round(bet * calcMult());
        playing = false;
        gameOver = true;
        recordBetResult('Мины', bet, win, calcMult());
        playSound('win');
        haptic('success');
        showToast(`Забрали ${win} ★!`);
        render();
      };
    }

    root.querySelectorAll('.mine-cell-rubup').forEach((c) => {
      c.onclick = () => openCell(Number(c.dataset.idx));
    });
  };

  render();
}

/* ==================================================
   7. PLINKO (Physics Canvas Pyramid)
   ================================================== */
function mountPlinko(root, onBack) {
  let bet = 15;
  let rows = 8;
  let risk = 'medium';
  let balls = [];
  let rafId = null;
  let lastWinMsg = 'Бросьте шарик в пирамиду';

  const BUCKETS = {
    low: {
      8: [5.6, 2.1, 1.1, 1.0, 0.5, 1.0, 1.1, 2.1, 5.6],
      12: [10, 3, 1.6, 1.4, 1.1, 1.0, 0.5, 1.0, 1.1, 1.4, 1.6, 3, 10]
    },
    medium: {
      8: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
      12: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33]
    },
    high: {
      8: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29],
      12: [100, 24, 8, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8, 24, 100]
    }
  };

  const stopRaf = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const drawPlinko = (now) => {
    const canvas = root.querySelector('#plinko-canvas');
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || 520;
    const h = canvas.clientHeight || 340;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const c = canvas.getContext('2d');
    c.save();
    c.scale(dpr, dpr);
    c.clearRect(0, 0, w, h);

    const mults = BUCKETS[risk][rows];
    const topY = 32;
    const botY = h - 54;
    const rowH = (botY - topY) / rows;
    const pinGap = Math.min(34, (w - 48) / (rows + 2));

    // Draw glowing pins
    for (let r = 0; r < rows; r++) {
      const count = r + 3;
      const rowW = (count - 1) * pinGap;
      const startX = (w - rowW) / 2;
      for (let i = 0; i < count; i++) {
        const px = startX + i * pinGap;
        const py = topY + r * rowH;
        c.fillStyle = 'rgba(129, 140, 248, 0.25)';
        c.beginPath();
        c.arc(px, py, 5.5, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#E2E8F0';
        c.beginPath();
        c.arc(px, py, 3, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Draw multiplier buckets
    const bCount = mults.length;
    const bw = Math.min(38, (w - 40) / bCount - 3);
    const totalBW = bCount * (bw + 3) - 3;
    const startBX = (w - totalBW) / 2;
    mults.forEach((m, idx) => {
      const bx = startBX + idx * (bw + 3);
      const col = m >= 10 ? '#FF4757' : m >= 2 ? '#F59E0B' : m >= 1 ? '#6366F1' : '#334155';
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(bx, botY + 12, bw, 26, 6);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.font = '800 10px Outfit, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(`${m}×`, bx + bw / 2, botY + 25);
    });

    // Update & draw falling balls
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      const elapsed = (now - b.startTs) / 1000;
      const stepFloat = elapsed * 6.5;
      const stepIdx = Math.min(rows, Math.floor(stepFloat));
      const frac = stepFloat - Math.floor(stepFloat);

      if (stepIdx > b.lastPin) {
        b.lastPin = stepIdx;
        playSound('tick');
      }

      if (stepIdx >= rows) {
        const win = Math.round(b.bet * b.mult);
        recordBetResult('Plinko', b.bet, win, b.mult);
        if (b.mult >= 2) playSound('win');
        else if (b.mult >= 1) playSound('coin');
        else playSound('lose');
        lastWinMsg = win >= b.bet ? `Выигрыш +${win} ★ (${b.mult}×)` : `Выпало ${b.mult}× (+${win} ★)`;
        const msgEl = root.querySelector('#plinko-status');
        if (msgEl) msgEl.textContent = lastWinMsg;
        balls.splice(i, 1);
        continue;
      }

      const curOffset = b.path.slice(0, stepIdx).reduce((a, v) => a + v, 0);
      const nextStep = b.path[stepIdx] || 0;
      const interp = curOffset + nextStep * frac;
      const x = w / 2 + interp * (pinGap * 0.5);
      const y = topY + (stepIdx + frac) * rowH;

      const bg = c.createRadialGradient(x - 2, y - 2, 1, x, y, 7.5);
      bg.addColorStop(0, '#FEF08A');
      bg.addColorStop(0.55, '#F59E0B');
      bg.addColorStop(1, '#B45309');
      c.fillStyle = bg;
      c.shadowColor = 'rgba(245, 158, 11, 0.65)';
      c.shadowBlur = 10;
      c.beginPath();
      c.arc(x, y, 7, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
    }

    c.restore();
    rafId = requestAnimationFrame(drawPlinko);
  };

  const render = () => {
    root.innerHTML = `
      ${renderGameHeader('Plinko', 'plinko')}

      <div class="rubup-2col">
        <div class="rubup-left-panel">
          <div class="bet-amount-card">
            <div class="muted" style="font-size:11px;margin-bottom:4px">Сумма ставки</div>
            <div class="rubup-bet-box">
              <span class="text-gold">★</span>
              <input type="number" min="1" max="50000" value="${bet}" id="pl-bet-in" />
              <button type="button" class="bet-inline-chip" id="pl-half">1/2</button>
              <button type="button" class="bet-inline-chip" id="pl-dbl">2×</button>
            </div>

            <div class="muted" style="font-size:11px;margin:8px 0 4px">Риск</div>
            <div class="pill-tabs" style="margin-bottom:8px">
              <button type="button" class="pill-tab pl-risk ${risk === 'low' ? 'active' : ''}" data-r="low">Низкий</button>
              <button type="button" class="pill-tab pl-risk ${risk === 'medium' ? 'active' : ''}" data-r="medium">Средний</button>
              <button type="button" class="pill-tab pl-risk ${risk === 'high' ? 'active' : ''}" data-r="high">Высокий</button>
            </div>

            <div class="muted" style="font-size:11px;margin-bottom:4px">Рядов</div>
            <div class="pill-tabs" style="margin-bottom:0">
              <button type="button" class="pill-tab pl-rows ${rows === 8 ? 'active' : ''}" data-row="8">8 рядов</button>
              <button type="button" class="pill-tab pl-rows ${rows === 12 ? 'active' : ''}" data-row="12">12 рядов</button>
            </div>
          </div>

          <button type="button" class="btn-rubup-primary" id="pl-drop-btn">Бросить шарик (${bet} ★)</button>
        </div>

        <div class="rubup-right-stage plinko-stage-wrap">
          <div id="plinko-status" class="muted" style="margin-bottom:6px;font-weight:700">${lastWinMsg}</div>
          <canvas id="plinko-canvas" class="plinko-canvas"></canvas>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);

    const betIn = root.querySelector('#pl-bet-in');
    betIn.oninput = () => {
      bet = Math.max(1, Math.floor(Number(betIn.value) || 1));
      root.querySelector('#pl-drop-btn').textContent = `Бросить шарик (${bet} ★)`;
    };
    root.querySelector('#pl-half').onclick = () => {
      bet = Math.max(1, Math.floor(bet / 2));
      render();
    };
    root.querySelector('#pl-dbl').onclick = () => {
      bet = Math.min(50000, bet * 2);
      render();
    };

    root.querySelectorAll('.pl-risk').forEach((b) => {
      b.onclick = () => {
        risk = b.dataset.r;
        playSound('click');
        render();
      };
    });
    root.querySelectorAll('.pl-rows').forEach((b) => {
      b.onclick = () => {
        rows = Number(b.dataset.row);
        playSound('click');
        render();
      };
    });

    root.querySelector('#pl-drop-btn').onclick = () => {
      const res = placeBet(bet, 'Plinko');
      if (!res.ok) return;
      const path = Array.from({ length: rows }, () => (Math.random() < 0.5 ? -1 : 1));
      const rightTurns = path.filter((v) => v === 1).length;
      const mult = BUCKETS[risk][rows][rightTurns];
      balls.push({
        bet,
        path,
        mult,
        startTs: performance.now(),
        lastPin: -1
      });
    };
  };

  render();
  rafId = requestAnimationFrame(drawPlinko);
  return stopRaf;
}

/* ==================================================
   8. БЛЭКДЖЕК (21 Card Table)
   ================================================== */
function mountBlackjack(root, onBack) {
  const SUITS = ['♠', '♥', '♦', '♣'];
  const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

  let bet = 25;
  let playing = false;
  let dealerHide = true;
  let dealerHand = [];
  let playerHand = [];

  const drawCard = () => ({
    r: RANKS[Math.floor(Math.random() * RANKS.length)],
    s: SUITS[Math.floor(Math.random() * SUITS.length)]
  });

  const handValue = (hand) => {
    let sum = 0;
    let aces = 0;
    hand.forEach((c) => {
      if (c.r === 'A') {
        sum += 11;
        aces += 1;
      } else if (['K', 'Q', 'J'].includes(c.r)) {
        sum += 10;
      } else {
        sum += Number(c.r);
      }
    });
    while (sum > 21 && aces > 0) {
      sum -= 10;
      aces -= 1;
    }
    return sum;
  };

  const renderCardHtml = (c, hidden = false) => {
    if (hidden) return `<div class="bj-card back">★</div>`;
    const isRed = c.s === '♥' || c.s === '♦';
    return `
      <div class="bj-card ${isRed ? 'red' : ''}">
        <span>${c.r}</span>
        <strong>${c.s}</strong>
      </div>
    `;
  };

  const render = (msg = 'Сделайте ставку и начните раздачу') => {
    const pVal = handValue(playerHand);
    const dVal = dealerHide && dealerHand.length ? handValue([dealerHand[0]]) : handValue(dealerHand);

    root.innerHTML = `
      ${renderGameHeader('Блэкджек 21', 'blackjack')}

      <div class="rubup-2col">
        <div class="rubup-left-panel">
          <div class="bet-amount-card">
            <div class="muted" style="font-size:11px;margin-bottom:4px">Сумма ставки</div>
            <div class="rubup-bet-box">
              <span class="text-gold">★</span>
              <input type="number" min="1" max="50000" value="${bet}" id="bj-bet-in" ${playing ? 'disabled' : ''} />
              <button type="button" class="bet-inline-chip" id="bj-half" ${playing ? 'disabled' : ''}>1/2</button>
              <button type="button" class="bet-inline-chip" id="bj-dbl" ${playing ? 'disabled' : ''}>2×</button>
            </div>
          </div>

          ${
            playing
              ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                  <button type="button" class="btn-rubup-primary" id="bj-hit">Взять</button>
                  <button type="button" class="btn-secondary" id="bj-stand">Хватит</button>
                </div>`
              : `<button type="button" class="btn-rubup-primary" id="bj-deal">Раздать (${bet} ★)</button>`
          }
        </div>

        <div class="rubup-right-stage bj-table">
          <div class="bj-zone">
            <div class="muted">Дилер (${dVal})</div>
            <div class="bj-cards-row">
              ${dealerHand.length ? dealerHand.map((c, i) => renderCardHtml(c, dealerHide && i === 1)).join('') : '<div class="bj-card empty"></div>'}
            </div>
          </div>

          <div class="bj-status-mid">${msg}</div>

          <div class="bj-zone">
            <div class="muted">Ваша рука (<strong class="text-lime">${pVal}</strong>)</div>
            <div class="bj-cards-row">
              ${playerHand.length ? playerHand.map((c) => renderCardHtml(c, false)).join('') : '<div class="bj-card empty"></div>'}
            </div>
          </div>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);
    const betIn = root.querySelector('#bj-bet-in');
    if (betIn) {
      betIn.oninput = () => {
        bet = Math.max(1, Math.floor(Number(betIn.value) || 1));
      };
    }
    const half = root.querySelector('#bj-half');
    if (half) half.onclick = () => { if (!playing) { bet = Math.max(1, Math.floor(bet / 2)); render(); } };
    const dbl = root.querySelector('#bj-dbl');
    if (dbl) dbl.onclick = () => { if (!playing) { bet = Math.min(50000, bet * 2); render(); } };

    const finishRound = () => {
      dealerHide = false;
      while (handValue(dealerHand) < 17) {
        dealerHand.push(drawCard());
      }
      const p = handValue(playerHand);
      const d = handValue(dealerHand);
      playing = false;

      if (p > 21) {
        recordBetResult('Блэкджек', bet, 0, 0);
        playSound('lose');
        render('Перебор (>21)! Вы проиграли');
      } else if (d > 21 || p > d) {
        const isBJ = p === 21 && playerHand.length === 2;
        const win = Math.round(bet * (isBJ ? 2.5 : 2));
        recordBetResult('Блэкджек', bet, win, isBJ ? 2.5 : 2);
        playSound('bigwin');
        haptic('success');
        showToast(`Победа! +${win} ★`);
        render(`Победа! +${win} ★`);
      } else if (p === d) {
        recordBetResult('Блэкджек', bet, bet, 1);
        playSound('coin');
        render('Ничья — ставка возвращена');
      } else {
        recordBetResult('Блэкджек', bet, 0, 0);
        playSound('lose');
        render(`Дилер выиграл (${d} vs ${p})`);
      }
    };

    const dealBtn = root.querySelector('#bj-deal');
    if (dealBtn) {
      dealBtn.onclick = () => {
        const res = placeBet(bet, 'Блэкджек');
        if (!res.ok) return;
        playing = true;
        dealerHide = true;
        playerHand = [drawCard(), drawCard()];
        dealerHand = [drawCard(), drawCard()];
        playSound('tick');
        if (handValue(playerHand) === 21) {
          finishRound();
        } else {
          render('Ваш ход: Взять или Хватит?');
        }
      };
    }

    const hitBtn = root.querySelector('#bj-hit');
    if (hitBtn) {
      hitBtn.onclick = () => {
        playerHand.push(drawCard());
        playSound('tick');
        if (handValue(playerHand) >= 21) {
          finishRound();
        } else {
          render('Ещё карту?');
        }
      };
    }

    const standBtn = root.querySelector('#bj-stand');
    if (standBtn) standBtn.onclick = finishRound;
  };

  render();
}

/* ==================================================
   9. ОСОБНЯК (5-Floor Haunted Mansion Doors)
   ================================================== */
function mountMansion(root, onBack) {
  const FLOORS = [1.45, 2.15, 3.25, 5.0, 8.5];
  let bet = 20;
  let active = false;
  let curFloor = 0; // 0..4
  let traps = []; // index 0..2 per floor
  let revealed = []; // picked index per floor

  const render = (msg = 'Выберите безопасную дверь на каждом этаже') => {
    const curMult = curFloor > 0 ? FLOORS[curFloor - 1] : 1;

    root.innerHTML = `
      ${renderGameHeader('Особняк', 'mansion')}

      <div class="rubup-2col">
        <div class="rubup-left-panel">
          <div class="bet-amount-card">
            <div class="muted" style="font-size:11px;margin-bottom:4px">Сумма ставки</div>
            <div class="rubup-bet-box">
              <span class="text-gold">★</span>
              <input type="number" min="1" max="50000" value="${bet}" id="man-bet-in" ${active ? 'disabled' : ''} />
              <button type="button" class="bet-inline-chip" id="man-half" ${active ? 'disabled' : ''}>1/2</button>
              <button type="button" class="bet-inline-chip" id="man-dbl" ${active ? 'disabled' : ''}>2×</button>
            </div>
          </div>

          ${
            active
              ? `<button type="button" class="btn-rubup-primary cashout-ready" id="man-cash" ${curFloor === 0 ? 'disabled' : ''}>
                  Забрать ${Math.round(bet * curMult)} ★ (${curMult}×)
                </button>`
              : `<button type="button" class="btn-rubup-primary" id="man-start">Войти в особняк (${bet} ★)</button>`
          }
        </div>

        <div class="rubup-right-stage mansion-stage">
          <div class="muted" style="margin-bottom:8px;font-weight:700">${msg}</div>
          <div class="mansion-floors">
            ${FLOORS.map((mult, fIdx) => {
              const isCurrent = active && fIdx === curFloor;
              const isDone = revealed[fIdx] !== undefined;
              return `
                <div class="mansion-floor-row ${isCurrent ? 'current' : ''}">
                  <span class="mansion-mult">${mult}×</span>
                  <div class="mansion-doors">
                    ${[0, 1, 2]
                      .map((dIdx) => {
                        const wasPicked = revealed[fIdx] === dIdx;
                        const isTrap = traps[fIdx] === dIdx;
                        let cls = 'mansion-door';
                        let txt = GAME_SPRITES.mansionDoor;
                        if (isDone) {
                          if (isTrap) {
                            cls += ' trap';
                            txt = GAME_SPRITES.mansionPumpkin;
                          } else if (wasPicked) {
                            cls += ' safe';
                            txt = GAME_SPRITES.mansionTreasure;
                          }
                        }
                        return `<button type="button" class="${cls}" data-f="${fIdx}" data-d="${dIdx}" ${!isCurrent ? 'disabled' : ''}>${txt}</button>`;
                      })
                      .join('')}
                  </div>
                </div>
              `;
            })
              .reverse()
              .join('')}
          </div>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);
    const betIn = root.querySelector('#man-bet-in');
    if (betIn) betIn.oninput = () => { bet = Math.max(1, Math.floor(Number(betIn.value) || 1)); };
    const half = root.querySelector('#man-half');
    if (half) half.onclick = () => { if (!active) { bet = Math.max(1, Math.floor(bet / 2)); render(); } };
    const dbl = root.querySelector('#man-dbl');
    if (dbl) dbl.onclick = () => { if (!active) { bet = Math.min(50000, bet * 2); render(); } };

    const startBtn = root.querySelector('#man-start');
    if (startBtn) {
      startBtn.onclick = () => {
        const res = placeBet(bet, 'Особняк');
        if (!res.ok) return;
        active = true;
        curFloor = 0;
        traps = FLOORS.map(() => Math.floor(Math.random() * 3));
        revealed = [];
        playSound('dig');
        render('Этаж 1 — откройте дверь!');
      };
    }

    const cashBtn = root.querySelector('#man-cash');
    if (cashBtn) {
      cashBtn.onclick = () => {
        if (!active || curFloor === 0) return;
        const m = FLOORS[curFloor - 1];
        const win = Math.round(bet * m);
        active = false;
        recordBetResult('Особняк', bet, win, m);
        playSound('win');
        haptic('success');
        showToast(`Выбрались из особняка: +${win} ★!`);
        render(`Забрано +${win} ★`);
      };
    }

    root.querySelectorAll('.mansion-door').forEach((btn) => {
      btn.onclick = () => {
        if (!active) return;
        const f = Number(btn.dataset.f);
        const d = Number(btn.dataset.d);
        if (f !== curFloor) return;
        revealed[f] = d;
        if (traps[f] === d) {
          active = false;
          recordBetResult('Особняк', bet, 0, 0);
          playSound('bomb');
          haptic('error');
          showToast('Вы нарвались на тыкву!', 'error');
          render('Ловушка! Игра окончена');
        } else {
          curFloor += 1;
          playSound('gem');
          if (curFloor >= FLOORS.length) {
            const win = Math.round(bet * FLOORS[FLOORS.length - 1]);
            active = false;
            recordBetResult('Особняк', bet, win, FLOORS[FLOORS.length - 1]);
            playSound('bigwin');
            showToast(`Прошли весь особняк! +${win} ★`);
            render(`Максимальный приз +${win} ★!`);
          } else {
            render(`Этаж ${curFloor + 1} — удачи!`);
          }
        }
      };
    });
  };

  render();
}

/* ==================================================
   10. АРЕНА PvP (Proportional Jackpot Wheel)
   ================================================== */
function mountArena(root, onBack) {
  let bet = 50;
  let spinning = false;
  let wheelDeg = 0;
  let myStake = 0;
  let timer = null;

  let players = [
    { name: 'CryptoWhale', bet: 150, col: '#EC4899' },
    { name: 'PepeKing', bet: 90, col: '#3B82F6' },
    { name: 'DarkStar', bet: 60, col: '#10B981' }
  ];

  const buildArenaSvg = (allPlayers, totalPot) => {
    const cx = 120;
    const cy = 120;
    const r = 108;
    let curAng = -Math.PI / 2;
    return `
      <svg viewBox="0 0 240 240" class="spin-svg-wheel">
        ${allPlayers
          .map((p) => {
            const frac = p.bet / Math.max(1, totalPot);
            const sweep = frac * Math.PI * 2;
            const a0 = curAng;
            const a1 = curAng + sweep;
            curAng = a1;
            const x0 = cx + r * Math.cos(a0);
            const y0 = cy + r * Math.sin(a0);
            const x1 = cx + r * Math.cos(a1);
            const y1 = cy + r * Math.sin(a1);
            const large = sweep > Math.PI ? 1 : 0;
            const mid = (a0 + a1) / 2;
            const tx = cx + r * 0.62 * Math.cos(mid);
            const ty = cy + r * 0.62 * Math.sin(mid);
            const pctTxt = `${Math.round(frac * 100)}%`;
            return `
              <path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${p.col}" stroke="#0F1221" stroke-width="2" />
              ${frac >= 0.08 ? `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#fff" font-family="Outfit,sans-serif" font-size="11" font-weight="900" text-anchor="middle" dominant-baseline="middle">${pctTxt}</text>` : ''}
            `;
          })
          .join('')}
      </svg>
    `;
  };

  const render = (msg = 'Сделайте вклад в общий банк и крутите арену!') => {
    const allPlayers =
      myStake > 0
        ? [{ name: `${getState().user.name} (Вы)`, bet: myStake, col: '#FFB800', isMe: true }, ...players]
        : players;
    const totalPot = allPlayers.reduce((a, p) => a + p.bet, 0);

    root.innerHTML = `
      ${renderGameHeader('Арена PvP', 'arena')}

      <div class="rubup-2col">
        <div class="rubup-left-panel">
          <div class="bet-amount-card">
            <div class="row-between" style="margin-bottom:6px">
              <strong style="font-size:13px">Общий банк</strong>
              <strong class="text-gold" style="font-size:16px">${totalPot} ★</strong>
            </div>
            <div class="rubup-bet-box">
              <span class="text-gold">★</span>
              <input type="number" min="1" max="50000" value="${bet}" id="ar-bet-in" ${spinning ? 'disabled' : ''} />
              <button type="button" class="bet-inline-chip" id="ar-half" ${spinning ? 'disabled' : ''}>1/2</button>
              <button type="button" class="bet-inline-chip" id="ar-dbl" ${spinning ? 'disabled' : ''}>2×</button>
            </div>
            <button type="button" class="btn-secondary" id="ar-join-btn" style="margin-top:8px" ${spinning ? 'disabled' : ''}>
              Внести +${bet} ★ в банк
            </button>
          </div>

          <button type="button" class="btn-rubup-primary" id="ar-spin-btn" ${spinning || myStake === 0 ? 'disabled' : ''}>
            ${spinning ? 'Розыгрыш банка...' : myStake > 0 ? `Разыграть ${totalPot} ★!` : 'Сначала внесите ставку'}
          </button>

          <div class="bet-amount-card">
            <strong style="font-size:12px;display:block;margin-bottom:6px">Участники арены</strong>
            <div class="participants-list" style="margin-top:0">
              ${allPlayers
                .map(
                  (p) => `
                <div class="participant-row">
                  <span class="inline-flex-ic">
                    <span class="cap-dot" style="background:${p.col}"></span>
                    ${escapeHtml(p.name)}
                  </span>
                  <strong class="text-gold">${p.bet} ★ (${Math.round((p.bet / totalPot) * 100)}%)</strong>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="rubup-right-stage" style="display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div class="wheel-wrap" style="width:250px;height:250px">
            <div class="wheel-pointer"></div>
            <div class="wheel-disc" id="ar-wheel" style="transform:rotate(${wheelDeg}deg)">
              ${buildArenaSvg(allPlayers, totalPot)}
            </div>
            <div class="wheel-center">
              <strong class="text-gold" style="font-size:14px">${totalPot}★</strong>
              <span class="muted" style="font-size:10px">БАНК</span>
            </div>
          </div>
          <div id="ar-status" style="font-weight:800;text-align:center;margin-top:6px">${msg}</div>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);
    const betIn = root.querySelector('#ar-bet-in');
    betIn.oninput = () => { bet = Math.max(1, Math.floor(Number(betIn.value) || 1)); };
    root.querySelector('#ar-half').onclick = () => { if (!spinning) { bet = Math.max(1, Math.floor(bet / 2)); render(msg); } };
    root.querySelector('#ar-dbl').onclick = () => { if (!spinning) { bet = Math.min(50000, bet * 2); render(msg); } };

    root.querySelector('#ar-join-btn').onclick = () => {
      if (spinning) return;
      const res = placeBet(bet, 'Арена PvP');
      if (!res.ok) return;
      myStake += bet;
      render(`Ваша доля: ${Math.round((myStake / (totalPot + bet)) * 100)}%`);
    };

    root.querySelector('#ar-spin-btn').onclick = () => {
      if (spinning || myStake === 0) return;
      spinning = true;
      let r = Math.random() * totalPot;
      let winner = allPlayers[0];
      let startAngleDeg = 0;
      let winMidDeg = 0;
      for (const p of allPlayers) {
        const spanDeg = (p.bet / totalPot) * 360;
        if (r <= p.bet) {
          winner = p;
          winMidDeg = startAngleDeg + spanDeg * 0.5;
          break;
        }
        r -= p.bet;
        startAngleDeg += spanDeg;
      }

      wheelDeg += 1440 + ((360 - winMidDeg - (wheelDeg % 360) + 360) % 360);
      playSound('tick');

      const arWheel = root.querySelector('#ar-wheel');
      const arStatus = root.querySelector('#ar-status');
      const arSpinBtn = root.querySelector('#ar-spin-btn');
      if (arSpinBtn) {
        arSpinBtn.disabled = true;
        arSpinBtn.textContent = 'Розыгрыш банка...';
      }
      if (arStatus) arStatus.textContent = 'Колесо арены вращается...';
      root.querySelectorAll('#ar-join-btn, #ar-half, #ar-dbl, #ar-bet-in').forEach((el) => {
        el.disabled = true;
      });
      requestAnimationFrame(() => {
        if (arWheel) {
          void arWheel.offsetWidth;
          arWheel.style.transform = `rotate(${wheelDeg}deg)`;
        }
      });

      timer = setTimeout(() => {
        spinning = false;
        const winIsMe = Boolean(winner.isMe);
        if (winIsMe) {
          recordBetResult('Арена PvP', myStake, totalPot, Number((totalPot / myStake).toFixed(2)));
          playSound('bigwin');
          haptic('success');
          showToast(`ПОБЕДА НА АРЕНЕ! Забрали весь банк ${totalPot} ★`);
        } else {
          recordBetResult('Арена PvP', myStake, 0, 0);
          playSound('lose');
          showToast(`Победил ${winner.name} (${totalPot} ★)`, 'error');
        }
        myStake = 0;
        render(winIsMe ? `Вы забрали банк ${totalPot} ★!` : `Победил ${winner.name}`);
      }, 3900);
    };
  };

  render();
  return () => {
    if (timer) clearTimeout(timer);
  };
}

/* ==================================================
   11. UFC БОЙ (60 FPS Skeletal Canvas Octagon Engine)
   ================================================== */
function mountUFC(root, onBack) {
  let selectedCorner = 'left';
  let bet = 25;
  let fastX2 = false;
  let koBonus = false;
  let fighting = false;
  let rafId = null;
  let lastTs = performance.now();
  let shakeMag = 0;
  let history = ['right', 'left', 'right', 'left', 'right'];
  let participants = [
    { name: 'Амир', corner: 'left', bet: 120 },
    { name: 'KhabibFan', corner: 'left', bet: 85 },
    { name: 'Adesanya_99', corner: 'right', bet: 140 }
  ];

  const timers = [];
  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  const makeFighter = (side) => ({
    side,
    name: side === 'left' ? 'Амир «Орёл»' : 'Маркус «Тайсон»',
    dir: side === 'left' ? 1 : -1,
    homeX: side === 'left' ? 0.34 : 0.66,
    x: side === 'left' ? 0.34 : 0.66,
    hp: 100,
    stamina: 100,
    anim: 'idle',
    animProgress: 0,
    animDur: 0.4,
    koFall: 0,
    color: side === 'left' ? '#FF4757' : '#3B82F6',
    skin: side === 'left' ? '#E5B293' : '#8D5524',
    skinDark: side === 'left' ? '#C48C6A' : '#6B3E17'
  });

  let fLeft = makeFighter('left');
  let fRight = makeFighter('right');
  let sparks = [];
  let shockwaves = [];
  let callouts = [];
  let confetti = [];
  let commentText = 'Выберите угол и запустите поединок в октагоне';

  const stopAll = () => {
    timers.forEach(clearTimeout);
    timers.length = 0;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const chibiCache = new Map();
  const loadChibiFighter = (src) => {
    if (chibiCache.has(src)) return chibiCache.get(src);
    const entry = { ready: false, canvas: null, rawImg: new Image() };
    entry.rawImg.onload = () => {
      try {
        const iw = entry.rawImg.naturalWidth || 256;
        const ih = entry.rawImg.naturalHeight || 256;
        const off = document.createElement('canvas');
        off.width = iw;
        off.height = ih;
        const oc = off.getContext('2d');
        oc.drawImage(entry.rawImg, 0, 0);
        const imgData = oc.getImageData(0, 0, iw, ih);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const mx = Math.max(d[i], d[i + 1], d[i + 2]);
          if (mx < 18) {
            d[i + 3] = 0;
          } else if (mx < 42) {
            d[i + 3] = Math.round(((mx - 18) / 24) * 255);
          }
        }
        oc.putImageData(imgData, 0, 0);
        entry.canvas = off;
        entry.ready = true;
      } catch {
        entry.ready = true;
      }
    };
    entry.rawImg.src = src;
    chibiCache.set(src, entry);
    return entry;
  };

  const chibiLeft = loadChibiFighter('assets/ufc_left.jpg');
  const chibiRight = loadChibiFighter('assets/ufc_right.jpg');

  const drawFighter = (c, f, cw, ch, now) => {
    const sprite = f.side === 'left' ? chibiLeft : chibiRight;
    const baseX = f.x * cw;
    const baseY = ch * 0.84;
    const size = Math.min(182, Math.max(124, cw * 0.31));
    const t = Math.min(1, f.animProgress);
    const swing = Math.sin(t * Math.PI);

    // Squash & stretch + stance bounce
    const idleBob = f.anim === 'ko' ? 0 : Math.sin(now * 0.007 + (f.side === 'left' ? 0 : 1.7)) * 3.5;
    const jumpY = f.anim === 'win' ? -Math.abs(Math.sin(now * 0.011)) * 22 : 0;
    let sx = 1 + Math.sin(now * 0.007) * 0.018;
    let sy = 1 - Math.sin(now * 0.007) * 0.018;
    let tilt = 0;
    let offsetX = 0;
    let offsetY = idleBob + jumpY;

    if (f.anim === 'jab' || f.anim === 'hook' || f.anim === 'uppercut') {
      offsetX = f.dir * swing * 32;
      offsetY -= swing * (f.anim === 'uppercut' ? 16 : 5);
      tilt = f.dir * swing * 0.16;
      sx = 1 + swing * 0.14;
      sy = 1 - swing * 0.08;
    } else if (f.anim === 'kick') {
      offsetX = f.dir * swing * 28;
      offsetY -= swing * 18;
      tilt = -f.dir * swing * 0.22;
      sx = 1 + swing * 0.1;
    } else if (f.anim === 'block') {
      offsetY += 6;
      sx = 1.07;
      sy = 0.93;
    } else if (f.anim === 'hit') {
      offsetX = -f.dir * swing * 22;
      tilt = -f.dir * swing * 0.26;
      sx = 0.92;
      sy = 1.08;
    }

    c.save();
    c.translate(baseX + offsetX, baseY + offsetY);

    // Ground shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.55)';
    c.beginPath();
    c.ellipse(0, 4 - offsetY * 0.4, f.anim === 'ko' ? size * 0.42 : size * 0.28, 8, 0, 0, Math.PI * 2);
    c.fill();

    // Victory golden aura
    if (f.anim === 'win') {
      const aura = c.createRadialGradient(0, -size * 0.45, 10, 0, -size * 0.45, size * 0.58);
      aura.addColorStop(0, 'rgba(250, 204, 21, 0.35)');
      aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
      c.fillStyle = aura;
      c.beginPath();
      c.arc(0, -size * 0.45, size * 0.58, 0, Math.PI * 2);
      c.fill();
    }

    // Pivot at feet
    c.save();
    if (f.anim === 'ko' || f.koFall > 0) {
      c.translate(-f.dir * 18 * f.koFall, -8 * f.koFall);
      c.rotate(-f.dir * f.koFall * (Math.PI / 2));
    } else {
      c.rotate(tilt);
    }
    c.scale(sx, sy);

    const drawSource = sprite.canvas || sprite.rawImg;
    if (sprite.ready && drawSource) {
      c.drawImage(drawSource, -size / 2, -size + 8, size, size);
    }

    // Hit white/red flash tint
    if (f.anim === 'hit' && swing > 0.35) {
      c.fillStyle = 'rgba(255, 71, 87, 0.28)';
      c.beginPath();
      c.arc(0, -size * 0.5, size * 0.32, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // Slash / punch energy arc on attacks
    if ((f.anim === 'jab' || f.anim === 'hook' || f.anim === 'uppercut' || f.anim === 'kick') && swing > 0.3) {
      c.save();
      c.scale(f.dir, 1);
      c.strokeStyle = f.color;
      c.lineWidth = 4.5;
      c.lineCap = 'round';
      c.globalAlpha = 0.85 * swing;
      c.shadowColor = f.color;
      c.shadowBlur = 12;
      c.beginPath();
      c.arc(size * 0.24, -size * 0.46, size * 0.26, -0.85, 0.75);
      c.stroke();
      c.restore();
    }

    // Defensive energy shield when blocking
    if (f.anim === 'block' && swing > 0.2) {
      c.save();
      c.scale(f.dir, 1);
      c.strokeStyle = '#38BDF8';
      c.lineWidth = 4;
      c.globalAlpha = 0.8 * swing;
      c.shadowColor = '#38BDF8';
      c.shadowBlur = 14;
      c.beginPath();
      c.arc(size * 0.16, -size * 0.48, size * 0.34, -0.95, 0.95);
      c.stroke();
      c.restore();
    }

    // Orbiting golden dizzy stars when knocked out
    if (f.anim === 'ko' && f.koFall > 0.75) {
      for (let s = 0; s < 3; s++) {
        const a = now * 0.006 + (s * Math.PI * 2) / 3;
        const sxPos = -f.dir * (size * 0.58) + Math.cos(a) * 18;
        const syPos = -34 + Math.sin(a) * 7;
        c.fillStyle = '#FACC15';
        c.beginPath();
        c.arc(sxPos, syPos, 3.8, 0, Math.PI * 2);
        c.fill();
      }
    }

    c.restore();
  };

  const drawOctagon = (now, dt) => {
    const canvas = root.querySelector('#ufc-canvas');
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 340;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const c = canvas.getContext('2d');
    c.save();
    c.scale(dpr, dpr);

    // Camera shake
    if (shakeMag > 0.2) {
      c.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
      shakeMag *= Math.pow(0.06, dt);
    } else {
      shakeMag = 0;
    }

    // Dark arena background
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#090B16');
    bg.addColorStop(0.65, '#13172B');
    bg.addColorStop(1, '#0A0D18');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Sweeping spotlights
    const beamShift = Math.sin(now * 0.0014) * 38;
    const drawBeam = (x0, col) => {
      const gr = c.createLinearGradient(x0, 0, x0 + beamShift, h * 0.85);
      gr.addColorStop(0, col);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr;
      c.beginPath();
      c.moveTo(x0 - 20, 0);
      c.lineTo(x0 + 20, 0);
      c.lineTo(x0 + 95 + beamShift, h * 0.88);
      c.lineTo(x0 - 95 + beamShift, h * 0.88);
      c.closePath();
      c.fill();
    };
    drawBeam(w * 0.28, 'rgba(255, 71, 87, 0.14)');
    drawBeam(w * 0.72, 'rgba(59, 130, 246, 0.14)');

    // Chain-link cage fence mesh
    c.strokeStyle = 'rgba(255,255,255,0.04)';
    c.lineWidth = 1;
    for (let x = -h; x < w + h; x += 26) {
      c.beginPath();
      c.moveTo(x, 36);
      c.lineTo(x + h * 0.55, h * 0.72);
      c.moveTo(x + h * 0.55, 36);
      c.lineTo(x, h * 0.72);
      c.stroke();
    }

    // Top cage rail
    c.strokeStyle = '#334155';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(12, h * 0.28);
    c.lineTo(w - 12, h * 0.28);
    c.stroke();

    // Octagon mat perspective trapezoid
    c.fillStyle = '#181E34';
    c.strokeStyle = '#6366F1';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(24, h * 0.68);
    c.lineTo(w - 24, h * 0.68);
    c.lineTo(w - 4, h);
    c.lineTo(4, h);
    c.closePath();
    c.fill();
    c.stroke();

    // Mat watermark
    c.fillStyle = 'rgba(255, 255, 255, 0.05)';
    c.font = '900 28px Outfit, sans-serif';
    c.textAlign = 'center';
    c.fillText('GIFT MONEY UFC', w / 2, h * 0.87);

    // Draw fighters
    drawFighter(c, fLeft, w, h, now);
    drawFighter(c, fRight, w, h, now);

    // Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += 160 * dt;
      sw.life -= dt * 2.4;
      if (sw.life <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      c.strokeStyle = sw.col;
      c.globalAlpha = Math.max(0, sw.life);
      c.lineWidth = 3;
      c.beginPath();
      c.arc(sw.x * w, sw.y * h, sw.r, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;

    // Impact sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 260 * dt;
      sp.life -= dt * 2.1;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      c.fillStyle = sp.col;
      c.globalAlpha = Math.max(0, sp.life);
      c.beginPath();
      c.arc(sp.x * w, sp.y * h, sp.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // Confetti on victory
    for (let i = confetti.length - 1; i >= 0; i--) {
      const cf = confetti[i];
      cf.y += cf.vy * dt;
      cf.x += Math.sin(now * 0.005 + i) * 0.08 * dt;
      if (cf.y > 1.05) confetti.splice(i, 1);
      else {
        c.fillStyle = cf.col;
        c.fillRect(cf.x * w, cf.y * h, 6, 4);
      }
    }

    // Floating move / damage callouts
    for (let i = callouts.length - 1; i >= 0; i--) {
      const co = callouts[i];
      co.y -= 0.14 * dt;
      co.life -= dt * 1.15;
      if (co.life <= 0) {
        callouts.splice(i, 1);
        continue;
      }
      c.globalAlpha = Math.min(1, co.life * 1.4);
      c.fillStyle = co.col;
      c.font = `900 ${co.big ? 22 : 14}px Outfit, sans-serif`;
      c.textAlign = 'center';
      c.strokeStyle = '#050507';
      c.lineWidth = 4;
      c.strokeText(co.txt, co.x * w, co.y * h);
      c.fillText(co.txt, co.x * w, co.y * h);
    }
    c.globalAlpha = 1;

    c.restore();
  };

  const syncHudDom = () => {
    const lBar = root.querySelector('#ufc-hp-left');
    const lTxt = root.querySelector('#ufc-hp-left-txt');
    const rBar = root.querySelector('#ufc-hp-right');
    const rTxt = root.querySelector('#ufc-hp-right-txt');
    const comEl = root.querySelector('#ufc-commentary');
    if (lBar) lBar.style.width = `${Math.max(0, fLeft.hp)}%`;
    if (lTxt) lTxt.textContent = `${Math.max(0, fLeft.hp)}%`;
    if (rBar) rBar.style.width = `${Math.max(0, fRight.hp)}%`;
    if (rTxt) rTxt.textContent = `${Math.max(0, fRight.hp)}%`;
    if (comEl) comEl.textContent = commentText;
  };

  const triggerMove = (atk, def, moveType, dmg, blocked, isKo, text) => {
    const spd = fastX2 ? 0.55 : 1;
    atk.anim = moveType;
    atk.animProgress = 0;
    atk.animDur = 0.42 * spd;
    atk.x = atk.side === 'left' ? 0.44 : 0.56;
    def.x = def.side === 'left' ? 0.43 : 0.57;

    later(() => {
      if (blocked) {
        def.anim = 'block';
        def.animProgress = 0;
        def.animDur = 0.35 * spd;
        playSound('tick');
        callouts.push({ x: def.x, y: 0.42, txt: 'БЛОК!', col: '#60A5FA', life: 1, big: false });
      } else {
        def.hp = Math.max(0, def.hp - dmg);
        def.anim = isKo ? 'ko' : 'hit';
        def.animProgress = 0;
        def.animDur = (isKo ? 0.7 : 0.38) * spd;
        shakeMag = isKo ? 16 : dmg >= 22 ? 9 : 4;
        playSound(isKo ? 'ko' : 'punch');
        haptic(isKo ? 'heavy' : 'light');

        shockwaves.push({
          x: def.x,
          y: 0.48,
          r: 6,
          life: 1,
          col: isKo ? '#FACC15' : atk.color
        });
        for (let i = 0; i < (isKo ? 22 : 10); i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 0.15 + Math.random() * 0.45;
          sparks.push({
            x: def.x,
            y: 0.46,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 0.15,
            r: isKo ? 3.8 : 2.5,
            life: 1,
            col: i % 2 ? '#FACC15' : atk.color
          });
        }
        const moveNames = { jab: 'ДЖЕБ', hook: 'ХУК', uppercut: 'АППЕРКОТ', kick: 'ХАЙ-КИК' };
        callouts.push({
          x: def.x,
          y: 0.38,
          txt: isKo ? `K.O.! -${dmg}` : `${moveNames[moveType] || 'УДАР'} -${dmg}`,
          col: isKo ? '#FACC15' : '#FFFFFF',
          life: 1.2,
          big: isKo || dmg >= 24
        });
      }
      commentText = text;
      syncHudDom();
    }, Math.round(140 * spd));
  };

  const renderStatic = () => {
    const leftPool = participants.filter((p) => p.corner === 'left').reduce((a, p) => a + p.bet, 0);
    const rightPool = participants.filter((p) => p.corner === 'right').reduce((a, p) => a + p.bet, 0);
    const totalPool = Math.max(1, leftPool + rightPool);
    const leftPct = Math.round((leftPool / totalPool) * 100);
    const targetMult = koBonus ? 2.5 : 2.0;

    root.innerHTML = `
      ${renderGameHeader('UFC Бой', 'ufc')}

      <div class="rubup-2col">
        <div class="rubup-left-panel">
          <div class="bet-amount-card">
            <div class="muted" style="font-size:11px;margin-bottom:6px">Выберите угол бойца</div>
            <div class="ufc-corner-grid">
              <button type="button" class="ufc-corner-btn red ${selectedCorner === 'left' ? 'active' : ''}" id="ufc-pick-left" ${fighting ? 'disabled' : ''}>
                <strong>Левый (RED)</strong>
                <span>Амир «Орёл» • ${targetMult}×</span>
              </button>
              <button type="button" class="ufc-corner-btn blue ${selectedCorner === 'right' ? 'active' : ''}" id="ufc-pick-right" ${fighting ? 'disabled' : ''}>
                <strong>Правый (BLUE)</strong>
                <span>Маркус «Тайсон» • ${targetMult}×</span>
              </button>
            </div>

            <div class="row-between" style="margin:8px 0">
              <label class="inline-flex-ic muted" style="font-size:12px;cursor:pointer">
                <input type="checkbox" id="ufc-ko-chk" ${koBonus ? 'checked' : ''} ${fighting ? 'disabled' : ''} />
                <span>Победа нокаутом (2.5×)</span>
              </label>
              <button type="button" class="case-fast-toggle ${fastX2 ? 'active' : ''}" id="ufc-x2-btn" ${fighting ? 'disabled' : ''}>⚡ 2×</button>
            </div>

            <div class="rubup-bet-box">
              <span class="text-gold">★</span>
              <input type="number" min="1" max="50000" value="${bet}" id="ufc-bet-in" ${fighting ? 'disabled' : ''} />
              <button type="button" class="bet-inline-chip" id="ufc-half" ${fighting ? 'disabled' : ''}>1/2</button>
              <button type="button" class="bet-inline-chip" id="ufc-dbl" ${fighting ? 'disabled' : ''}>2×</button>
              <button type="button" class="bet-inline-chip" id="ufc-max" ${fighting ? 'disabled' : ''}>МАКС</button>
            </div>
          </div>

          <button type="button" class="btn-rubup-primary" id="ufc-go-btn" ${fighting ? 'disabled' : ''}>
            ${fighting ? 'Идёт поединок...' : `Поставить ${bet} ★ (→ ${Math.round(bet * targetMult)} ★)`}
          </button>

          <div class="bet-amount-card">
            <div class="row-between" style="margin-bottom:6px">
              <strong style="font-size:12.5px">Пул раунда</strong>
              <strong class="text-gold" style="font-size:12px">${totalPool} ★</strong>
            </div>
            <div class="ufc-pool-bar" style="margin:0 0 8px">
              <div class="ufc-pool-red" style="width:${leftPct}%"></div>
              <div class="ufc-pool-blue" style="width:${100 - leftPct}%"></div>
            </div>
            <div class="participants-list" style="margin-top:0">
              ${participants
                .map(
                  (p) => `
                <div class="participant-row">
                  <span>${escapeHtml(p.name)}</span>
                  <strong class="${p.corner === 'left' ? 'text-red' : 'text-blue'}">${p.corner === 'left' ? 'RED' : 'BLUE'} • ${p.bet} ★</strong>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="rubup-right-stage ufc-canvas-stage">
          <div class="ufc-hud-overlay">
            <div class="ufc-hp-wrap">
              <div class="ufc-hp-meta"><span>Амир</span><span id="ufc-hp-left-txt">${fLeft.hp}%</span></div>
              <div class="ufc-hp-track"><div class="ufc-hp-fill red" id="ufc-hp-left" style="width:${fLeft.hp}%"></div></div>
            </div>
            <div class="ufc-vs-badge">${fighting ? 'LIVE' : 'VS'}</div>
            <div class="ufc-hp-wrap right">
              <div class="ufc-hp-meta"><span id="ufc-hp-right-txt">${fRight.hp}%</span><span>Маркус</span></div>
              <div class="ufc-hp-track"><div class="ufc-hp-fill blue" id="ufc-hp-right" style="width:${fRight.hp}%"></div></div>
            </div>
          </div>

          <canvas id="ufc-canvas" class="ufc-canvas"></canvas>

          <div class="ufc-commentary-bar" id="ufc-commentary">${commentText}</div>
          <div class="ufc-history-strip" style="margin:8px 0 0">
            ${history
              .slice(0, 8)
              .map((h) => `<span class="history-chip ${h === 'left' ? 'red' : 'blue'}">${h === 'left' ? 'RED' : 'BLUE'}</span>`)
              .join('')}
          </div>
        </div>
      </div>
    `;

    bindHeaderActions(root, onBack);
    root.querySelector('#ufc-pick-left').onclick = () => {
      if (fighting) return;
      selectedCorner = 'left';
      playSound('click');
      renderStatic();
    };
    root.querySelector('#ufc-pick-right').onclick = () => {
      if (fighting) return;
      selectedCorner = 'right';
      playSound('click');
      renderStatic();
    };
    root.querySelector('#ufc-ko-chk').onchange = (e) => {
      koBonus = e.target.checked;
      playSound('click');
      renderStatic();
    };
    root.querySelector('#ufc-x2-btn').onclick = () => {
      fastX2 = !fastX2;
      playSound('click');
      renderStatic();
    };

    const betIn = root.querySelector('#ufc-bet-in');
    betIn.oninput = () => {
      bet = Math.max(1, Math.floor(Number(betIn.value) || 1));
      const goBtn = root.querySelector('#ufc-go-btn');
      if (goBtn && !fighting) goBtn.textContent = `Поставить ${bet} ★ (→ ${Math.round(bet * targetMult)} ★)`;
    };
    root.querySelector('#ufc-half').onclick = () => { if (!fighting) { bet = Math.max(1, Math.floor(bet / 2)); renderStatic(); } };
    root.querySelector('#ufc-dbl').onclick = () => { if (!fighting) { bet = Math.min(50000, bet * 2); renderStatic(); } };
    root.querySelector('#ufc-max').onclick = () => { if (!fighting) { bet = Math.max(1, getState().stars); renderStatic(); } };

    root.querySelector('#ufc-go-btn').onclick = () => {
      if (fighting) return;
      const res = placeBet(bet, 'UFC Бой');
      if (!res.ok) return;

      fighting = true;
      fLeft = makeFighter('left');
      fRight = makeFighter('right');
      sparks = [];
      shockwaves = [];
      callouts = [];
      confetti = [];
      participants = [
        { name: `${getState().user.name} (Вы)`, corner: selectedCorner, bet },
        ...participants.slice(0, 3)
      ];
      commentText = 'Гонг! Бойцы сходятся в центре октагона!';
      playSound('bell');
      renderStatic();

      const winner = Math.random() < 0.5 ? 'left' : 'right';
      const byKo = Math.random() < 0.72;
      const spd = fastX2 ? 0.55 : 1;

      const winF = winner === 'left' ? fLeft : fRight;
      const loseF = winner === 'left' ? fRight : fLeft;

      later(() => triggerMove(fLeft, fRight, 'jab', 14, false, false, 'Амир открывает бой точным джебом!'), Math.round(450 * spd));
      later(() => triggerMove(fRight, fLeft, 'kick', 18, false, false, 'Маркус отвечает жёстким мидл-киком!'), Math.round(1150 * spd));
      later(() => triggerMove(loseF, winF, 'hook', 0, true, false, `${winF.name} ставит жёсткий блок перчатками!`), Math.round(1850 * spd));
      later(() => triggerMove(winF, loseF, 'hook', 24, false, false, `${winF.name} пробивает плотный левый хук!`), Math.round(2550 * spd));
      later(() => {
        if (byKo) {
          triggerMove(winF, loseF, 'uppercut', 64, false, true, `НОКАУТ! ${winF.name} укладывает соперника апперкотом!`);
        } else {
          triggerMove(winF, loseF, 'jab', 26, false, false, `${winF.name} доминирует в концовке раунда!`);
        }
      }, Math.round(3250 * spd));

      later(() => {
        fighting = false;
        winF.anim = 'win';
        for (let i = 0; i < 42; i++) {
          confetti.push({
            x: Math.random(),
            y: -0.1 - Math.random() * 0.4,
            vy: 0.25 + Math.random() * 0.25,
            col: ['#FACC15', '#6366F1', '#22C55E', '#FF4757'][i % 4]
          });
        }

        history.unshift(winner);
        const wonCorner = winner === selectedCorner;
        const wonBet = wonCorner && (!koBonus || byKo);
        if (wonBet) {
          const mult = koBonus ? 2.5 : 2;
          const prize = Math.round(bet * mult);
          recordBetResult('UFC Бой', bet, prize, mult);
          playSound('bigwin');
          haptic('success');
          showToast(`Победа в UFC! +${prize} ★`);
          commentText = `ПОБЕДА ${winF.name}${byKo ? ' (KO)' : ' (Решение)'}! Ваш выигрыш +${prize} ★`;
        } else {
          recordBetResult('UFC Бой', bet, 0, 0);
          playSound('lose');
          haptic('error');
          commentText = wonCorner ? `Победил ${winF.name}, но по очкам (без нокаута)` : `Победил ${winF.name}${byKo ? ' (KO)' : ''}`;
          showToast(commentText, 'error');
        }
        renderStatic();
      }, Math.round(4150 * spd));
    };
  };

  renderStatic();

  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    [fLeft, fRight].forEach((f) => {
      if (f.anim === 'ko') {
        f.koFall = Math.min(1, f.koFall + dt * 2.8);
      } else if (f.anim !== 'idle' && f.anim !== 'win') {
        f.animProgress += dt / Math.max(0.15, f.animDur);
        if (f.animProgress >= 1) {
          f.anim = 'idle';
          f.animProgress = 0;
        }
      }
      // Smoothly return fighters to home stance
      f.x += (f.homeX - f.x) * Math.min(1, dt * 6);
    });

    drawOctagon(now, dt);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return stopAll;
}
