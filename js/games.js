import { GIFTS, CASES, getGiftById } from './catalog.js?v=20261220h';
import { UI_ICONS, GAME_SPRITES, STORM_SVGS, tgStarSvg, spriteToImage, giftSvg } from './icons.js';
import { playSound, isSoundEnabled } from './sound.js?v=20261220h';
import { getAdminConfig, updateAdminConfig } from './admin.js?v=20261220h';
import {
  TON_RATE,
  getState,
  subscribe,
  toggleSound,
  addStars,
  addGift,
  removeGift,
  placeBet,
  recordBetResult,
  generateFairHash,
  showToast,
  haptic
} from './state.js?v=20261220h';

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

function openFairModal(gameTitle, gameId, fairBtn) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const seedKey = 'gm_client_seed';
  const nonceKey = 'gm_fair_nonce';
  let clientSeed = localStorage.getItem(seedKey) || 'gift_money_client_777';
  let nonce = Number(localStorage.getItem(nonceKey) || '1');
  let serverHash = fairBtn?.dataset?.hash || generateFairHash(gameId);

  const renderFairModal = () => {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="fair-backdrop">
        <div class="modal-sheet rubup-modal-card">
          <div class="modal-header">
            <div class="modal-title">Честная игра • ${escapeHtml(gameTitle)}</div>
            <button type="button" class="back-pill-btn" id="fair-close-btn">✕</button>
          </div>
          <p class="muted" style="font-size:12.5px;margin-bottom:12px">
            Provably Fair: результат раунда определяется сочетанием SHA-256 хэша сервера, вашего Client Seed и счётчика Nonce.
          </p>
          <div class="fair-modal-field">
            <div class="muted" style="font-size:11px;margin-bottom:4px">Server Seed Hash (SHA-256)</div>
            <div class="fair-hash-box" id="fair-hash-val">#${escapeHtml(serverHash)}</div>
          </div>
          <div class="fair-modal-field">
            <div class="row-between" style="margin-bottom:4px">
              <span class="muted" style="font-size:11px">Client Seed</span>
              <span class="muted" style="font-size:11px">Nonce: <strong style="color:#E2E8F0">${nonce}</strong></span>
            </div>
            <input type="text" id="fair-client-in" class="fair-client-input" value="${escapeHtml(clientSeed)}" maxlength="40" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">
            <button type="button" class="btn-secondary" id="fair-copy-btn">Копировать хэш</button>
            <button type="button" class="btn-rubup-primary" id="fair-rotate-btn">Сменить сид</button>
          </div>
        </div>
      </div>
    `;
    const close = () => { modalRoot.innerHTML = ''; };
    modalRoot.querySelector('#fair-close-btn').onclick = close;
    modalRoot.querySelector('#fair-backdrop').onclick = (e) => {
      if (e.target.id === 'fair-backdrop') close();
    };
    const clientIn = modalRoot.querySelector('#fair-client-in');
    clientIn.onchange = () => {
      clientSeed = (clientIn.value || '').trim() || 'gift_money_client_777';
      localStorage.setItem(seedKey, clientSeed);
    };
    modalRoot.querySelector('#fair-copy-btn').onclick = () => {
      playSound('click');
      navigator.clipboard?.writeText(serverHash).catch(() => {});
      showToast('Хэш скопирован');
    };
    modalRoot.querySelector('#fair-rotate-btn').onclick = () => {
      playSound('click');
      haptic('light');
      clientSeed = (clientIn.value || '').trim() || `seed_${Math.random().toString(36).slice(2, 8)}`;
      nonce += 1;
      serverHash = generateFairHash(`${gameId}_${nonce}`);
      localStorage.setItem(seedKey, clientSeed);
      localStorage.setItem(nonceKey, String(nonce));
      if (fairBtn) fairBtn.dataset.hash = serverHash;
      showToast('Сид обновлён');
      renderFairModal();
    };
  };

  renderFairModal();
}

function bindHeaderActions(root, onBack, gameTitle = 'Игра', gameId = 'game') {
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
      const resolvedTitle = root.querySelector('.game-title-badge')?.textContent?.trim() || gameTitle;
      openFairModal(resolvedTitle, gameId, fairBtn);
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
    mines: mountMines,
    plinko: mountPlinko,
    blackjack: mountBlackjack,
    mansion: mountMansion,
    arena: mountArena
  };

  const runner = runners[gameId] || mountUFC;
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
    if (curTarget.isStars || curTarget.stars <= baseValue) {
      const higher = GIFTS.find((g) => !g.isStars && g.stars > baseValue) || GIFTS[GIFTS.length - 1];
      targetGiftId = higher.id;
    }
  };

  const calcMetrics = (baseValue, targetStars) => {
    const adm = getAdminConfig();
    const u = adm.upgrade || {};
    const hf = Math.max(20, Number(u.houseFactor) || 92);
    const minC = Math.max(1, Number(u.minChance) || 4);
    const maxC = Math.min(99, Math.max(minC + 1, Number(u.maxChance) || 82));
    const bias = Number(adm.globalRtpBias) || 0;
    const raw = (baseValue / targetStars) * hf * (1 + bias / 100);
    const chance = Math.min(maxC, Math.max(minC, Math.round(raw)));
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
      if (g.isStars || g.stars <= baseValue) return false;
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
        const cands = GIFTS.filter((g) => !g.isStars && g.stars > baseValue);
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
        const cands = GIFTS.filter((g) => !g.isStars && g.stars > baseValue);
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
      const uForce = getAdminConfig().upgrade?.forceNext || 'auto';
      let win = Math.random() * 100 < chance;
      if (uForce === 'win') {
        win = true;
        updateAdminConfig({ upgrade: { forceNext: 'auto' } });
      } else if (uForce === 'lose') {
        win = false;
        updateAdminConfig({ upgrade: { forceNext: 'auto' } });
      }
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
   2. ЛЕДЕНЦОВЫЙ БУМ (6x5 Candy Boom Tumble Slot — 1:1)
   ================================================== */
function mountStorm(root, onBack) {
  const BET_STEPS = [5, 9, 15, 25, 50, 100, 200, 500, 1000, 2500, 5000];
  const SYMBOLS = [
    { id: 'apple', label: 'Яблоко', base: 0.78, weight: 8, color: '#FF4757' },
    { id: 'plum', label: 'Слива', base: 0.60, weight: 9, color: '#A855F7' },
    { id: 'watermelon', label: 'Арбуз', base: 0.48, weight: 10, color: '#22C55E' },
    { id: 'grape', label: 'Виноград', base: 0.38, weight: 12, color: '#8B5CF6' },
    { id: 'banana', label: 'Банан', base: 0.30, weight: 13, color: '#FACC15' },
    { id: 'flower', label: 'Цветок', base: 0.25, weight: 14, color: '#F472B6' },
    { id: 'diamond', label: 'Ромб', base: 0.20, weight: 16, color: '#FB923C' },
    { id: 'hex', label: 'Сота', base: 0.17, weight: 17, color: '#FBBF24' },
    { id: 'drop', label: 'Капля', base: 0.14, weight: 18, color: '#38BDF8' }
  ];
  const TOTAL_SYM_W = SYMBOLS.reduce((a, s) => a + s.weight, 0);
  const BOMB_MULTS = [
    { m: 2, w: 32 },
    { m: 3, w: 24 },
    { m: 5, w: 18 },
    { m: 8, w: 11 },
    { m: 10, w: 7 },
    { m: 15, w: 4 },
    { m: 25, w: 2.2 },
    { m: 50, w: 1.1 },
    { m: 100, w: 0.5 },
    { m: 500, w: 0.2 }
  ];
  const TOTAL_BOMB_W = BOMB_MULTS.reduce((a, b) => a + b.w, 0);
  const INITIAL_LAYOUT = [
    'banana', 'drop', 'diamond', 'grape', 'flower', 'apple',
    'apple', 'hex', 'watermelon', 'plum', 'banana', 'drop',
    'drop', 'diamond', 'grape', 'flower', 'apple', 'hex',
    'hex', 'watermelon', 'plum', 'banana', 'drop', 'diamond',
    'diamond', 'grape', 'flower', 'apple', 'hex', 'watermelon'
  ];
  const SYM_ASSETS = [
    'apple', 'plum', 'watermelon', 'grape', 'banana',
    'flower', 'diamond', 'hex', 'drop', 'lollipop', 'bomb'
  ];
  const symSrc = (name) => `assets/candy_boom/${name}.png?v=20261220b`;
  const symImg = (name, label = '', cls = 'cb-sym-img') =>
    `<img class="${cls}" src="${symSrc(name)}" alt="" aria-label="${escapeHtml(label)}" draggable="false" decoding="async" />`;

  SYM_ASSETS.forEach((name) => {
    const img = new Image();
    img.src = symSrc(name);
  });

  let betIdx = 1; // 9 ★
  let bet = BET_STEPS[betIdx];
  let chanceMode = 'none'; // 'none' | 'double' | 'triple'
  let speedLv = 1; // 1 | 2 | 3
  let autoSpin = false;
  let spinning = false;
  let settingsOpen = false;
  let lastWin = 0;
  let fsLeft = 0;
  let fsTotal = 0;
  let fsMult = 0;
  let fsTotalWin = 0;
  let board = [];
  let lastStatusMsg = 'ДЕЛАЙТЕ ВАШИ СТАВКИ!';
  let timers = [];
  let fxParticles = [];
  let fxRafId = null;
  let fxLastTs = performance.now();
  let ceParticles = [];
  let ceRafId = null;
  let ceLastTs = performance.now();
  let unmounted = false;
  let countUpRaf = null;
  const fairHash = generateFairHash('storm');

  document.body.classList.add('candy-boom-open');

  const schedule = (fn, ms) => {
    const id = setTimeout(() => {
      if (!unmounted) fn();
    }, ms);
    timers.push(id);
    return id;
  };
  const clearAllTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  const getEffBet = () => {
    if (chanceMode === 'triple') return Math.round(bet * 1.8);
    if (chanceMode === 'double') return Math.round(bet * 1.25);
    return bet;
  };

  const pickWeightedSym = () => {
    let r = Math.random() * TOTAL_SYM_W;
    for (const s of SYMBOLS) {
      r -= s.weight;
      if (r <= 0) return s;
    }
    return SYMBOLS[SYMBOLS.length - 1];
  };

  const pickBombMult = () => {
    let r = Math.random() * TOTAL_BOMB_W;
    for (const b of BOMB_MULTS) {
      r -= b.w;
      if (r <= 0) return b.m;
    }
    return 2;
  };

  const rollCell = (inFreeSpins = fsLeft > 0) => {
    const cb = getAdminConfig().candy || {};
    const baseScat = Math.max(0.002, (Number(cb.scatterChance) || 2.4) / 100);
    const baseBomb = Math.max(0.002, (Number(cb.bombChance) || 2.8) / 100);
    const scatterProb = inFreeSpins
      ? Math.max(0.015, baseScat)
      : chanceMode === 'triple'
      ? Math.min(0.28, baseScat * 2.8)
      : chanceMode === 'double'
      ? Math.min(0.22, baseScat * 2.0)
      : baseScat;
    const bombProb = inFreeSpins
      ? Math.min(0.32, Math.max(0.06, baseBomb * 3.2))
      : chanceMode === 'triple'
      ? Math.min(0.25, baseBomb * 2.5)
      : chanceMode === 'double'
      ? Math.min(0.2, baseBomb * 1.7)
      : baseBomb;
    const r = Math.random();
    if (r < scatterProb) return { kind: 'scatter' };
    if (r < scatterProb + bombProb) return { kind: 'bomb', mult: pickBombMult() };
    const sym = pickWeightedSym();
    return { kind: 'sym', id: sym.id, base: sym.base };
  };

  const initShowcaseBoard = () => {
    board = INITIAL_LAYOUT.map((id) => {
      const sym = SYMBOLS.find((s) => s.id === id) || SYMBOLS[0];
      return { kind: 'sym', id: sym.id, base: sym.base };
    });
  };
  initShowcaseBoard();

  const logoMarkup = () => `
    <div class="cb-logo-title" role="img" aria-label="ЛЕДЕНЦОВЫЙ БУМ">
      <span class="cb-logo-main" data-text="ЛЕДЕНЦОВЫЙ">ЛЕДЕНЦОВЫЙ</span>
      <span class="cb-logo-boom" data-text="БУМ">БУМ</span>
    </div>
  `;

  const buildCellInner = (cell) => {
    if (cell.kind === 'bomb') {
      return `
        ${symImg('bomb', `${cell.mult}x`, 'cb-sym-img cb-sym-bomb')}
        <span class="cb-bomb-txt">${cell.mult}x</span>
      `;
    }
    if (cell.kind === 'scatter') {
      return `
        ${symImg('lollipop', 'BONUS', 'cb-sym-img cb-sym-scatter')}
        <span class="cb-scatter-txt">BONUS</span>
      `;
    }
    const symMeta = SYMBOLS.find((x) => x.id === cell.id);
    return symImg(symMeta ? cell.id : 'apple', symMeta ? symMeta.label : '');
  };

  const cellClasses = (cell, extra = '') => {
    const kindCls = cell.kind === 'bomb' ? 'bomb' : cell.kind === 'scatter' ? 'scatter' : '';
    return `cb-cell ${kindCls} ${extra}`.trim();
  };

  const renderGridCells = (mode = 'static', fallMap = null) => {
    const gridEl = root.querySelector('#cb-grid-6x5');
    if (!gridEl) return;
    gridEl.innerHTML = board
      .map((cell, idx) => {
        const col = idx % 6;
        const row = Math.floor(idx / 6);
        let extra = '';
        let style = '';
        if (mode === 'drop-in') {
          extra = 'cb-drop-in';
          const spdScale = speedLv === 3 ? 0.38 : speedLv === 2 ? 0.65 : 1;
          const delay = Math.round((col * 82 + (4 - row) * 34) * spdScale);
          style = `style="animation-delay:${delay}ms;--cb-drop-dur:${speedLv === 3 ? '220ms' : speedLv === 2 ? '360ms' : '560ms'}"`;
        } else if (mode === 'gravity' && fallMap && fallMap[idx] > 0) {
          extra = 'cb-gravity-fall';
          const rows = fallMap[idx];
          const spdScale = speedLv === 3 ? 0.38 : speedLv === 2 ? 0.65 : 1;
          const dur = Math.min(640, Math.round((280 + rows * 85) * spdScale));
          const delay = Math.round(col * (speedLv === 3 ? 18 : 42));
          style = `style="--drop-y:calc(-${rows} * 108%);--cb-grav-dur:${dur}ms;animation-delay:${delay}ms"`;
        }
        return `<div class="${cellClasses(cell, extra)}" data-idx="${idx}" ${style}>${buildCellInner(cell)}</div>`;
      })
      .join('');
  };

  // --- 60 FPS Grid FX Particle Canvas ---
  const ensureFxLoop = () => {
    if (fxRafId || unmounted) return;
    fxLastTs = performance.now();
    const tick = (now) => {
      if (unmounted) { fxRafId = null; return; }
      const canvas = root.querySelector('#cb-fx-canvas');
      if (!canvas) { fxRafId = null; return; }
      const dt = Math.min(0.05, (now - fxLastTs) / 1000);
      fxLastTs = now;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth || 420;
      const h = canvas.clientHeight || 350;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const c = canvas.getContext('2d');
      c.save();
      c.scale(dpr, dpr);
      c.clearRect(0, 0, w, h);
      for (let i = fxParticles.length - 1; i >= 0; i--) {
        const p = fxParticles[i];
        p.life -= dt;
        if (p.life <= 0) { fxParticles.splice(i, 1); continue; }
        p.vy += (p.g ?? 420) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        const alpha = Math.min(1, p.life / p.maxLife);
        c.save();
        c.globalAlpha = alpha;
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        if (p.shape === 'star') {
          c.fillStyle = p.col;
          c.beginPath();
          for (let s = 0; s < 5; s++) {
            const a = (s * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(a) * p.r;
            const py = Math.sin(a) * p.r;
            if (s === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath();
          c.fill();
        } else if (p.shape === 'shard') {
          c.fillStyle = p.col;
          c.beginPath();
          c.roundRect(-p.r, -p.r * 0.65, p.r * 2, p.r * 1.3, p.r * 0.4);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,0.55)';
          c.beginPath();
          c.arc(-p.r * 0.3, -p.r * 0.2, p.r * 0.28, 0, Math.PI * 2);
          c.fill();
        } else {
          c.fillStyle = p.col;
          c.beginPath();
          c.arc(0, 0, p.r, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
      c.restore();
      if (fxParticles.length > 0) {
        fxRafId = requestAnimationFrame(tick);
      } else {
        fxRafId = null;
      }
    };
    fxRafId = requestAnimationFrame(tick);
  };

  const spawnCellBurst = (cellIdx, baseCol = '#FDE047', count = 12) => {
    const frame = root.querySelector('#cb-grid-frame');
    const cellEl = root.querySelector(`.cb-cell[data-idx="${cellIdx}"]`);
    if (!frame || !cellEl) return;
    const fRect = frame.getBoundingClientRect();
    const cRect = cellEl.getBoundingClientRect();
    const cx = cRect.left - fRect.left + cRect.width / 2;
    const cy = cRect.top - fRect.top + cRect.height / 2;
    const palette = [baseCol, '#FFFFFF', '#FDE047', '#F472B6'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 75 + Math.random() * 190;
      const life = 0.42 + Math.random() * 0.35;
      fxParticles.push({
        x: cx + (Math.random() - 0.5) * 14,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 95,
        g: 460,
        r: i % 3 === 0 ? 5.5 + Math.random() * 3.5 : 3 + Math.random() * 3.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        col: palette[i % palette.length],
        shape: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'shard' : 'dot',
        life,
        maxLife: life
      });
    }
    ensureFxLoop();
  };

  // --- Fullscreen Big Win / Bonus Fountain Canvas ---
  const ensureCeLoop = () => {
    if (ceRafId || unmounted) return;
    ceLastTs = performance.now();
    const tick = (now) => {
      if (unmounted) { ceRafId = null; return; }
      const canvas = root.querySelector('#cb-celeb-canvas');
      if (!canvas) { ceRafId = null; return; }
      const dt = Math.min(0.05, (now - ceLastTs) / 1000);
      ceLastTs = now;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const c = canvas.getContext('2d');
      c.save();
      c.scale(dpr, dpr);
      c.clearRect(0, 0, w, h);
      for (let i = ceParticles.length - 1; i >= 0; i--) {
        const p = ceParticles[i];
        p.life -= dt;
        if (p.life <= 0) { ceParticles.splice(i, 1); continue; }
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        const alpha = Math.min(1, p.life / p.maxLife * 1.4);
        c.save();
        c.globalAlpha = alpha;
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        c.fillStyle = p.col;
        if (p.shape === 'star') {
          c.beginPath();
          for (let s = 0; s < 5; s++) {
            const a = (s * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(a) * p.r;
            const py = Math.sin(a) * p.r;
            if (s === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath();
          c.fill();
        } else {
          c.beginPath();
          c.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
      c.restore();
      if (ceParticles.length > 0) {
        ceRafId = requestAnimationFrame(tick);
      } else {
        ceRafId = null;
      }
    };
    ceRafId = requestAnimationFrame(tick);
  };

  const spawnFountain = (count = 56) => {
    const w = window.innerWidth || 800;
    const h = window.innerHeight || 600;
    const cols = ['#FDE047', '#F59E0B', '#EC4899', '#FFFFFF', '#A855F7', '#38BDF8'];
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 0.25 : 0.75;
      const life = 1.2 + Math.random() * 1.1;
      ceParticles.push({
        x: w * side + (Math.random() - 0.5) * 80,
        y: h * 0.72,
        vx: (Math.random() - 0.5) * 360 + (side < 0.5 ? 110 : -110),
        vy: -(380 + Math.random() * 340),
        g: 620,
        r: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        col: cols[i % cols.length],
        shape: i % 2 === 0 ? 'star' : 'coin',
        life,
        maxLife: life
      });
    }
    ensureCeLoop();
  };

  const triggerShake = (heavy = false) => {
    const frame = root.querySelector('#cb-grid-frame');
    if (!frame) return;
    frame.classList.remove('cb-shake', 'cb-shake-heavy');
    void frame.offsetWidth;
    frame.classList.add(heavy ? 'cb-shake-heavy' : 'cb-shake');
    schedule(() => frame.classList.remove('cb-shake', 'cb-shake-heavy'), 420);
  };

  const showFloatingBadge = (text, xPx = null, yPx = null, cls = 'cb-float-popup') => {
    const fxLayer = root.querySelector('#cb-popup-layer');
    if (!fxLayer) return;
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    if (xPx !== null && yPx !== null) {
      el.style.left = `${xPx}px`;
      el.style.top = `${yPx}px`;
    }
    fxLayer.appendChild(el);
    schedule(() => el.remove(), cls.includes('cluster') ? 950 : 1200);
    return el;
  };

  const clearPopups = () => {
    const fxLayer = root.querySelector('#cb-popup-layer');
    if (fxLayer) fxLayer.innerHTML = '';
  };

  const showCelebrationOverlay = ({ kicker, title, amount = 0, theme = 'win', autoMs = 1900, onDone = null }) => {
    const layer = root.querySelector('#cb-celebration-layer');
    if (!layer) { if (onDone) onDone(); return; }
    if (countUpRaf) { cancelAnimationFrame(countUpRaf); countUpRaf = null; }
    layer.innerHTML = `
      <div class="cb-celeb-backdrop ${theme}">
        <div class="cb-celeb-card">
          <div class="cb-celeb-kicker">${escapeHtml(kicker)}</div>
          <div class="cb-celeb-title">${escapeHtml(title)}</div>
          ${amount > 0 ? `<div class="cb-celeb-amount" id="cb-celeb-num">+0 ★</div>` : ''}
          <div class="cb-celeb-hint">Нажмите, чтобы продолжить</div>
        </div>
      </div>
    `;
    layer.classList.add('open');
    if (theme === 'win' || theme === 'summary') spawnFountain(theme === 'win' ? 68 : 48);
    if (amount > 0) {
      const numEl = layer.querySelector('#cb-celeb-num');
      const start = performance.now();
      const dur = Math.min(1150, autoMs * 0.65);
      const step = (now) => {
        if (unmounted) return;
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(amount * eased);
        if (numEl) numEl.textContent = `+${val.toLocaleString('ru-RU')} ★`;
        if (t < 1) countUpRaf = requestAnimationFrame(step);
        else countUpRaf = null;
      };
      countUpRaf = requestAnimationFrame(step);
    }
    let finished = false;
    let dismissTimer = null;
    const close = () => {
      if (finished) return;
      finished = true;
      if (dismissTimer) clearTimeout(dismissTimer);
      if (countUpRaf) { cancelAnimationFrame(countUpRaf); countUpRaf = null; }
      layer.classList.remove('open');
      layer.innerHTML = '';
      if (onDone) onDone();
    };
    layer.onclick = close;
    dismissTimer = schedule(close, autoMs);
  };

  // True column gravity: computes fallRows for BOTH surviving and new cells
  const applyColumnGravity = (removeSet) => {
    const fallMap = new Array(30).fill(0);
    for (let c = 0; c < 6; c++) {
      const survivors = [];
      for (let r = 0; r < 5; r++) {
        const idx = r * 6 + c;
        if (!removeSet.has(idx)) survivors.push({ cell: board[idx], origRow: r });
      }
      const missing = 5 - survivors.length;
      for (let r = 0; r < 5; r++) {
        const idx = r * 6 + c;
        if (r < missing) {
          board[idx] = rollCell(fsLeft > 0);
          fallMap[idx] = missing + (missing - r) * 0.35;
        } else {
          const s = survivors[r - missing];
          board[idx] = s.cell;
          fallMap[idx] = Math.max(0, r - s.origRow);
        }
      }
    }
    return fallMap;
  };

  const syncControls = (statusMsg = lastStatusMsg) => {
    lastStatusMsg = statusMsg;
    const s = getState();
    const effBet = getEffBet();
    const doubleCost = Math.round(bet * 1.25);
    const tripleCost = Math.round(bet * 1.8);
    const soundOn = isSoundEnabled();

    const fsWrap = root.querySelector('.cb-fullscreen');
    if (fsWrap) fsWrap.classList.toggle('freespins', fsLeft > 0);

    const ribbon = root.querySelector('#cb-fs-ribbon');
    if (ribbon) {
      if (fsLeft > 0) {
        ribbon.hidden = false;
        ribbon.textContent = `ФРИСПИНЫ ${fsLeft}/${fsTotal} • ×${Math.max(1, fsMult)}`;
      } else {
        ribbon.hidden = true;
      }
    }

    const hudStars = root.querySelector('#cb-hud-stars');
    const botStars = root.querySelector('#cb-bot-stars');
    const betVal = root.querySelector('#cb-bet-val');
    if (hudStars) hudStars.textContent = s.stars.toLocaleString('ru-RU');
    if (botStars) botStars.textContent = s.stars.toLocaleString('ru-RU');
    if (betVal) betVal.textContent = effBet.toLocaleString('ru-RU');

    const statusEl = root.querySelector('#cb-status-line');
    if (statusEl) {
      statusEl.textContent = statusMsg;
      statusEl.classList.toggle('win', lastWin > 0);
    }

    const lock = spinning || fsLeft > 0;
    const tripleBtn = root.querySelector('#cb-triple-btn');
    if (tripleBtn) {
      tripleBtn.disabled = lock;
      tripleBtn.classList.toggle('active', chanceMode === 'triple');
      const pr = tripleBtn.querySelector('.cb-feat-price-num');
      const pill = tripleBtn.querySelector('.cb-feat-pill');
      if (pr) pr.textContent = tripleCost.toLocaleString('ru-RU');
      if (pill) {
        pill.textContent = chanceMode === 'triple' ? 'ВКЛ' : 'ВЫКЛ';
        pill.classList.toggle('on', chanceMode === 'triple');
      }
    }

    const doubleBtn = root.querySelector('#cb-double-btn');
    if (doubleBtn) {
      doubleBtn.disabled = lock;
      doubleBtn.classList.toggle('active', chanceMode === 'double');
      const pr = doubleBtn.querySelector('.cb-dbl-price-num');
      const tog = doubleBtn.querySelector('.cb-dbl-toggle');
      const togB = doubleBtn.querySelector('.cb-dbl-toggle b');
      if (pr) pr.textContent = doubleCost.toLocaleString('ru-RU');
      if (tog) tog.classList.toggle('on', chanceMode === 'double');
      if (togB) togB.textContent = chanceMode === 'double' ? 'ВКЛ' : 'ВЫКЛ';
    }

    const minusBtn = root.querySelector('#cb-bet-minus');
    const plusBtn = root.querySelector('#cb-bet-plus');
    if (minusBtn) minusBtn.disabled = lock;
    if (plusBtn) plusBtn.disabled = lock;

    const spinBtn = root.querySelector('#cb-spin-btn');
    if (spinBtn) {
      spinBtn.disabled = spinning;
      spinBtn.classList.toggle('spinning', spinning);
    }

    const speedBtn = root.querySelector('#cb-speed-btn');
    if (speedBtn) {
      speedBtn.classList.toggle('active', speedLv >= 2);
      speedBtn.title = `Скорость: ${speedLv}x`;
      const tag = speedBtn.querySelector('.cb-speed-tag');
      if (speedLv >= 2) {
        if (tag) tag.textContent = `${speedLv}x`;
        else {
          const em = document.createElement('em');
          em.className = 'cb-speed-tag';
          em.textContent = `${speedLv}x`;
          speedBtn.appendChild(em);
        }
      } else if (tag) {
        tag.remove();
      }
    }

    const autoBtn = root.querySelector('#cb-auto-btn');
    if (autoBtn) {
      autoBtn.classList.toggle('active', autoSpin);
      autoBtn.innerHTML = autoSpin
        ? `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
             <path d="M21 12a9 9 0 1 1-2.6-6.36"/>
             <path d="M21 4v5h-5"/>
             <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none"/>
           </svg>`;
    }

    const soundBtn = root.querySelector('#cb-sound-btn');
    if (soundBtn) {
      soundBtn.classList.toggle('off', !soundOn);
      soundBtn.innerHTML = soundOn
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
             <path d="M11 5L6 9H2v6h4l5 4V5z"/>
             <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
             <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
           </svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
             <path d="M11 5L6 9H2v6h4l5 4V5z"/>
             <path d="m22 9-6 6"/><path d="m16 9 6 6"/>
           </svg>`;
    }
  };

  let runSpinRef = () => {};

  const renderSettingsModal = () => {
    const slot = root.querySelector('#cb-settings-slot');
    if (!slot) return;
    if (!settingsOpen) {
      slot.innerHTML = '';
      return;
    }
    const cbBuy = Math.max(5, Number(getAdminConfig().candy?.bonusBuyMult) || 35);
    const cbFs = Math.max(3, Math.round(Number(getAdminConfig().candy?.fsCount) || 10));
    const bonusCost = bet * cbBuy;
    slot.innerHTML = `
      <div class="cb-settings-backdrop" id="cb-settings-backdrop">
        <div class="cb-settings-card">
          <div class="cb-settings-head">
            <strong>Леденцовый Бум</strong>
            <button type="button" class="cb-settings-close" id="cb-settings-close">✕</button>
          </div>
          <button type="button" class="cb-buy-bonus-btn" id="cb-buy-bonus-btn" ${spinning || fsLeft > 0 ? 'disabled' : ''}>
            ${symImg('lollipop', 'Bonus', 'cb-bb-img')}
            <div>
              <strong>Купить бонус (${cbFs} фриспинов)</strong>
              <span>${bonusCost.toLocaleString('ru-RU')} ★</span>
            </div>
          </button>
          <div class="cb-settings-info">
            <div><b>Правила:</b> 8+ одинаковых символов в любом месте дают каскадный выигрыш.</div>
            <div><b>Бонус:</b> 4+ леденца запускают 10 бесплатных вращений с накопительными бомбами 2x–500x.</div>
            <div><b>Provably Fair:</b> <button type="button" class="cb-fair-link" id="cb-fair-btn">#${fairHash}</button></div>
          </div>
        </div>
      </div>
    `;
    const closeSettings = () => {
      settingsOpen = false;
      renderSettingsModal();
    };
    slot.querySelector('#cb-settings-close').onclick = closeSettings;
    slot.querySelector('#cb-settings-backdrop').onclick = (e) => {
      if (e.target.id === 'cb-settings-backdrop') closeSettings();
    };
    slot.querySelector('#cb-buy-bonus-btn').onclick = () => {
      closeSettings();
      runSpinRef(true);
    };
    slot.querySelector('#cb-fair-btn').onclick = () => {
      closeSettings();
      openFairModal('Леденцовый Бум', 'storm', { dataset: { hash: fairHash } });
    };
  };

  const mountShell = () => {
    const s = getState();
    const effBet = getEffBet();
    const doubleCost = Math.round(bet * 1.25);
    const tripleCost = Math.round(bet * 1.8);
    const userAvatar = s.user.photoUrl
      ? `<img src="${escapeHtml(s.user.photoUrl)}" alt="${escapeHtml(s.user.name)}" />`
      : escapeHtml(s.user.initials || 'GM');
    const xpPct = Math.max(8, Math.min(100, Number(s.xp) || 0));

    root.innerHTML = `
      <div class="cb-fullscreen">
        <div class="cb-corner-nav">
          <button type="button" class="cb-icon-circle" id="cb-back-btn" aria-label="Назад">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>
            </svg>
          </button>

          <div class="cb-hud-pill">
            <div class="cb-hud-avatar">${userAvatar}</div>
            <div class="cb-hud-user">
              <div class="cb-hud-name">${escapeHtml((s.user.name || 'PLAYER').toUpperCase())}</div>
              <div class="cb-hud-lvl-row">
                <span>${s.level}</span>
                <div class="cb-hud-bar"><i style="width:${xpPct}%"></i></div>
                <span>${s.level + 1}</span>
              </div>
            </div>
            <div class="cb-hud-balances">
              <div class="cb-hud-bal-item">${tgStarSvg(14, 'cbh1')}<span id="cb-hud-stars">${s.stars.toLocaleString('ru-RU')}</span></div>
              <div class="cb-hud-bal-item muted-ton">
                <img src="assets/currencies/ton.svg" width="14" height="14" alt="TON" style="width:14px;height:14px;object-fit:contain" />
                <span>${s.ton > 0 ? s.ton.toFixed(1) : '0'}</span>
              </div>
            </div>
            <button type="button" class="cb-hud-plus" id="cb-topup-btn" aria-label="Пополнить">+</button>
          </div>

          <button type="button" class="cb-icon-circle" id="cb-close-btn" aria-label="Закрыть">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
              <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
            </svg>
          </button>
        </div>

        <div class="cb-center-col">
          <div class="cb-logo-wrap">
            ${logoMarkup()}
            <div class="cb-fs-ribbon" id="cb-fs-ribbon" hidden></div>
          </div>

          <div class="cb-grid-frame" id="cb-grid-frame">
            <div class="cb-grid-6x5" id="cb-grid-6x5"></div>
            <canvas id="cb-fx-canvas" class="cb-fx-canvas" aria-hidden="true"></canvas>
            <div class="cb-popup-layer" id="cb-popup-layer" aria-hidden="true"></div>
          </div>

          <div class="cb-feature-row">
            <button type="button" class="cb-triple-btn" id="cb-triple-btn">
              <span class="cb-feat-title">ТРОЙНОЙ<br>ШАНС</span>
              <span class="cb-feat-price"><span class="cb-feat-price-num">${tripleCost.toLocaleString('ru-RU')}</span> ${tgStarSvg(14, 'cbtr')}</span>
              <span class="cb-feat-pill">ВЫКЛ</span>
            </button>

            <button type="button" class="cb-double-btn" id="cb-double-btn">
              <div class="cb-dbl-top">
                <span>СТАВКА</span>
                <span class="cb-dbl-price"><span class="cb-dbl-price-num">${doubleCost.toLocaleString('ru-RU')}</span> ${tgStarSvg(13, 'cbdb')}</span>
              </div>
              <span class="cb-dbl-title">ДВОЙНОЙ ШАНС<br>НА БОНУС</span>
              <span class="cb-dbl-toggle">
                <i class="cb-dbl-dot"></i>
                <b>ВЫКЛ</b>
              </span>
            </button>
          </div>

          <div class="cb-status-line" id="cb-status-line">${escapeHtml(lastStatusMsg)}</div>

          <div class="cb-controls-row">
            <button type="button" class="cb-ctrl-circle cb-turbo-btn" id="cb-speed-btn" title="Скорость: 1x">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M5 6.5L12.5 12 5 17.5V6.5zm7.5 0L20 12l-7.5 5.5V6.5z"/>
              </svg>
            </button>

            <button type="button" class="cb-ctrl-circle" id="cb-bet-minus" aria-label="Уменьшить ставку">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M6 12h12"/></svg>
            </button>

            <button type="button" class="cb-spin-btn" id="cb-spin-btn" aria-label="Крутить">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 11a8.1 8.1 0 0 0-15.5-2m-.5-4v4h4"/>
                <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>
              </svg>
            </button>

            <button type="button" class="cb-ctrl-circle" id="cb-bet-plus" aria-label="Увеличить ставку">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M12 6v12"/><path d="M6 12h12"/></svg>
            </button>

            <button type="button" class="cb-ctrl-circle cb-auto-btn" id="cb-auto-btn" title="Автоспин"></button>
          </div>

          <div class="cb-bottom-meta">
            <div class="cb-meta-side left">
              <button type="button" class="cb-meta-icon" id="cb-settings-btn" aria-label="Настройки">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                  <path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>
                  <circle cx="9" cy="6" r="2.2" fill="#fff"/>
                  <circle cx="15" cy="12" r="2.2" fill="#fff"/>
                  <circle cx="8" cy="18" r="2.2" fill="#fff"/>
                </svg>
              </button>
              <div class="cb-meta-stat">
                <span>БАЛАНС ${tgStarSvg(13, 'cbbal')}</span>
                <strong id="cb-bot-stars">${s.stars.toLocaleString('ru-RU')}</strong>
              </div>
            </div>

            <div class="cb-meta-side right">
              <button type="button" class="cb-meta-icon" id="cb-sound-btn" aria-label="Звук"></button>
              <div class="cb-meta-stat">
                <span>СТАВКА ${tgStarSvg(13, 'cbbet')}</span>
                <strong id="cb-bet-val">${effBet.toLocaleString('ru-RU')}</strong>
              </div>
            </div>
          </div>
        </div>

        <div id="cb-settings-slot"></div>
        <canvas id="cb-celeb-canvas" class="cb-celeb-canvas" aria-hidden="true"></canvas>
        <div class="cb-celebration-layer" id="cb-celebration-layer"></div>
      </div>
    `;

    renderGridCells('static');
    syncControls(lastStatusMsg);

    root.querySelector('#cb-back-btn').onclick = () => { playSound('click'); onBack(); };
    root.querySelector('#cb-close-btn').onclick = () => { playSound('click'); onBack(); };
    root.querySelector('#cb-topup-btn').onclick = () => {
      playSound('click');
      document.getElementById('top-deposit-btn')?.click();
    };
    root.querySelector('#cb-bet-minus').onclick = () => {
      if (spinning || fsLeft > 0) return;
      betIdx = Math.max(0, betIdx - 1);
      bet = BET_STEPS[betIdx];
      playSound('click');
      syncControls();
    };
    root.querySelector('#cb-bet-plus').onclick = () => {
      if (spinning || fsLeft > 0) return;
      betIdx = Math.min(BET_STEPS.length - 1, betIdx + 1);
      bet = BET_STEPS[betIdx];
      playSound('click');
      syncControls();
    };
    root.querySelector('#cb-triple-btn').onclick = () => {
      if (spinning || fsLeft > 0) return;
      chanceMode = chanceMode === 'triple' ? 'none' : 'triple';
      playSound('click');
      syncControls();
    };
    root.querySelector('#cb-double-btn').onclick = () => {
      if (spinning || fsLeft > 0) return;
      chanceMode = chanceMode === 'double' ? 'none' : 'double';
      playSound('click');
      syncControls();
    };
    root.querySelector('#cb-speed-btn').onclick = () => {
      speedLv = (speedLv % 3) + 1;
      playSound('click');
      syncControls();
    };
    root.querySelector('#cb-auto-btn').onclick = () => {
      autoSpin = !autoSpin;
      playSound('click');
      syncControls();
      if (autoSpin && !spinning) runSpinRef(false);
    };
    root.querySelector('#cb-sound-btn').onclick = () => {
      toggleSound();
      haptic('light');
      syncControls();
    };
    root.querySelector('#cb-settings-btn').onclick = () => {
      playSound('click');
      settingsOpen = !settingsOpen;
      renderSettingsModal();
    };
    root.querySelector('#cb-spin-btn').onclick = () => runSpinRef(false);
  };

  runSpinRef = (isBonusBuy = false) => {
    if (spinning || unmounted) return;
    const inFs = fsLeft > 0;
    const cbCfg = getAdminConfig().candy || {};
    const cbBuyMult = Math.max(5, Number(cbCfg.bonusBuyMult) || 35);
    const stake = inFs ? 0 : isBonusBuy ? bet * cbBuyMult : getEffBet();
    if (!inFs) {
      const res = placeBet(stake, isBonusBuy ? 'Леденцовый Бум (Бонус)' : 'Леденцовый Бум');
      if (!res.ok) {
        autoSpin = false;
        syncControls();
        return;
      }
      fsTotalWin = 0;
      fsMult = 0;
    } else {
      fsLeft -= 1;
    }

    spinning = true;
    lastWin = 0;
    clearPopups();
    const roundBetForRecord = inFs ? bet : stake;
    const admSpdMult = Math.max(0.4, Math.min(2.5, Number(cbCfg.speedMult) || 1));
    const spd = (speedLv === 3 ? 0.38 : speedLv === 2 ? 0.65 : 1) / admSpdMult;

    syncControls(inFs ? `ФРИСПИН ${fsTotal - fsLeft} / ${fsTotal}` : 'КРУТИМ...');
    playSound('whoosh', { rate: speedLv === 3 ? 1.4 : 1.0, vol: 0.2 });

    // Phase 1: staggered column fall-out of existing symbols
    root.querySelectorAll('.cb-cell').forEach((el) => {
      const idx = Number(el.dataset.idx) || 0;
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      el.classList.remove('cb-drop-in', 'cb-gravity-fall', 'hit-pop', 'cb-explode', 'bomb-boom', 'scatter-hit');
      el.style.animationDelay = `${Math.round((col * 46 + (4 - row) * 20) * spd)}ms`;
      el.style.setProperty('--cb-out-dur', `${Math.round(320 * spd)}ms`);
      el.classList.add('cb-fall-out');
    });

    const outWait = Math.round(460 * spd);
    schedule(() => {
      // Phase 2: roll new board & staggered drop-in with bounce
      board = Array.from({ length: 30 }, () => rollCell(inFs));
      if (isBonusBuy) {
        [1, 10, 17, 25].forEach((i) => {
          board[i] = { kind: 'scatter' };
        });
      }
      renderGridCells('drop-in');

      // Soft column landing ticks
      for (let col = 0; col < 6; col++) {
        schedule(() => {
          playSound('tick', { rate: 1.02 + col * 0.05, vol: 0.14 });
        }, Math.round((280 + col * 82) * spd));
      }

      let chainRawWin = 0;
      let cascadeStep = 0;

      const continueAfterRound = (triggeredFsNow, finalWin) => {
        spinning = false;
        lastWin = finalWin;
        if (inFs || triggeredFsNow) fsTotalWin += finalWin;

        if (finalWin > 0) {
          recordBetResult(
            'Леденцовый Бум',
            inFs ? 0 : roundBetForRecord,
            finalWin,
            Number((finalWin / Math.max(1, bet)).toFixed(2))
          );
          haptic('success');
        } else if (!inFs) {
          recordBetResult('Леденцовый Бум', roundBetForRecord, 0, 0);
        }

        const nextSpin = () => {
          syncControls(
            triggeredFsNow
              ? `БОНУС! ${fsLeft} ФРИСПИНОВ!`
              : finalWin > 0
              ? `ВЫИГРЫШ +${finalWin.toLocaleString('ru-RU')} ★!`
              : 'ДЕЛАЙТЕ ВАШИ СТАВКИ!'
          );
          if (fsLeft > 0) {
            schedule(() => runSpinRef(false), Math.round(850 * spd));
          } else if (autoSpin) {
            schedule(() => runSpinRef(false), Math.round(850 * spd));
          }
        };

        const showNextOverlay = () => {
          // Bonus summary when last free spin ends
          if (inFs && fsLeft === 0) {
            const totalSummary = fsTotalWin;
            fsTotal = 0;
            fsMult = 0;
            playSound('bigwin');
            showCelebrationOverlay({
              kicker: 'БОНУС ЗАВЕРШЁН',
              title: 'ИТОГ ФРИСПИНОВ',
              amount: totalSummary,
              theme: 'summary',
              autoMs: 2600,
              onDone: nextSpin
            });
            return;
          }
          // Bonus intro on 4+ scatters
          if (triggeredFsNow) {
            playSound('bell');
            showCelebrationOverlay({
              kicker: inFs ? 'ДОП. ФРИСПИНЫ' : '4+ ЛЕДЕНЦА',
              title: inFs ? '+5 ФРИСПИНОВ!' : '10 ФРИСПИНОВ!',
              amount: 0,
              theme: 'bonus',
              autoMs: 1700,
              onDone: nextSpin
            });
            return;
          }
          nextSpin();
        };

        // Big / Mega / Epic Win celebration banner
        if (finalWin >= bet * 10) {
          const tier = finalWin >= bet * 40 ? 'EPIC WIN!' : finalWin >= bet * 20 ? 'MEGA WIN!' : 'BIG WIN!';
          playSound('bigwin');
          showCelebrationOverlay({
            kicker: `${(finalWin / Math.max(1, bet)).toFixed(1)}× СТАВКИ`,
            title: tier,
            amount: finalWin,
            theme: 'win',
            autoMs: 2300,
            onDone: showNextOverlay
          });
        } else {
          if (finalWin > 0) {
            playSound(finalWin >= bet * 4 ? 'bigwin' : 'win');
            if (!inFs) showToast(`Леденцовый Бум: +${finalWin.toLocaleString('ru-RU')} ★!`);
          }
          showNextOverlay();
        }
      };

      const finishRound = () => {
        let bombSum = 0;
        const bombIdxs = [];
        board.forEach((c, idx) => {
          if (c.kind === 'bomb') {
            bombSum += c.mult;
            bombIdxs.push(idx);
          }
        });
        const scatterIdxs = [];
        board.forEach((c, idx) => {
          if (c.kind === 'scatter') scatterIdxs.push(idx);
        });
        const triggeredFsNow = scatterIdxs.length >= 4;
        if (triggeredFsNow) {
          const added = inFs ? 5 : Math.max(3, Math.round(Number(getAdminConfig().candy?.fsCount) || 10));
          fsLeft += added;
          fsTotal = Math.max(fsTotal, fsLeft);
        }

        const handleScatterAndFinish = (finalWin) => {
          if (triggeredFsNow) {
            scatterIdxs.forEach((idx) => {
              root.querySelector(`.cb-cell[data-idx="${idx}"]`)?.classList.add('scatter-hit');
              spawnCellBurst(idx, '#F472B6', 10);
            });
            playSound('bell');
            syncControls(inFs ? '+5 ДОП. ФРИСПИНОВ!' : 'БОНУС! 10 ФРИСПИНОВ!');
            schedule(() => continueAfterRound(true, finalWin), Math.round(780 * spd));
          } else {
            continueAfterRound(false, finalWin);
          }
        };

        // Flying Multiplier Bombs animation!
        if (chainRawWin > 0 && bombSum > 0) {
          const effMult = inFs || fsLeft > 0 ? fsMult + bombSum : bombSum;
          if (inFs || fsLeft > 0) fsMult = effMult;
          const finalWin = chainRawWin * effMult;
          const frame = root.querySelector('#cb-grid-frame');
          const popupLayer = root.querySelector('#cb-popup-layer');
          const fRect = frame?.getBoundingClientRect();
          const cx = fRect ? fRect.width / 2 : 200;
          const cy = fRect ? fRect.height / 2 : 170;

          syncControls(`БОМБЫ ×${effMult}!`);
          playSound('bomb', { vol: 0.48 });
          triggerShake(true);

          bombIdxs.forEach((idx, bi) => {
            const cellEl = root.querySelector(`.cb-cell[data-idx="${idx}"]`);
            if (!cellEl) return;
            cellEl.classList.add('bomb-boom');
            spawnCellBurst(idx, '#FDE047', 16);
            if (fRect && popupLayer) {
              const cRect = cellEl.getBoundingClientRect();
              const sx = cRect.left - fRect.left + cRect.width / 2;
              const sy = cRect.top - fRect.top + cRect.height / 2;
              const fly = document.createElement('div');
              fly.className = 'cb-fly-mult';
              fly.textContent = `${board[idx].mult}x`;
              fly.style.left = `${sx}px`;
              fly.style.top = `${sy}px`;
              fly.style.setProperty('--tx', `${Math.round(cx - sx)}px`);
              fly.style.setProperty('--ty', `${Math.round(cy - sy)}px`);
              fly.style.animationDelay = `${bi * 95}ms`;
              popupLayer.appendChild(fly);
              schedule(() => fly.remove(), 820 + bi * 95);
            }
          });

          schedule(() => {
            playSound('zap', { rate: 1.25 });
            triggerShake(false);
            clearPopups();
            showFloatingBadge(`${chainRawWin} ★ × ${effMult}x = +${finalWin}!`);
          }, Math.round(520 * spd));

          schedule(() => handleScatterAndFinish(finalWin), Math.round(1250 * spd));
          return;
        }

        let finalWin = chainRawWin;
        if (inFs && chainRawWin > 0 && fsMult > 1) {
          finalWin = chainRawWin * fsMult;
          clearPopups();
          showFloatingBadge(`${chainRawWin} ★ × ${fsMult}x`);
        }
        handleScatterAndFinish(finalWin);
      };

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
          finishRound();
          return;
        }

        cascadeStep += 1;
        const removeSet = new Set();
        let stepWin = 0;
        const frame = root.querySelector('#cb-grid-frame');
        const fRect = frame?.getBoundingClientRect();

        winGroups.forEach(([symId, idxs]) => {
          const symObj = SYMBOLS.find((s) => s.id === symId) || SYMBOLS[0];
          const admPay = Math.max(0.2, Number(getAdminConfig().candy?.payoutMult) || 1) * (1 + (Number(getAdminConfig().globalRtpBias) || 0) / 200);
          const groupWin = Math.max(2, Math.round(bet * symObj.base * (idxs.length - 6) * 0.65 * admPay));
          stepWin += groupWin;
          let sumX = 0;
          let sumY = 0;
          let n = 0;
          idxs.forEach((i) => {
            removeSet.add(i);
            const cellEl = root.querySelector(`.cb-cell[data-idx="${i}"]`);
            if (cellEl) {
              cellEl.classList.add('hit-pop');
              if (fRect) {
                const r = cellEl.getBoundingClientRect();
                sumX += r.left - fRect.left + r.width / 2;
                sumY += r.top - fRect.top + r.height / 2;
                n += 1;
              }
            }
          });
          if (n > 0) {
            showFloatingBadge(`+${groupWin} ★`, Math.round(sumX / n), Math.round(sumY / n), 'cb-cluster-win');
          }
        });

        chainRawWin += stepWin;
        lastWin = chainRawWin;
        playSound('gem', { rate: Math.min(1.58, 1.0 + (cascadeStep - 1) * 0.11), vol: 0.45 });
        syncControls(cascadeStep >= 2 ? `КАСКАД ×${cascadeStep}! +${stepWin} ★` : `ВЫИГРЫШ +${stepWin} ★!`);
        if (cascadeStep >= 2) {
          showFloatingBadge(`КАСКАД ×${cascadeStep}`, fRect ? Math.round(fRect.width / 2) : 200, 26, 'cb-combo-pill');
        }

        // Beat 1: highlight & pulse winning symbols -> Beat 2: shatter burst!
        schedule(() => {
          triggerShake(removeSet.size >= 11);
          playSound('pop', { rate: Math.min(1.6, 1.15 + cascadeStep * 0.08), vol: 0.36 });
          removeSet.forEach((i) => {
            const symMeta = SYMBOLS.find((s) => s.id === board[i]?.id);
            const cellEl = root.querySelector(`.cb-cell[data-idx="${i}"]`);
            if (cellEl) {
              cellEl.classList.remove('hit-pop');
              cellEl.classList.add('cb-explode');
            }
            spawnCellBurst(i, symMeta?.color || '#FDE047', 11);
          });

          // Beat 3: true column gravity drop
          schedule(() => {
            const fallMap = applyColumnGravity(removeSet);
            renderGridCells('gravity', fallMap);
            playSound('tick', { rate: 1.15, vol: 0.16 });
            syncControls('ПАДЕНИЕ...');
            schedule(resolveCascade, Math.round(680 * spd));
          }, Math.round(320 * spd));
        }, Math.round(680 * spd));
      };

      schedule(resolveCascade, Math.round(920 * spd));
    }, outWait);
  };

  const unsubscribe = subscribe((s) => {
    const hudStars = root.querySelector('#cb-hud-stars');
    const botStars = root.querySelector('#cb-bot-stars');
    if (hudStars) hudStars.textContent = s.stars.toLocaleString('ru-RU');
    if (botStars) botStars.textContent = s.stars.toLocaleString('ru-RU');
  });

  mountShell();
  return () => {
    unmounted = true;
    autoSpin = false;
    clearAllTimers();
    if (fxRafId) { cancelAnimationFrame(fxRafId); fxRafId = null; }
    if (ceRafId) { cancelAnimationFrame(ceRafId); ceRafId = null; }
    if (countUpRaf) { cancelAnimationFrame(countUpRaf); countUpRaf = null; }
    unsubscribe();
    document.body.classList.remove('candy-boom-open');
  };
}

/* ==================================================
   3. РАКЕТКА (Mobile-First Crash + Bet Queue)
   ================================================== */
const ROCKET_HIST_KEY = 'gm_rocket_history';
function rollRocketCrashPoint(consumeForce = false) {
  const rk = getAdminConfig().rocket || {};
  const forced = Number(rk.forceCrashAt) || 0;
  if (consumeForce && forced >= 1.01) {
    updateAdminConfig({ rocket: { forceCrashAt: 0 } });
    return Number(forced.toFixed(2));
  }
  const instPct = Math.max(0, Math.min(80, Number(rk.instantCrashPct) ?? 10)) / 100;
  const maxF = Math.max(0.35, Math.min(0.97, Number(rk.maxFactor) || 0.88));
  const r = Math.random();
  return r < instPct ? Number((1.01 + Math.random() * 0.14).toFixed(2)) : Number((1 / (1 - Math.random() * maxF)).toFixed(2));
}
function loadRocketHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(ROCKET_HIST_KEY) || 'null');
    if (Array.isArray(saved) && saved.length >= 6) return saved.slice(0, 14);
  } catch {
    // Ignore storage errors
  }
  const fresh = Array.from({ length: 10 }, () => rollRocketCrashPoint());
  try {
    localStorage.setItem(ROCKET_HIST_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage errors
  }
  return fresh;
}
let sharedRocketHistory = loadRocketHistory();

function mountRocket(root, onBack) {
  let bet = 10;
  let phase = 'waiting'; // waiting | flying | crashed
  let mult = 1.0;
  let crashAt = 2.5;
  let autoCash = true;
  let autoCashVal = 2.0;
  let myActiveBet = 0;
  let queuedBet = 0;
  let countdown = 5.0;
  let history = sharedRocketHistory;
  let bots = [];
  let rafId = null;
  let lastTs = performance.now();
  let flyStartTs = 0;
  let particles = [];
  let lastRocketPos = { x: 80, y: 260, ang: -0.34 };
  let flyAway = { active: false, x: 0, y: 0, vx: 0, vy: 0, ang: -0.4, t: 0 };

  const stars = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 1.5,
    s: 0.03 + Math.random() * 0.08
  }));

  const genBots = () => {
    const pool = [
      ['Moone', '#8B5CF6'],
      ['!G|O|A|T!', '#3B82F6'],
      ['Савельев', '#06B6D4'],
      ['wnepsssss', '#6366F1'],
      ['Yung fimoz', '#EC4899'],
      ['DarkStar', '#10B981'],
      ['PepeKing', '#F59E0B'],
      ['TonHunter', '#0EA5E9']
    ];
    bots = pool
      .sort(() => Math.random() - 0.5)
      .slice(0, 5)
      .map(([name, col]) => ({
        name,
        bet: [15, 25, 42, 60, 120, 250, 480][Math.floor(Math.random() * 7)],
        target: 1.25 + Math.random() * 3.8,
        cashed: false,
        col
      }));
  };
  genBots();

  const stopRaf = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const updateActionButton = () => {
    const actBtn = root.querySelector('#rocket-action-btn');
    if (!actBtn) return;
    if (phase === 'waiting') {
      actBtn.disabled = myActiveBet > 0;
      actBtn.classList.remove('cashout-ready', 'queued-bet');
      actBtn.textContent = myActiveBet > 0 ? `Ставка принята (${myActiveBet} ★)` : `Поставить ${bet} ★`;
    } else if (phase === 'flying') {
      if (myActiveBet > 0) {
        actBtn.disabled = false;
        actBtn.textContent = `Забрать ${Math.round(myActiveBet * mult)} ★ (${mult.toFixed(2)}×)`;
        actBtn.classList.add('cashout-ready');
        actBtn.classList.remove('queued-bet');
      } else if (queuedBet > 0) {
        actBtn.disabled = false;
        actBtn.textContent = `Отменить ставку на след. раунд (${queuedBet} ★)`;
        actBtn.classList.remove('cashout-ready');
        actBtn.classList.add('queued-bet');
      } else {
        actBtn.disabled = false;
        actBtn.textContent = `Поставить на след. раунд (${bet} ★)`;
        actBtn.classList.remove('cashout-ready', 'queued-bet');
      }
    } else {
      actBtn.classList.remove('cashout-ready');
      if (queuedBet > 0) {
        actBtn.disabled = false;
        actBtn.classList.add('queued-bet');
        actBtn.textContent = `В очереди на старт (${queuedBet} ★) • Отменить`;
      } else {
        actBtn.disabled = false;
        actBtn.classList.remove('queued-bet');
        actBtn.textContent = `Поставить на след. раунд (${bet} ★)`;
      }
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

    updateActionButton();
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

    c.fillStyle = '#F97316';
    c.beginPath();
    c.moveTo(-38 * scale, -8 * scale);
    c.quadraticCurveTo((-68 - 18 * flicker) * scale, 0, -38 * scale, 8 * scale);
    c.closePath();
    c.fill();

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

    const now = performance.now();
    const starMul = phase === 'flying' ? 1.4 : phase === 'crashed' ? 0.45 : 0;
    stars.forEach((s) => {
      if (starMul > 0) {
        s.x -= s.s * dt * starMul;
        s.y += s.s * dt * (starMul * 0.42);
      }
      if (s.x < 0) s.x = 1;
      if (s.y > 1) s.y = 0;
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.beginPath();
      c.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      c.fill();
    });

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
      const rx = 80;
      const ry = h - 44 + Math.sin(now * 0.005) * 3.5;
      drawFlame(c, rx, ry, -0.26, 0.45, now);
      c.save();
      c.translate(rx, ry);
      c.rotate(-0.26);
      if (rocketImg.complete && rocketImg.naturalWidth > 0) {
        c.drawImage(rocketImg, -44, -26, 88, 52);
      }
      c.restore();

      const cx = w / 2;
      const cy = h / 2 - 14;
      const pct = Math.max(0, countdown / 5);
      c.strokeStyle = 'rgba(255,255,255,0.12)';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(cx, cy, 38, 0, Math.PI * 2);
      c.stroke();

      c.strokeStyle = '#6366F1';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(cx, cy, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      c.stroke();

      c.fillStyle = '#FFFFFF';
      c.font = '900 28px Outfit, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(Math.ceil(countdown)), cx, cy + 2);
    } else {
      const progress = Math.min(1, Math.log(mult) / Math.log(7));
      const padL = 40;
      const padB = h - 34;
      const px = padL + progress * (w - 100);
      const basePy = padB - Math.pow(progress, 0.78) * (h - 90);
      const hoverBob = phase === 'flying' ? Math.sin(now * 0.008) * 3 * Math.min(1, progress * 2) : 0;
      const py = basePy + hoverBob;
      const ctrlX = (padL + px) * 0.55;
      const ctrlY = padB;

      const col = phase === 'crashed' ? '#FF4757' : '#818CF8';
      const grad = c.createLinearGradient(0, py, 0, padB);
      grad.addColorStop(0, phase === 'crashed' ? 'rgba(255,71,87,0.32)' : 'rgba(99,102,241,0.34)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      c.beginPath();
      c.moveTo(padL, padB);
      c.quadraticCurveTo(ctrlX, ctrlY, px, py);
      c.lineTo(px, padB);
      c.closePath();
      c.fillStyle = grad;
      c.fill();

      c.save();
      c.beginPath();
      c.moveTo(padL, padB);
      c.quadraticCurveTo(ctrlX, ctrlY, px, py);
      c.strokeStyle = col;
      c.lineWidth = 4;
      c.shadowColor = phase === 'crashed' ? 'rgba(255,71,87,0.55)' : 'rgba(129,140,248,0.65)';
      c.shadowBlur = 12;
      c.stroke();
      c.restore();

      const rawAng = Math.atan2(py - ctrlY, px - ctrlX);
      const ang = Math.max(-0.68, Math.min(-0.20, rawAng));

      if (phase === 'flying') {
        lastRocketPos = { x: px, y: py, ang };
        const exhaustCols = ['#FEF08A', '#F97316', '#818CF8'];
        const nozX = px - Math.cos(ang) * 34;
        const nozY = py - Math.sin(ang) * 34;
        particles.push({
          x: nozX + (Math.random() - 0.5) * 4,
          y: nozY + (Math.random() - 0.5) * 4,
          vx: -Math.cos(ang) * (75 + Math.random() * 55) + (Math.random() - 0.5) * 24,
          vy: -Math.sin(ang) * (75 + Math.random() * 55) + (Math.random() - 0.5) * 24,
          life: 0.42 + Math.random() * 0.15,
          col: exhaustCols[Math.floor(Math.random() * exhaustCols.length)],
          r: 2.5 + Math.random() * 2.5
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
        drawFlame(c, px, py, ang, 0.92, now);
        c.save();
        c.translate(px, py);
        c.rotate(ang);
        if (rocketImg.complete && rocketImg.naturalWidth > 0) {
          c.drawImage(rocketImg, -42, -25, 84, 50);
        }
        c.restore();
      } else if (phase === 'crashed' && flyAway.active) {
        if (flyAway.x > -140 && flyAway.x < w + 140 && flyAway.y > -140 && flyAway.y < h + 140) {
          drawFlame(c, flyAway.x, flyAway.y, flyAway.ang, 1.35, now);
          c.save();
          c.translate(flyAway.x, flyAway.y);
          c.rotate(flyAway.ang);
          if (rocketImg.complete && rocketImg.naturalWidth > 0) {
            c.drawImage(rocketImg, -42, -25, 84, 50);
          }
          c.restore();
        }
      }

      c.fillStyle = phase === 'crashed' ? '#FF4757' : '#FFFFFF';
      c.font = '900 40px Outfit, sans-serif';
      c.textAlign = 'center';
      c.fillText(`${mult.toFixed(2)}×`, w / 2, h / 2 - 12);
      if (phase === 'crashed') {
        c.fillStyle = '#FCA5A5';
        c.font = '700 13px Inter, sans-serif';
        c.fillText('РАКЕТА УЛЕТЕЛА', w / 2, h / 2 + 18);
      }
    }

    c.restore();
  };

  root.innerHTML = `
    ${renderGameHeader('Ракетка', 'rocket')}

    <div class="rubup-2col rocket-layout">
      <div class="rubup-left-panel rocket-left">
        <button type="button" class="btn-rubup-primary rocket-main-btn" id="rocket-action-btn">Поставить ${bet} ★</button>

        <div class="rocket-controls-grid">
          <div class="bet-amount-card">
            <div class="muted" style="font-size:11px;margin-bottom:4px">Сумма ставки</div>
            <div class="rubup-bet-box">
              <span class="text-gold">★</span>
              <input type="number" min="1" max="50000" value="${bet}" id="rocket-bet-in" />
              <button type="button" class="bet-inline-chip" id="r-half">1/2</button>
              <button type="button" class="bet-inline-chip" id="r-dbl">2×</button>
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
        </div>

        <div class="bet-amount-card rocket-players-card">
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
    updateActionButton();
  };
  root.querySelector('#r-half').onclick = () => {
    bet = Math.max(1, Math.floor(bet / 2));
    betIn.value = String(bet);
    updateActionButton();
  };
  root.querySelector('#r-dbl').onclick = () => {
    bet = Math.min(50000, bet * 2);
    betIn.value = String(bet);
    updateActionButton();
  };
  root.querySelector('#r-max').onclick = () => {
    bet = Math.max(1, getState().stars);
    betIn.value = String(bet);
    updateActionButton();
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
    } else if ((phase === 'flying' && myActiveBet === 0) || phase === 'crashed') {
      if (queuedBet > 0) {
        addStars(queuedBet, 'Ракетка (отмена очереди)');
        queuedBet = 0;
        showToast('Ставка на следующий раунд отменена');
        updateActionButton();
      } else {
        const res = placeBet(bet, 'Ракетка (очередь)');
        if (!res.ok) return;
        queuedBet = bet;
        showToast(`Ставка ${queuedBet} ★ поставлена на следующий раунд`);
        updateActionButton();
      }
    }
  };

  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (phase === 'waiting') {
      countdown -= dt;
      if (countdown <= 0) {
        phase = 'flying';
        flyAway.active = false;
        mult = 1.0;
        flyStartTs = now;
        particles = [];
        crashAt = rollRocketCrashPoint(true);
        playSound('plane');
        renderLeftAndTop();
      }
    } else if (phase === 'flying') {
      const elapsed = (now - flyStartTs) / 1000;
      const gRate = Math.max(0.06, Math.min(0.4, Number(getAdminConfig().rocket?.growthRate) || 0.175));
      mult = Number(Math.pow(Math.E, gRate * elapsed).toFixed(2));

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
        flyAway = {
          active: true,
          x: lastRocketPos.x,
          y: lastRocketPos.y,
          vx: 380,
          vy: -290,
          ang: lastRocketPos.ang - 0.12,
          t: 0
        };
        history.unshift(crashAt);
        if (history.length > 14) history.length = 14;
        try {
          localStorage.setItem(ROCKET_HIST_KEY, JSON.stringify(history));
        } catch {
          // Ignore storage errors
        }
        if (myActiveBet > 0) {
          recordBetResult('Ракетка', myActiveBet, 0, 0);
          myActiveBet = 0;
          showToast(`Краш на ${crashAt.toFixed(2)}×`, 'error');
        }
        playSound('crash');
        renderLeftAndTop();
        countdown = 2.6;
      } else if (botsChanged) {
        renderLeftAndTop();
      } else if (myActiveBet > 0) {
        updateActionButton();
      }
    } else if (phase === 'crashed') {
      if (flyAway.active) {
        flyAway.t += dt;
        flyAway.vx += 950 * dt;
        flyAway.vy -= 700 * dt;
        flyAway.x += flyAway.vx * dt;
        flyAway.y += flyAway.vy * dt;
        flyAway.ang = Math.atan2(flyAway.vy, flyAway.vx);

        const nozX = flyAway.x - Math.cos(flyAway.ang) * 38;
        const nozY = flyAway.y - Math.sin(flyAway.ang) * 38;
        const turboCols = ['#FEF08A', '#F97316', '#EF4444', '#818CF8'];
        for (let k = 0; k < 2; k++) {
          particles.push({
            x: nozX + (Math.random() - 0.5) * 6,
            y: nozY + (Math.random() - 0.5) * 6,
            vx: -Math.cos(flyAway.ang) * (150 + Math.random() * 120) + (Math.random() - 0.5) * 50,
            vy: -Math.sin(flyAway.ang) * (150 + Math.random() * 120) + (Math.random() - 0.5) * 50,
            life: 0.45 + Math.random() * 0.2,
            col: turboCols[Math.floor(Math.random() * turboCols.length)],
            r: 3 + Math.random() * 3
          });
        }
      }
      countdown -= dt;
      if (countdown <= 0) {
        phase = 'waiting';
        flyAway.active = false;
        countdown = 5.0;
        mult = 1.0;
        genBots();
        if (queuedBet > 0) {
          myActiveBet = queuedBet;
          queuedBet = 0;
        }
        renderLeftAndTop();
      }
    }

    drawCanvas(dt);
    rafId = requestAnimationFrame(loop);
  };

  rafId = requestAnimationFrame(loop);
  return () => {
    stopRaf();
    if (phase === 'waiting' && myActiveBet > 0) {
      addStars(myActiveBet, 'Ракетка (возврат ставки)');
      myActiveBet = 0;
    }
    if (queuedBet > 0) {
      addStars(queuedBet, 'Ракетка (возврат очереди)');
      queuedBet = 0;
    }
  };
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
  let lastOpenedIdx = -1;
  let gameOver = false;

  const calcMult = (opened = revealed.size) => {
    if (opened === 0) return 1.0;
    let m = 1.0;
    for (let i = 0; i < opened; i++) {
      m *= (25 - i) / Math.max(1, 25 - minesCount - i);
    }
    const rtp = Math.max(0.5, Math.min(1.2, (Number(getAdminConfig().mines?.rtpPct) || 96) / 100));
    return Number((m * rtp).toFixed(2));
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
          <div class="mines-grid-rubup ${turbo ? 'turbo' : ''}">
            ${Array.from({ length: 25 })
              .map((_, idx) => {
                const isOpen = revealed.has(idx);
                const isBomb = bombs.has(idx);
                const isFresh = idx === lastOpenedIdx;
                let cls = 'mine-cell-rubup';
                let inner = '';
                if (isOpen && !isBomb) {
                  cls += isFresh ? ' safe flip-in' : ' safe';
                  inner = UI_ICONS.diamond;
                } else if (isOpen && isBomb) {
                  cls += isFresh ? ' boom flip-in' : ' boom';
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
        const stBtn = root.querySelector('#mines-start');
        if (stBtn && !playing) stBtn.textContent = `Начать игру (${bet} ★)`;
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
      lastOpenedIdx = idx;
      if (bombs.has(idx)) {
        playing = false;
        gameOver = true;
        recordBetResult('Мины', bet, 0, 0);
        playSound('mines_bomb');
        haptic('error');
        showToast('Вы попали на мину!', 'error');
      } else {
        playSound('mines_gem');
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
        lastOpenedIdx = -1;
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
  let pinFlashes = [];
  let bucketFlashes = [];
  let lastFrameTs = performance.now();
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
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
    lastFrameTs = now;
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

    // Decay pin & bucket flash timers
    for (let i = pinFlashes.length - 1; i >= 0; i--) {
      pinFlashes[i].t += dt;
      if (pinFlashes[i].t >= 0.28) pinFlashes.splice(i, 1);
    }
    for (let i = bucketFlashes.length - 1; i >= 0; i--) {
      bucketFlashes[i].t += dt;
      if (bucketFlashes[i].t >= 0.35) bucketFlashes.splice(i, 1);
    }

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

    // Draw pin hit ripples
    pinFlashes.forEach((pf) => {
      const p = pf.t / 0.28;
      const rad = 5 + p * 14;
      c.save();
      c.strokeStyle = `rgba(253, 224, 71, ${(1 - p) * 0.85})`;
      c.lineWidth = 2.2 * (1 - p * 0.5);
      c.beginPath();
      c.arc(pf.x, pf.y, rad, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = `rgba(255, 255, 255, ${(1 - p) * 0.65})`;
      c.beginPath();
      c.arc(pf.x, pf.y, 4.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });

    // Draw multiplier buckets
    const bCount = mults.length;
    const bw = Math.min(38, (w - 40) / bCount - 3);
    const totalBW = bCount * (bw + 3) - 3;
    const startBX = (w - totalBW) / 2;
    mults.forEach((m, idx) => {
      const bx = startBX + idx * (bw + 3);
      const flash = bucketFlashes.find((bf) => bf.idx === idx);
      const bounceY = flash ? Math.sin((flash.t / 0.35) * Math.PI) * 5.5 : 0;
      const col = m >= 10 ? '#FF4757' : m >= 2 ? '#F59E0B' : m >= 1 ? '#6366F1' : '#334155';
      c.save();
      if (flash) {
        c.shadowColor = m >= 2 ? 'rgba(253, 224, 71, 0.95)' : 'rgba(129, 140, 248, 0.9)';
        c.shadowBlur = 16 * (1 - flash.t / 0.35);
      }
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(bx, botY + 12 + bounceY, bw, 26, 6);
      c.fill();
      if (flash) {
        c.fillStyle = `rgba(255, 255, 255, ${(1 - flash.t / 0.35) * 0.45})`;
        c.beginPath();
        c.roundRect(bx, botY + 12 + bounceY, bw, 26, 6);
        c.fill();
      }
      c.restore();
      c.fillStyle = '#FFFFFF';
      c.font = '800 10px Outfit, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(`${m}×`, bx + bw / 2, botY + 25 + bounceY);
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
        if (stepIdx < rows) {
          const hitOff = b.path.slice(0, stepIdx).reduce((a, v) => a + v, 0);
          pinFlashes.push({
            x: w / 2 + hitOff * (pinGap * 0.5),
            y: topY + stepIdx * rowH,
            t: 0
          });
        }
      }

      if (stepIdx >= rows) {
        const win = Math.round(b.bet * b.mult);
        const bucketIdx = b.path.filter((v) => v === 1).length;
        bucketFlashes.push({ idx: bucketIdx, t: 0 });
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
        if (balls.length > 0) {
          showToast('Дождитесь падения шариков', 'error');
          return;
        }
        risk = b.dataset.r;
        playSound('click');
        render();
      };
    });
    root.querySelectorAll('.pl-rows').forEach((b) => {
      b.onclick = () => {
        if (balls.length > 0) {
          showToast('Дождитесь падения шариков', 'error');
          return;
        }
        rows = Number(b.dataset.row);
        playSound('click');
        render();
      };
    });

    root.querySelector('#pl-drop-btn').onclick = () => {
      const res = placeBet(bet, 'Plinko');
      if (!res.ok) return;
      const edgeBias = (Number(getAdminConfig().plinko?.edgeBias) || 0) / 100;
      const path = [];
      let net = 0;
      for (let i = 0; i < rows; i++) {
        let pRight = 0.5;
        if (edgeBias !== 0 && net !== 0) {
          pRight = net > 0 ? 0.5 + edgeBias * 0.5 : 0.5 - edgeBias * 0.5;
        }
        const step = Math.random() < Math.max(0.15, Math.min(0.85, pRight)) ? 1 : -1;
        net += step;
        path.push(step);
      }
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
  let roundStake = 25;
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

  const renderCardHtml = (c, hidden = false, idx = 0) => {
    if (hidden) return `<div class="bj-card back bj-card-deal" style="animation-delay:${idx * 65}ms">★</div>`;
    const isRed = c.s === '♥' || c.s === '♦';
    return `
      <div class="bj-card ${isRed ? 'red' : ''} bj-card-deal" style="animation-delay:${idx * 65}ms">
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
                </div>
                ${
                  playerHand.length === 2
                    ? `<button type="button" class="btn-secondary" id="bj-double" style="margin-top:8px;width:100%;border-color:rgba(250,204,21,0.45);color:#FDE047">Удвоить (×2 • +${bet} ★)</button>`
                    : ''
                }`
              : `<button type="button" class="btn-rubup-primary" id="bj-deal">Раздать (${bet} ★)</button>`
          }
        </div>

        <div class="rubup-right-stage bj-table">
          <div class="bj-zone">
            <div class="muted">Дилер (${dVal})</div>
            <div class="bj-cards-row">
              ${dealerHand.length ? dealerHand.map((c, i) => renderCardHtml(c, dealerHide && i === 1, i)).join('') : '<div class="bj-card empty"></div>'}
            </div>
          </div>

          <div class="bj-status-mid">${msg}</div>

          <div class="bj-zone">
            <div class="muted">Ваша рука (<strong class="text-lime">${pVal}</strong>)${playing && roundStake !== bet ? ` • ставка ${roundStake} ★` : ''}</div>
            <div class="bj-cards-row">
              ${playerHand.length ? playerHand.map((c, i) => renderCardHtml(c, false, i)).join('') : '<div class="bj-card empty"></div>'}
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
        const dealEl = root.querySelector('#bj-deal');
        if (dealEl && !playing) dealEl.textContent = `Раздать (${bet} ★)`;
      };
    }
    const half = root.querySelector('#bj-half');
    if (half) half.onclick = () => { if (!playing) { bet = Math.max(1, Math.floor(bet / 2)); render(); } };
    const dbl = root.querySelector('#bj-dbl');
    if (dbl) dbl.onclick = () => { if (!playing) { bet = Math.min(50000, bet * 2); render(); } };

    const finishRound = () => {
      dealerHide = false;
      const p = handValue(playerHand);
      const bjCfg = getAdminConfig().blackjack || {};
      const standAt = Math.max(12, Math.min(20, Math.round(Number(bjCfg.dealerStand) || 17)));
      const winMul = Math.max(1.2, Number(bjCfg.winMult) || 2.0);
      const bjMul = Math.max(1.5, Number(bjCfg.bjMult) || 2.5);
      if (p <= 21) {
        while (handValue(dealerHand) < standAt) {
          dealerHand.push(drawCard());
        }
      }
      const d = handValue(dealerHand);
      playing = false;

      if (p > 21) {
        recordBetResult('Блэкджек', roundStake, 0, 0);
        playSound('lose');
        render('Перебор (>21)! Вы проиграли');
      } else if (d > 21 || p > d) {
        const isBJ = p === 21 && playerHand.length === 2;
        const m = isBJ ? bjMul : winMul;
        const win = Math.round(roundStake * m);
        recordBetResult('Блэкджек', roundStake, win, m);
        playSound('bigwin');
        haptic('success');
        showToast(`Победа! +${win} ★`);
        render(`Победа! +${win} ★`);
      } else if (p === d) {
        recordBetResult('Блэкджек', roundStake, roundStake, 1);
        playSound('coin');
        render('Ничья — ставка возвращена');
      } else {
        recordBetResult('Блэкджек', roundStake, 0, 0);
        playSound('lose');
        render(`Дилер выиграл (${d} vs ${p})`);
      }
    };

    const dealBtn = root.querySelector('#bj-deal');
    if (dealBtn) {
      dealBtn.onclick = () => {
        const res = placeBet(bet, 'Блэкджек');
        if (!res.ok) return;
        roundStake = bet;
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

    const dblBtn = root.querySelector('#bj-double');
    if (dblBtn) {
      dblBtn.onclick = () => {
        if (!playing || playerHand.length !== 2) return;
        const res = placeBet(bet, 'Блэкджек (×2)');
        if (!res.ok) return;
        roundStake = bet * 2;
        playerHand.push(drawCard());
        playSound('tick');
        finishRound();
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
  const admFloors = getAdminConfig().mansion?.floors;
  const FLOORS = Array.isArray(admFloors) && admFloors.length === 5 ? admFloors.map((x) => Math.max(1.05, Number(x) || 1.5)) : [1.45, 2.15, 3.25, 5.0, 8.5];
  let bet = 20;
  let active = false;
  let curFloor = 0; // 0..4
  let traps = []; // index 0..2 per floor
  let revealed = []; // picked index per floor
  let lastFloorRevealed = -1;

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
                          if (fIdx === lastFloorRevealed && (wasPicked || isTrap)) {
                            cls += ' mansion-pop';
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
    if (betIn) {
      betIn.oninput = () => {
        bet = Math.max(1, Math.floor(Number(betIn.value) || 1));
        const stBtn = root.querySelector('#man-start');
        if (stBtn && !active) stBtn.textContent = `Войти в особняк (${bet} ★)`;
      };
    }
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
        lastFloorRevealed = -1;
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
        lastFloorRevealed = f;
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
  let tickTimers = [];
  const clearTickTimers = () => {
    tickTimers.forEach(clearTimeout);
    tickTimers = [];
  };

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
    betIn.oninput = () => {
      bet = Math.max(1, Math.floor(Number(betIn.value) || 1));
      const joinEl = root.querySelector('#ar-join-btn');
      if (joinEl && !spinning) joinEl.textContent = `Внести +${bet} ★ в банк`;
    };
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
      const adm = getAdminConfig();
      const luck = (Number(adm.arena?.playerLuckBoost) || 0) + (Number(adm.globalRtpBias) || 0) * 0.6;
      const weights = allPlayers.map((p) => (p.isMe ? Math.max(1, p.bet * (1 + luck / 100)) : p.bet));
      const wTotal = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * wTotal;
      let winner = allPlayers[0];
      let startAngleDeg = 0;
      let winMidDeg = 0;
      for (let i = 0; i < allPlayers.length; i++) {
        const p = allPlayers[i];
        const spanDeg = (p.bet / totalPot) * 360;
        if (r <= weights[i]) {
          winner = p;
          winMidDeg = startAngleDeg + spanDeg * 0.5;
          break;
        }
        r -= weights[i];
        startAngleDeg += spanDeg;
      }

      wheelDeg += 1440 + ((360 - winMidDeg - (wheelDeg % 360) + 360) % 360);
      clearTickTimers();
      [40, 130, 230, 340, 470, 620, 790, 980, 1200, 1450, 1740, 2080, 2480, 2940, 3450].forEach((ms) => {
        tickTimers.push(setTimeout(() => playSound('tick'), ms));
      });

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
        clearTickTimers();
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
    clearTickTimers();
    if (!spinning && myStake > 0) {
      addStars(myStake, 'Арена PvP (возврат ставки)');
      myStake = 0;
    }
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
    targetX: side === 'left' ? 0.34 : 0.66,
    x: side === 'left' ? 0.34 : 0.66,
    hp: 100,
    stamina: 100,
    anim: 'idle',
    animProgress: 0,
    animDur: 0.62,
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

  const fighterSprites = {
    left: {
      idle: loadChibiFighter('assets/ufc_left.jpg'),
      punch: loadChibiFighter('assets/ufc_left_punch.jpg'),
      kick: loadChibiFighter('assets/ufc_left_kick.jpg'),
      hit: loadChibiFighter('assets/ufc_left_hit.jpg'),
      block: loadChibiFighter('assets/ufc_left_block.jpg'),
      win: loadChibiFighter('assets/ufc_left_win.jpg')
    },
    right: {
      idle: loadChibiFighter('assets/ufc_right.jpg'),
      punch: loadChibiFighter('assets/ufc_right_punch.jpg'),
      kick: loadChibiFighter('assets/ufc_right_kick.jpg'),
      hit: loadChibiFighter('assets/ufc_right_hit.jpg'),
      block: null,
      win: loadChibiFighter('assets/ufc_right_win.jpg')
    }
  };

  let hitstopTimer = 0;

  const pickPoseSprite = (f) => {
    const bank = fighterSprites[f.side];
    let key = 'idle';
    if (f.anim === 'jab' || f.anim === 'hook' || f.anim === 'uppercut') key = 'punch';
    else if (f.anim === 'kick') key = 'kick';
    else if (f.anim === 'hit' || f.anim === 'ko') key = 'hit';
    else if (f.anim === 'block') key = 'block';
    else if (f.anim === 'win') key = 'win';

    const desired = bank[key];
    if (desired && desired.ready && (desired.canvas || desired.rawImg)) {
      return { sprite: desired, poseKey: key };
    }
    return { sprite: bank.idle, poseKey: 'idle' };
  };

  const drawFighter = (c, f, cw, ch, now) => {
    const { sprite, poseKey } = pickPoseSprite(f);
    const baseX = f.x * cw;
    const baseY = ch * 0.81;
    const size = Math.min(198, Math.max(132, cw * 0.33));
    const t = Math.min(1, f.animProgress);
    const swing = Math.sin(t * Math.PI);

    // Grounded heavyweight breathing & subtle stance weight shift (no goofy bouncing/jumping)
    const bouncePhase = f.side === 'left' ? 0 : 1.9;
    const isMoving = Math.abs((f.targetX ?? f.homeX) - f.x) > 0.015;
    const breath = Math.sin(now * 0.0028 + bouncePhase);
    const footworkBob = f.anim === 'ko' || f.anim === 'win'
      ? 0
      : Math.sin(now * (isMoving ? 0.009 : 0.0044) + bouncePhase) * (isMoving ? 2.6 : 1.6);
    const stanceSway = f.anim === 'ko' || f.anim === 'win'
      ? 0
      : Math.cos(now * 0.0024 + bouncePhase) * 2.5;
    let sx = 1 + breath * 0.009;
    let sy = 1 - breath * 0.011;
    let tilt = f.anim === 'win' ? Math.sin(now * 0.0022) * 0.018 : 0;
    let offsetX = stanceSway;
    let offsetY = footworkBob;

    // Smooth ease curve (hold slightly at apex of strike so punches/kicks read clearly)
    const strikeCurve = Math.sin(Math.pow(t, 0.72) * Math.PI);

    if (f.anim === 'jab' || f.anim === 'hook' || f.anim === 'uppercut') {
      const reach = f.anim === 'hook' ? 22 : f.anim === 'uppercut' ? 18 : 16;
      offsetX = f.dir * strikeCurve * reach;
      offsetY = f.anim === 'uppercut' ? -strikeCurve * 7 : -strikeCurve * 2;
      tilt = f.dir * strikeCurve * (f.anim === 'uppercut' ? 0.03 : 0.055);
      sx = 1 + strikeCurve * 0.04;
      sy = 1 - strikeCurve * 0.025;
    } else if (f.anim === 'kick') {
      offsetX = f.dir * strikeCurve * 16;
      offsetY = -strikeCurve * 6;
      tilt = -f.dir * strikeCurve * 0.045;
      sx = 1 + strikeCurve * 0.035;
    } else if (f.anim === 'block') {
      offsetX = -f.dir * swing * 4;
      offsetY = 3.5 * swing;
      sx = 1.02;
      sy = 0.975;
    } else if (f.anim === 'hit') {
      offsetX = -f.dir * strikeCurve * 18;
      offsetY = -strikeCurve * 4;
      tilt = -f.dir * strikeCurve * 0.1;
      sx = 0.985;
      sy = 1.02;
    } else if (f.anim === 'win') {
      // Grounded proud champion stance — slow deep breathing only
      sy = 1 + Math.sin(now * 0.0028) * 0.014;
      sx = 1 - Math.sin(now * 0.0028) * 0.006;
      offsetY = 0;
    }

    c.save();
    c.translate(baseX + offsetX, baseY + offsetY);

    // Champion overhead spotlight beam (grounded victory drama, no jumping!)
    if (f.anim === 'win') {
      const beam = c.createLinearGradient(0, -ch * 0.85, 0, 12);
      beam.addColorStop(0, 'rgba(253, 224, 71, 0.24)');
      beam.addColorStop(0.65, 'rgba(253, 224, 71, 0.09)');
      beam.addColorStop(1, 'rgba(253, 224, 71, 0)');
      c.fillStyle = beam;
      c.beginPath();
      c.moveTo(-42, -ch * 0.85);
      c.lineTo(42, -ch * 0.85);
      c.lineTo(size * 0.56, 12);
      c.lineTo(-size * 0.56, 12);
      c.closePath();
      c.fill();
    }

    // Dynamic ground shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.58)';
    c.beginPath();
    c.ellipse(0, 4 - offsetY * 0.42, f.anim === 'ko' ? size * 0.44 : size * 0.29, 8.5, 0, 0, Math.PI * 2);
    c.fill();

    // Subtle fighter rim glow matching corner color
    const rimCol = f.side === 'left' ? 'rgba(255, 71, 87, 0.18)' : 'rgba(59, 130, 246, 0.18)';
    const rimGrad = c.createRadialGradient(0, -size * 0.45, 8, 0, -size * 0.45, size * 0.52);
    rimGrad.addColorStop(0, f.anim === 'win' ? 'rgba(250, 204, 21, 0.38)' : rimCol);
    rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.fillStyle = rimGrad;
    c.beginPath();
    c.arc(0, -size * 0.45, size * 0.52, 0, Math.PI * 2);
    c.fill();

    // Pivot at feet
    c.save();
    if (f.anim === 'ko' || f.koFall > 0) {
      c.translate(f.dir * 8 * f.koFall, -22 * f.koFall);
      c.rotate(-f.dir * f.koFall * (Math.PI / 2));
    } else {
      c.rotate(tilt);
    }
    c.scale(sx, sy);

    const drawSource = sprite.canvas || sprite.rawImg;
    if (sprite.ready && drawSource) {
      c.drawImage(drawSource, -size / 2, -size + 10, size, size);
    }

    // Crisp hit flash tint only during peak impact
    if (f.anim === 'hit' && swing > 0.35) {
      c.fillStyle = 'rgba(255, 255, 255, 0.22)';
      c.beginPath();
      c.arc(0, -size * 0.52, size * 0.28, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // Speed-line / smear arc aligned to extended fist or kicking foot
    if ((f.anim === 'jab' || f.anim === 'hook' || f.anim === 'uppercut' || f.anim === 'kick') && swing > 0.28) {
      c.save();
      c.scale(f.dir, 1);
      c.strokeStyle = f.color;
      c.lineWidth = poseKey === 'idle' ? 5 : 3.5;
      c.lineCap = 'round';
      c.globalAlpha = 0.78 * swing;
      c.shadowColor = f.color;
      c.shadowBlur = 12;
      c.beginPath();
      if (f.anim === 'kick') {
        c.arc(size * 0.24, -size * 0.42, size * 0.28, -0.55, 0.65);
      } else {
        c.moveTo(size * 0.08, -size * 0.54);
        c.lineTo(size * 0.42, -size * 0.54 + (f.anim === 'uppercut' ? -18 : 0));
      }
      c.stroke();
      c.restore();
    }

    // Defensive shield arc when blocking
    if (f.anim === 'block' && swing > 0.2) {
      c.save();
      c.scale(f.dir, 1);
      c.strokeStyle = '#38BDF8';
      c.lineWidth = 4;
      c.globalAlpha = 0.85 * swing;
      c.shadowColor = '#38BDF8';
      c.shadowBlur = 14;
      c.beginPath();
      c.arc(size * 0.14, -size * 0.52, size * 0.34, -0.9, 0.9);
      c.stroke();
      c.restore();
    }

    // Orbiting golden dizzy stars when knocked out
    if (f.anim === 'ko' && f.koFall > 0.72) {
      for (let s = 0; s < 3; s++) {
        const a = now * 0.006 + (s * Math.PI * 2) / 3;
        const sxPos = -f.dir * (size * 0.48) + Math.cos(a) * 18;
        const syPos = -56 + Math.sin(a) * 7;
        c.fillStyle = '#FACC15';
        c.beginPath();
        c.arc(sxPos, syPos, 4, 0, Math.PI * 2);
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

    // Top cage rail + New Year garland string lights
    c.strokeStyle = '#334155';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(12, h * 0.28);
    c.lineTo(w - 12, h * 0.28);
    c.stroke();

    // Festive garland wire across top of octagon
    const bulbColors = ['#FDE047', '#4ADE80', '#FF5E6C', '#7DD3FC'];
    c.strokeStyle = 'rgba(203, 213, 225, 0.32)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, 14);
    c.quadraticCurveTo(w / 2, 42, w, 14);
    c.stroke();
    for (let i = 1; i < 15; i++) {
      const u = i / 15;
      const bx = u * w;
      const by = (1 - u) * (1 - u) * 14 + 2 * (1 - u) * u * 42 + u * u * 14;
      const pulse = 0.6 + 0.4 * Math.sin(now * 0.004 + i * 1.1);
      const col = bulbColors[i % bulbColors.length];
      c.save();
      c.globalAlpha = pulse;
      c.fillStyle = col;
      c.shadowColor = col;
      c.shadowBlur = 10;
      c.beginPath();
      c.arc(bx, by + 3, 3.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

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
    const spd = fastX2 ? 0.56 : 1;
    // Step smoothly into pocket before throwing the strike
    atk.targetX = atk.side === 'left' ? 0.435 : 0.565;
    def.targetX = def.side === 'left' ? 0.44 : 0.56;
    commentText = text;
    syncHudDom();
    playSound('whoosh');

    // Brief telegraph/step-in delay so the movement feels weighty & readable
    later(() => {
      atk.anim = moveType;
      atk.animProgress = 0;
      atk.animDur = (moveType === 'kick' ? 0.72 : moveType === 'uppercut' ? 0.68 : 0.6) * spd;
    }, Math.round(130 * spd));

    later(() => {
      if (blocked) {
        def.anim = 'block';
        def.animProgress = 0;
        def.animDur = 0.54 * spd;
        def.targetX = def.side === 'left' ? 0.37 : 0.63;
        playSound('block');
        callouts.push({ x: def.x, y: 0.42, txt: 'БЛОК!', col: '#60A5FA', life: 1.1, big: false });
      } else {
        def.hp = Math.max(0, def.hp - dmg);
        def.anim = isKo ? 'ko' : 'hit';
        def.animProgress = 0;
        def.animDur = (isKo ? 1.1 : 0.64) * spd;
        def.targetX = def.side === 'left'
          ? (isKo ? 0.34 : 0.37)
          : (isKo ? 0.66 : 0.63);
        shakeMag = isKo ? 17 : dmg >= 20 ? 9 : 5;
        hitstopTimer = isKo ? 0.13 : dmg >= 20 ? 0.06 : 0.035;

        if (isKo) {
          playSound('ko');
          later(() => playSound('crowd'), Math.round(220 * spd));
        } else if (moveType === 'kick') {
          playSound('kick');
        } else {
          playSound('punch');
        }
        haptic(isKo ? 'heavy' : 'light');

        shockwaves.push({
          x: def.x,
          y: 0.48,
          r: 6,
          life: 1,
          col: isKo ? '#FACC15' : atk.color
        });
        for (let i = 0; i < (isKo ? 24 : 11); i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 0.14 + Math.random() * 0.42;
          sparks.push({
            x: def.x,
            y: 0.46,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 0.14,
            r: isKo ? 3.8 : 2.5,
            life: 1,
            col: i % 2 ? '#FACC15' : atk.color
          });
        }
        const moveNames = { jab: 'ДЖЕБ', hook: 'ХУК', uppercut: 'АППЕРКОТ', kick: 'ХАЙ-КИК' };
        callouts.push({
          x: def.x,
          y: 0.36,
          txt: isKo ? `K.O.! -${dmg}` : `${moveNames[moveType] || 'УДАР'} -${dmg}`,
          col: isKo ? '#FACC15' : '#FFFFFF',
          life: 1.35,
          big: isKo || dmg >= 20
        });
      }
      syncHudDom();
    }, Math.round(280 * spd));

    // Reset back out to fighting distance after exchange (unless KO)
    if (!isKo) {
      later(() => {
        if (atk.anim !== 'ko' && atk.anim !== 'win') atk.targetX = atk.homeX;
        if (def.anim !== 'ko' && def.anim !== 'win') def.targetX = def.homeX;
      }, Math.round(760 * spd));
    }
  };

  const renderStatic = () => {
    const leftPool = participants.filter((p) => p.corner === 'left').reduce((a, p) => a + p.bet, 0);
    const rightPool = participants.filter((p) => p.corner === 'right').reduce((a, p) => a + p.bet, 0);
    const totalPool = Math.max(1, leftPool + rightPool);
    const leftPct = Math.round((leftPool / totalPool) * 100);
    const ufcCfg = getAdminConfig().ufc || {};
    const targetMult = koBonus ? (Number(ufcCfg.koMult) || 2.5) : (Number(ufcCfg.winMult) || 2.0);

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

      const adm = getAdminConfig();
      const ufcCfg = adm.ufc || {};
      const winPct = Math.max(5, Math.min(98, (Number(ufcCfg.playerWinPct) ?? 50) + (Number(adm.globalRtpBias) || 0) * 0.6));
      const koPct = Math.max(0, Math.min(100, Number(ufcCfg.koChancePct) ?? 72));
      const playerWins = Math.random() * 100 < winPct;
      const winner = playerWins ? selectedCorner : selectedCorner === 'left' ? 'right' : 'left';
      const byKo = Math.random() * 100 < koPct;
      const spd = fastX2 ? 0.56 : 1;

      const winF = winner === 'left' ? fLeft : fRight;
      const loseF = winner === 'left' ? fRight : fLeft;

      // Fighters smoothly circle in closer after the opening bell
      later(() => {
        fLeft.targetX = 0.38;
        fRight.targetX = 0.62;
      }, Math.round(350 * spd));

      later(() => triggerMove(fLeft, fRight, 'jab', 12, false, false, 'Амир открывает раунд точным джебом!'), Math.round(1100 * spd));
      later(() => triggerMove(fRight, fLeft, 'kick', 16, false, false, 'Маркус отвечает жёстким хай-киком!'), Math.round(2550 * spd));
      later(() => triggerMove(loseF, winF, 'hook', 0, true, false, `${winF.name} уверенно закрывается в блоке!`), Math.round(4050 * spd));
      later(() => triggerMove(winF, loseF, 'hook', 21, false, false, `${winF.name} пробивает плотный хук в голову!`), Math.round(5450 * spd));
      later(() => triggerMove(loseF, winF, 'jab', 11, false, false, `${loseF.name} пытается вернуться с контратакой!`), Math.round(6850 * spd));
      later(() => {
        if (byKo) {
          triggerMove(winF, loseF, 'uppercut', 62, false, true, `НОКАУТ! ${winF.name} укладывает соперника сокрушительным ударом!`);
        } else {
          triggerMove(winF, loseF, 'kick', 22, false, false, `${winF.name} забирает концовку раунда хай-киком!`);
        }
      }, Math.round(8250 * spd));

      later(() => {
        fighting = false;
        winF.anim = 'win';
        winF.targetX = winF.side === 'left' ? 0.42 : 0.58;
        if (!byKo) {
          loseF.targetX = loseF.side === 'left' ? 0.28 : 0.72;
          playSound('bell');
          later(() => playSound('crowd'), 180);
        }
        for (let i = 0; i < 42; i++) {
          confetti.push({
            x: Math.random(),
            y: -0.1 - Math.random() * 0.4,
            vy: 0.16 + Math.random() * 0.18,
            col: ['#FACC15', '#6366F1', '#22C55E', '#FF4757'][i % 4]
          });
        }

        history.unshift(winner);
        const wonCorner = winner === selectedCorner;
        const wonBet = wonCorner && (!koBonus || byKo);
        if (wonBet) {
          const ufcCfg2 = getAdminConfig().ufc || {};
          const mult = koBonus ? (Number(ufcCfg2.koMult) || 2.5) : (Number(ufcCfg2.winMult) || 2.0);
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
      }, Math.round(9950 * spd));
    };
  };

  renderStatic();

  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      drawOctagon(now, 0);
      rafId = requestAnimationFrame(loop);
      return;
    }

    [fLeft, fRight].forEach((f) => {
      if (f.anim === 'ko') {
        f.koFall = Math.min(1, f.koFall + dt * 2.1);
      } else if (f.anim !== 'idle' && f.anim !== 'win') {
        f.animProgress += dt / Math.max(0.2, f.animDur);
        if (f.animProgress >= 1) {
          f.anim = 'idle';
          f.animProgress = 0;
        }
      }
      // Smooth damped footwork glide toward targetX (no teleport snapping)
      const dest = f.targetX ?? f.homeX;
      f.x += (dest - f.x) * Math.min(1, dt * 5.2);
    });

    drawOctagon(now, dt);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return stopAll;
}
