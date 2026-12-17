import { GIFTS, GAMES, CASES, LIVE_DROPS_INIT, TASKS, LEADERBOARD, getGiftById } from './catalog.js';
import { UI_ICONS, giftSvg } from './icons.js';
import { playSound } from './sound.js';
import {
  getState,
  addStars,
  spendStars,
  addGift,
  removeGift,
  addWithdrawal,
  toggleTonConnect,
  resetDemoState,
  saveState,
  showToast,
  haptic
} from './state.js';

function closeModal() {
  const modalRoot = document.getElementById('modal-root');
  if (modalRoot) modalRoot.innerHTML = '';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ===========================
   LIVE CHAT DRAWER
   =========================== */
const CHAT_BOT_MESSAGES = [
  { name: 'CryptoWhale', badge: 'VIP', text: 'Выбил Swiss Watch из MILLIONAIRE!' },
  { name: 'PepeKing', badge: 'LVL 15', text: 'В Ракетке сейчас x4.80 словил на автовыводе' },
  { name: 'Adesanya_99', badge: '', text: 'В Шторме 500x бомба залетела!!' },
  { name: 'DarkStar', badge: 'TOP 3', text: 'Апгрейд Lol Pop → Snoop Cigar с 14% зашёл' },
  { name: 'TonHunter', badge: 'TON', text: 'Бесплатный кейс обновился, забирайте' },
  { name: 'yciara', badge: '', text: '@viktor го в Кейс-батл 1 на 1' },
  { name: 'LuckyFrog', badge: 'LVL 6', text: 'В Рейсе долетел до 800м на биплане!' },
  { name: 'Semyon_Pro', badge: '', text: 'Мины на 3 бомбах лучший стабильный фарм' }
];

let chatMessages = [
  { name: 'CryptoWhale', badge: 'VIP', text: 'Забрал x4.20 в Ракетке!', time: '13:18', isMe: false },
  { name: 'DarkStar', badge: 'TOP 3', text: 'Кто в Кейс-батл? Создал на Cyber Pepe', time: '13:19', isMe: false },
  { name: 'PepeKing', badge: 'LVL 15', text: 'В Шторме насыпало 450 ★ за каскад', time: '13:20', isMe: false }
];

let chatOnline = 573;
let chatTimer = null;

export function initLiveChat() {
  const miniBar = document.getElementById('chat-mini-bar');
  const drawer = document.getElementById('chat-drawer');
  const closeBtn = document.getElementById('chat-close-btn');
  const listEl = document.getElementById('chat-messages-list');
  const previewEl = document.getElementById('chat-preview-text');
  const onlineEl = document.getElementById('chat-online-count');
  const drawerOnlineEl = document.getElementById('chat-drawer-online');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const chevron = document.getElementById('chat-chevron');
  const quickChips = document.getElementById('chat-quick-chips');

  if (!miniBar || !drawer || !listEl) return;

  const formatTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const renderMessages = () => {
    const latest = chatMessages[chatMessages.length - 1];
    if (previewEl && latest) {
      previewEl.textContent = `${latest.name}: ${latest.text}`;
    }
    if (onlineEl) onlineEl.textContent = String(chatOnline);
    if (drawerOnlineEl) drawerOnlineEl.textContent = `(${chatOnline} онлайн)`;

    listEl.innerHTML = chatMessages
      .slice(-28)
      .map(
        (m) => `
      <div class="chat-msg ${m.isMe ? 'me' : ''}">
        <div class="chat-msg-head">
          <span class="chat-msg-author">${escapeHtml(m.name)}</span>
          ${m.badge ? `<span class="chat-msg-badge">${escapeHtml(m.badge)}</span>` : ''}
          <span class="chat-msg-time">${m.time}</span>
        </div>
        <div class="chat-msg-body">${escapeHtml(m.text)}</div>
      </div>
    `
      )
      .join('');
    listEl.scrollTop = listEl.scrollHeight;
  };

  const setOpen = (open) => {
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (chevron) chevron.textContent = open ? '▼' : '▲';
    if (open) listEl.scrollTop = listEl.scrollHeight;
  };

  miniBar.onclick = () => {
    playSound('click');
    haptic('light');
    setOpen(!drawer.classList.contains('open'));
  };

  if (closeBtn) {
    closeBtn.onclick = (e) => {
      e.stopPropagation();
      playSound('click');
      setOpen(false);
    };
  }

  const pushUserMsg = (txt) => {
    const clean = txt.trim();
    if (!clean) return;
    const s = getState();
    chatMessages.push({
      name: s.user.name,
      badge: `LVL ${s.level}`,
      text: clean,
      time: formatTime(),
      isMe: true
    });
    if (chatMessages.length > 40) chatMessages.shift();
    playSound('click');
    renderMessages();
  };

  if (form && input) {
    form.onsubmit = (e) => {
      e.preventDefault();
      pushUserMsg(input.value);
      input.value = '';
    };
  }

  if (quickChips) {
    quickChips.querySelectorAll('.chat-qchip').forEach((btn) => {
      btn.onclick = () => pushUserMsg(btn.dataset.msg || btn.textContent);
    });
  }

  renderMessages();

  if (chatTimer) clearInterval(chatTimer);
  chatTimer = setInterval(() => {
    const sample = CHAT_BOT_MESSAGES[Math.floor(Math.random() * CHAT_BOT_MESSAGES.length)];
    chatOnline = Math.max(480, Math.min(720, chatOnline + Math.floor(Math.random() * 7) - 3));
    chatMessages.push({
      ...sample,
      time: formatTime(),
      isMe: false
    });
    if (chatMessages.length > 40) chatMessages.shift();
    renderMessages();
  }, 7500);
}

/* ===========================
   SHARED LIVE DROP STRIP
   =========================== */
let liveDrops = [...LIVE_DROPS_INIT];
let totalOpenedCounter = 98064;
let stripTicker = null;

function renderLiveCapsulesHtml() {
  return liveDrops
    .slice(0, 10)
    .map(
      (d, idx) => `
    <div class="rubup-live-cap rarity-bar-${d.rarity} ${idx === 0 ? 'drop-pop-in' : ''}">
      <img class="cap-nft-img" src="${getGiftById(d.giftId).image}" alt="${escapeHtml(d.label)}" loading="lazy" />
      <div class="cap-meta">
        <div class="cap-user-row">
          <span class="cap-dot" style="background:${d.color || '#6366F1'}"></span>
          <span class="cap-uname">${escapeHtml(d.user || 'Игрок')}</span>
        </div>
        <div class="cap-price">${Number(d.stars || getGiftById(d.giftId).stars).toLocaleString('ru-RU')} ★</div>
      </div>
    </div>
  `
    )
    .join('');
}

function startStripTicker(stripEl, markerEl, onTickExtra = null) {
  if (stripTicker) {
    clearInterval(stripTicker);
    stripTicker = null;
  }
  let sec = 0;
  stripTicker = setInterval(() => {
    if (!markerEl || !document.body.contains(markerEl)) {
      clearInterval(stripTicker);
      stripTicker = null;
      return;
    }
    sec += 1;
    if (onTickExtra) onTickExtra(sec);
    if (sec % 6 === 0 && stripEl) {
      const randGift = GIFTS[Math.floor(Math.random() * GIFTS.length)];
      const names = ['Uwant...', 'Legend', 'Egor', 'trust', 'Alonex', 'Артём', 'DarkStar'];
      const cols = ['#6366F1', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];
      totalOpenedCounter += 1;
      liveDrops.unshift({
        user: names[Math.floor(Math.random() * names.length)],
        giftId: randGift.id,
        label: randGift.name,
        stars: randGift.stars,
        rarity: randGift.rarity,
        color: cols[Math.floor(Math.random() * cols.length)]
      });
      if (liveDrops.length > 14) liveDrops.length = 14;
      stripEl.innerHTML = renderLiveCapsulesHtml();
    }
  }, 1000);
}

/* ===========================
   HUB (RUBUP PROMO + LIVE + GAMES)
   =========================== */
export function renderHub(root, onOpenGame, onNavigateTab) {
  const pepeImg = getGiftById('plush_pepe').image;
  const peachImg = getGiftById('precious_peach').image;
  const capImg = getGiftById('durovs_cap').image;

  root.innerHTML = `
    <div id="hub-view-marker">
      <section class="promo-grid">
        <div class="promo-hero">
          <div class="promo-hero-content">
            <div class="promo-hero-title">ЗИМНИЙ<br/>ТУРНИР</div>
            <div class="promo-hero-sub">3 000 NFT на 3 млн ★</div>
            <div class="promo-hero-date">Призовой фонд активен</div>
            <button type="button" class="promo-cta-btn" id="hero-tourney-btn">К турниру ›</button>
          </div>
          <img class="promo-hero-art" src="${pepeImg}" alt="Турнир NFT" />
        </div>

        <div class="promo-side-stack">
          <button type="button" class="promo-mini-card blue" id="promo-deposit-card">
            <div>
              <div class="promo-mini-title">Подарки</div>
              <div class="promo-mini-sub">за пополнение</div>
              <span class="promo-mini-pill">Пополнить ›</span>
            </div>
            <img class="promo-mini-img" src="${capImg}" alt="Пополнить" />
          </button>

          <button type="button" class="promo-mini-card pink" id="promo-advent-card">
            <div>
              <div class="promo-mini-title">Ежедневный</div>
              <div class="promo-mini-sub">адвент-бонус</div>
              <span class="promo-mini-pill">Открыть ›</span>
            </div>
            <img class="promo-mini-img" src="${peachImg}" alt="Адвент" />
          </button>
        </div>
      </section>

      <div class="rubup-live-row">
        <span class="rubup-live-badge"><span class="live-dot"></span> LIVE</span>
        <div class="rubup-live-strip" id="hub-live-strip">${renderLiveCapsulesHtml()}</div>
      </div>

      <div class="section-header" style="margin-top:6px">
        <div class="section-title">Игры</div>
        <span class="muted">${GAMES.length} режимов</span>
      </div>

      <div class="rubup-games-grid">
        ${GAMES.map(
          (g) => `
          <button type="button" class="rubup-game-card ${g.featured ? 'featured' : ''}" data-game="${g.id}">
            <img class="game-card-img" src="${g.image}" alt="${g.title}" loading="lazy" />
            <div class="game-card-overlay"></div>

            <div class="game-card-top">
              <span class="live-pill">
                <span class="live-dot"></span>
                <span>${g.players.toLocaleString('ru-RU')} играют</span>
              </span>
              ${g.featured ? '<span class="featured-badge">TOP</span>' : g.pvp ? '<span class="pvp-badge">PvP</span>' : ''}
            </div>

            <div class="game-card-title">${g.title}</div>
          </button>
        `
        ).join('')}
      </div>

      <footer class="rubup-footer">
        <div class="rubup-footer-links">
          <span>Соглашение</span>
          <span>Конфиденциальность</span>
          <span>Документы</span>
          <span>Честная игра</span>
        </div>
        <span class="muted">GIFT MONEY • Telegram Mini App</span>
      </footer>
    </div>
  `;

  root.querySelectorAll('.rubup-game-card').forEach((card) => {
    card.onclick = () => {
      playSound('click');
      haptic('light');
      onOpenGame(card.dataset.game);
    };
  });

  root.querySelector('#hero-tourney-btn').onclick = () => {
    playSound('click');
    onNavigateTab('leaders');
  };
  root.querySelector('#promo-deposit-card').onclick = () => {
    playSound('click');
    openDepositModal();
  };
  root.querySelector('#promo-advent-card').onclick = () => {
    playSound('click');
    onNavigateTab('earn');
  };

  startStripTicker(root.querySelector('#hub-live-strip'), root.querySelector('#hub-view-marker'));
}

/* ===========================
   CASES + SEARCH + FILTER + ROULETTE
   =========================== */
let casesCat = 'all';
let casesSearch = '';
let casesSortAsc = true;

function formatCountdown(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function renderCases(root, onOpenGame = null) {
  const s = getState();
  const freeLeftMs = Math.max(0, (s.lastFreeCaseAt || 0) + 3600000 - Date.now());
  const freeReady = freeLeftMs === 0;

  let filtered = CASES.filter((c) => {
    if (casesCat !== 'all' && c.category !== casesCat && !(c.tags || []).includes(casesCat)) {
      return false;
    }
    if (casesSearch.trim()) {
      const q = casesSearch.trim().toLowerCase();
      return c.name.toLowerCase().includes(q);
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => (casesSortAsc ? a.price - b.price : b.price - a.price));

  root.innerHTML = `
    <div id="cases-view-marker">
      <div class="rubup-live-row">
        <span class="rubup-live-badge"><span class="live-dot"></span> LIVE</span>
        <div class="rubup-live-strip" id="cases-live-strip">${renderLiveCapsulesHtml()}</div>
      </div>

      <div class="cases-rubup-toolbar">
        <div class="cases-search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" id="cases-search-in" placeholder="Кейс или подарок..." value="${escapeHtml(casesSearch)}" />
        </div>
        <button type="button" class="cases-tool-btn" id="cases-sort-btn">${casesSortAsc ? '↑ Дешевле' : '↓ Дороже'}</button>
        <button type="button" class="cases-tool-btn pvp" id="cases-battle-btn">⚔ Кейс-батл</button>
      </div>

      <div class="cases-tag-row">
        ${[
          { id: 'all', label: 'Все' },
          { id: 'free', label: 'Бесплатно' },
          { id: 'paid', label: 'Платные' },
          { id: 'newyear', label: 'Новый год' },
          { id: 'tg', label: 'Telegram и крипта' },
          { id: 'collections', label: 'Коллекции' }
        ]
          .map(
            (t) => `<button type="button" class="cases-tag-pill ${casesCat === t.id ? 'active' : ''}" data-cat="${t.id}">${t.label}</button>`
          )
          .join('')}
      </div>

      <div class="cases-grid-rubup">
        ${filtered
          .map((c) => {
            const isFree = c.price === 0;
            const badgeText = isFree ? (freeReady ? 'Бесплатно' : formatCountdown(freeLeftMs)) : `${c.price} ★`;
            return `
              <div class="case-card-v2 rubup-case">
                <button type="button" class="case-info-btn" data-info="${c.id}" aria-label="Содержимое кейса">i</button>
                <div class="case-art-wrap">
                  <img class="case-art-img" src="${c.image}" alt="${c.name}" loading="lazy" />
                </div>
                <div class="case-title-v2">${c.name}</div>
                <button type="button" class="case-open-pill open-case-btn ${isFree ? 'free' : ''}" data-cid="${c.id}">
                  <span class="${isFree && !freeReady ? 'free-cd-pill' : ''}">${badgeText}</span>
                </button>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;

  const searchIn = root.querySelector('#cases-search-in');
  if (searchIn) {
    searchIn.oninput = () => {
      casesSearch = searchIn.value;
      renderCases(root, onOpenGame);
      const nextIn = root.querySelector('#cases-search-in');
      if (nextIn) {
        nextIn.focus();
        nextIn.setSelectionRange(casesSearch.length, casesSearch.length);
      }
    };
  }

  root.querySelector('#cases-sort-btn').onclick = () => {
    casesSortAsc = !casesSortAsc;
    playSound('click');
    renderCases(root, onOpenGame);
  };

  root.querySelector('#cases-battle-btn').onclick = () => {
    playSound('click');
    if (onOpenGame) onOpenGame('cases_pvp');
  };

  root.querySelectorAll('.cases-tag-pill').forEach((btn) => {
    btn.onclick = () => {
      casesCat = btn.dataset.cat;
      playSound('click');
      renderCases(root, onOpenGame);
    };
  });

  root.querySelectorAll('.case-info-btn').forEach((infoBtn) => {
    infoBtn.onclick = (e) => {
      e.stopPropagation();
      playSound('click');
      openCaseInfoModal(infoBtn.dataset.info);
    };
  });

  root.querySelectorAll('.open-case-btn').forEach((btn) => {
    btn.onclick = () => {
      playSound('click');
      openCaseModal(btn.dataset.cid, () => renderCases(root, onOpenGame));
    };
  });

  startStripTicker(root.querySelector('#cases-live-strip'), root.querySelector('#cases-view-marker'), () => {
    const curS = getState();
    const rem = Math.max(0, (curS.lastFreeCaseAt || 0) + 3600000 - Date.now());
    root.querySelectorAll('.free-cd-pill').forEach((el) => {
      el.textContent = rem > 0 ? formatCountdown(rem) : 'Бесплатно';
    });
  });
}

function openCaseInfoModal(caseId) {
  const box = CASES.find((c) => c.id === caseId);
  if (!box) return;
  const dropGifts = box.drops.map(getGiftById).sort((a, b) => b.stars - a.stars);
  const modalRoot = document.getElementById('modal-root');

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="case-info-backdrop">
      <div class="modal-sheet">
        <div class="row-between" style="margin-bottom:12px">
          <strong style="font-size:16px">Содержимое «${box.name}»</strong>
          <button type="button" class="back-pill-btn" id="case-info-close">✕</button>
        </div>
        <div class="tg-nft-grid">
          ${dropGifts
            .map(
              (g) => `
            <div class="tg-nft-card rarity-bar-${g.rarity}" style="background:${g.bg}">
              <span class="tg-nft-price">${g.stars.toLocaleString('ru-RU')} ★</span>
              <img class="tg-nft-img" src="${g.image}" alt="${g.name}" loading="lazy" />
              <div class="tg-nft-name">${g.name}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  modalRoot.querySelector('#case-info-close').onclick = closeModal;
  modalRoot.querySelector('#case-info-backdrop').onclick = (e) => {
    if (e.target.id === 'case-info-backdrop') closeModal();
  };
}

export function pickWeightedGift(dropGifts) {
  const weights = dropGifts.map((g) => 1 / Math.pow(g.stars, 0.72));
  const totalW = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * totalW;
  for (let i = 0; i < dropGifts.length; i++) {
    r -= weights[i];
    if (r <= 0) return dropGifts[i];
  }
  return dropGifts[0];
}

function openCaseModal(caseId, onDone) {
  const box = CASES.find((c) => c.id === caseId);
  if (!box) return;
  const s = getState();

  if (box.price === 0) {
    const left = (s.lastFreeCaseAt || 0) + 3600000 - Date.now();
    if (left > 0) {
      showToast(`Бесплатный кейс будет доступен через ${formatCountdown(left)}`, 'error');
      return;
    }
  }

  const dropGifts = box.drops.map(getGiftById);
  const modalRoot = document.getElementById('modal-root');
  let qty = 1;
  let fastMode = false;
  let spinning = false;
  let tickInterval = null;
  let spinEndTimer = null;
  const slotTimers = [];

  const stopTicks = () => {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
    if (spinEndTimer) {
      clearTimeout(spinEndTimer);
      spinEndTimer = null;
    }
    while (slotTimers.length) clearTimeout(slotTimers.pop());
  };

  const cleanupAndClose = () => {
    spinning = false;
    stopTicks();
    closeModal();
  };

  const renderModal = () => {
    const totalCost = box.price * qty;
    const isFree = box.price === 0;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="case-backdrop">
        <div class="modal-sheet">
          <div class="row-between" style="margin-bottom:10px">
            <strong class="inline-flex-ic" style="font-size:17px">${UI_ICONS.gift} Кейс «${box.name}»</strong>
            <button type="button" class="back-pill-btn" id="case-close">✕</button>
          </div>

          ${
            !isFree
              ? `<div class="case-controls-bar">
                  <div class="case-qty-pills">
                    ${[1, 2, 3, 5]
                      .map(
                        (n) => `<button type="button" class="case-qty-btn ${qty === n ? 'active' : ''}" data-q="${n}">x${n}</button>`
                      )
                      .join('')}
                  </div>
                  <button type="button" class="case-fast-toggle ${fastMode ? 'active' : ''}" id="case-fast-btn">
                    ${UI_ICONS.bolt} Быстро
                  </button>
                </div>`
              : ''
          }

          <div id="case-stage-area">
            ${
              qty === 1
                ? `<div class="roulette-window">
                    <div class="roulette-marker"></div>
                    <div class="roulette-track" id="roulette-track">
                      ${Array.from({ length: 36 })
                        .map((_, i) => {
                          const g = dropGifts[i % dropGifts.length];
                          return `
                            <div class="roulette-item rarity-glow-${g.rarity}">
                              ${giftSvg(g.id, 66)}
                              <span style="font-size:11px;color:var(--gold);font-weight:700">${g.stars}★</span>
                            </div>
                          `;
                        })
                        .join('')}
                    </div>
                  </div>`
                : `<div class="case-multi-grid" id="case-multi-grid">
                    ${Array.from({ length: qty })
                      .map(
                        (_, i) => `
                      <div class="case-multi-slot" data-slot="${i}">
                        <img src="${box.image}" alt="${box.name}" style="width:58px;height:58px;border-radius:12px;object-fit:cover" />
                        <span class="muted">Слот #${i + 1}</span>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
            }
          </div>

          <div class="muted" style="margin-bottom:8px">Возможный дроп:</div>
          <div class="ufc-history-strip" style="margin-bottom:12px">
            ${dropGifts.map((g) => `<span class="history-chip inline-flex-ic">${giftSvg(g.id, 18)} ${g.name} (${g.stars}★)</span>`).join('')}
          </div>

          <div id="case-actions">
            <button type="button" class="btn-primary" id="case-spin-btn">
              ${isFree ? 'Открыть бесплатно' : `Открыть x${qty} за ${totalCost.toLocaleString('ru-RU')} ★`}
            </button>
          </div>
        </div>
      </div>
    `;

    modalRoot.querySelector('#case-close').onclick = cleanupAndClose;
    modalRoot.querySelector('#case-backdrop').onclick = (e) => {
      if (e.target.id === 'case-backdrop' && !spinning) cleanupAndClose();
    };

    modalRoot.querySelectorAll('.case-qty-btn').forEach((btn) => {
      btn.onclick = () => {
        if (spinning) return;
        qty = Number(btn.dataset.q);
        playSound('click');
        renderModal();
      };
    });

    const fastBtn = modalRoot.querySelector('#case-fast-btn');
    if (fastBtn) {
      fastBtn.onclick = () => {
        if (spinning) return;
        fastMode = !fastMode;
        playSound('click');
        renderModal();
      };
    }

    modalRoot.querySelector('#case-spin-btn').onclick = () => {
      if (spinning) return;
      if (isFree) {
        s.lastFreeCaseAt = Date.now();
        saveState();
      } else {
        if (!spendStars(totalCost, `Кейс «${box.name}» x${qty}`)) return;
      }

      spinning = true;
      const results = Array.from({ length: qty }, () => pickWeightedGift(dropGifts));
      const spinMs = fastMode ? 850 : 3400;

      modalRoot.querySelector('#case-actions').innerHTML = `<button type="button" class="btn-secondary" disabled>Открываем...</button>`;

      if (qty === 1) {
        const winGift = results[0];
        const targetIdx = 28;
        const track = modalRoot.querySelector('#roulette-track');
        const items = track.querySelectorAll('.roulette-item');
        items[targetIdx].className = `roulette-item rarity-glow-${winGift.rarity}`;
        items[targetIdx].innerHTML = `
          ${giftSvg(winGift.id, 66)}
          <span style="font-size:11px;color:var(--gold);font-weight:700">${winGift.stars}★</span>
        `;
        const winWindowWidth = modalRoot.querySelector('.roulette-window').clientWidth;
        const itemStep = 112;
        const offset = targetIdx * itemStep + 52 - winWindowWidth / 2 + (Math.random() * 24 - 12);

        track.style.transition = `transform ${(spinMs / 1000).toFixed(2)}s cubic-bezier(0.1, 0.85, 0.16, 1)`;
        requestAnimationFrame(() => {
          track.style.transform = `translateX(-${offset}px)`;
        });

        tickInterval = setInterval(() => playSound('tick'), fastMode ? 95 : 145);
      } else {
        const slots = modalRoot.querySelectorAll('.case-multi-slot');
        slots.forEach((slot, idx) => {
          slot.classList.add('spinning');
          slotTimers.push(
            setTimeout(() => {
              if (!document.body.contains(slot)) return;
              const g = results[idx];
              slot.classList.remove('spinning');
              slot.classList.add(`rarity-glow-${g.rarity}`, 'revealed');
              slot.innerHTML = `
                ${giftSvg(g.id, 52)}
                <strong style="font-size:11px">${g.name}</strong>
                <span class="text-gold" style="font-size:11px;font-weight:800">${g.stars} ★</span>
              `;
              playSound('gem');
            }, Math.round((spinMs / qty) * (idx + 0.6)))
          );
        });
      }

      spinEndTimer = setTimeout(() => {
        stopTicks();
        spinning = false;
        const actionsEl = modalRoot.querySelector('#case-actions');
        if (!actionsEl || !document.body.contains(actionsEl)) return;
        totalOpenedCounter += qty;
        results.forEach((g) => {
          liveDrops.unshift({
            user: s.user.name,
            giftId: g.id,
            label: g.name,
            stars: g.stars,
            rarity: g.rarity,
            color: '#6366F1'
          });
        });
        if (liveDrops.length > 14) liveDrops.length = 14;

        const totalVal = results.reduce((acc, g) => acc + g.stars, 0);
        haptic('success');
        playSound(totalVal >= 1000 ? 'bigwin' : 'win');

        const summaryHtml =
          qty === 1
            ? `<div style="text-align:center;margin-bottom:10px">
                <div style="display:flex;justify-content:center;margin-bottom:8px">${giftSvg(results[0].id, 92)}</div>
                <strong style="font-size:16px">${results[0].name}</strong>
                <div class="text-gold" style="font-size:13px;font-weight:700">Ценность: ${results[0].stars} ★</div>
              </div>`
            : `<div style="text-align:center;margin-bottom:10px">
                <strong style="font-size:15px">Выпало ${qty} подарков!</strong>
                <div class="text-gold" style="font-size:13px;font-weight:800">Общая ценность: ${totalVal.toLocaleString('ru-RU')} ★</div>
              </div>`;

        modalRoot.querySelector('#case-actions').innerHTML = `
          ${summaryHtml}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button type="button" class="btn-secondary" id="case-sell-btn">Продать за ${totalVal.toLocaleString('ru-RU')} ★</button>
            <button type="button" class="btn-primary" id="case-keep-btn">Забрать в инвентарь</button>
          </div>
        `;

        modalRoot.querySelector('#case-keep-btn').onclick = () => {
          results.forEach((g) => addGift(g.id, `Кейс «${box.name}»`));
          playSound('coin');
          showToast(qty === 1 ? `${results[0].name} добавлен в инвентарь` : `${qty} подарков добавлены в инвентарь`);
          cleanupAndClose();
          onDone();
        };

        modalRoot.querySelector('#case-sell-btn').onclick = () => {
          addStars(totalVal, `Продажа из кейса «${box.name}»`);
          playSound('coin');
          showToast(`Продано за +${totalVal.toLocaleString('ru-RU')} ★`);
          cleanupAndClose();
          onDone();
        };
      }, spinMs + 120);
    };
  };

  renderModal();
}

/* ===========================
   INVENTORY
   =========================== */
let invRarityFilter = 'all';

function openWithdrawModal(item, gift, onDone) {
  const s = getState();
  const modalRoot = document.getElementById('modal-root');

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="wd-backdrop">
      <div class="modal-sheet">
        <div class="row-between" style="margin-bottom:12px">
          <strong style="font-size:16px">Вывод подарка в Telegram</strong>
          <button type="button" class="back-pill-btn" id="wd-close">✕</button>
        </div>

        <div class="panel-card" style="text-align:center">
          <div style="display:flex;justify-content:center;margin-bottom:8px">${giftSvg(gift.id, 84)}</div>
          <strong style="font-size:16px">${gift.name}</strong>
          <div class="text-gold" style="font-size:13px;font-weight:800;margin-top:2px">Ценность: ${gift.stars} ★</div>
        </div>

        <label class="muted" style="display:block;margin-bottom:6px">Ваш Telegram @username для получения NFT:</label>
        <input type="text" id="wd-username" value="@${escapeHtml(s.user.username)}" style="width:100%;background:#0B0E1A;border:1px solid var(--border-strong);border-radius:12px;padding:12px;margin-bottom:10px;font-size:14px" />
        <div class="muted" style="margin-bottom:12px">Подарок отправляется через официальный Fragment / Telegram Gifts бот в течение 1–5 минут.</div>

        <button type="button" class="btn-primary" id="wd-confirm-btn">Подтвердить вывод в TG</button>
      </div>
    </div>
  `;

  modalRoot.querySelector('#wd-close').onclick = closeModal;
  modalRoot.querySelector('#wd-backdrop').onclick = (e) => {
    if (e.target.id === 'wd-backdrop') closeModal();
  };

  modalRoot.querySelector('#wd-confirm-btn').onclick = () => {
    const username = modalRoot.querySelector('#wd-username').value.trim();
    if (!username || username.length < 2) {
      showToast('Укажите корректный @username', 'error');
      return;
    }
    const removed = removeGift(item.uid);
    if (!removed) return;
    const req = addWithdrawal(gift, username);
    playSound('win');
    haptic('success');

    if (window.GIFT_MONEY_API) {
      fetch(`${window.GIFT_MONEY_API}/api/withdraw`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          initData: window.Telegram?.WebApp?.initData || '',
          giftId: gift.id,
          username: req.username
        })
      }).catch(() => {});
    }

    showToast(`Заявка ${req.id} на вывод ${gift.name} → @${req.username} создана!`);
    closeModal();
    onDone();
  };
}

export function renderInventory(root, onOpenCases, onOpenUpgrade) {
  const s = getState();
  const totalValue = s.inventory.reduce((acc, i) => acc + getGiftById(i.giftId).stars, 0);
  const filtered =
    invRarityFilter === 'all'
      ? s.inventory
      : s.inventory.filter((item) => getGiftById(item.giftId).rarity === invRarityFilter);

  const filters = [
    { id: 'all', label: 'Все' },
    { id: 'rare', label: 'Rare' },
    { id: 'epic', label: 'Epic' },
    { id: 'legendary', label: 'Leg' },
    { id: 'mythic', label: 'Mythic' }
  ];

  root.innerHTML = `
    <div class="section-header">
      <div class="section-title">Инвентарь</div>
      <div class="inline-flex-ic">
        <span class="text-gold" style="font-weight:800">Всего: ${totalValue.toLocaleString('ru-RU')} ★</span>
        ${
          s.inventory.length > 0
            ? `<button type="button" class="hub-banner-cta" id="inv-sell-all">Продать всё</button>`
            : ''
        }
      </div>
    </div>

    ${
      s.inventory.length > 0
        ? `<div class="inv-filter-row">
            ${filters
              .map(
                (f) => `<button type="button" class="inv-fchip ${invRarityFilter === f.id ? 'active' : ''}" data-rf="${f.id}">${f.label}</button>`
              )
              .join('')}
          </div>`
        : ''
    }

    ${
      s.inventory.length === 0
        ? `<div class="panel-card" style="text-align:center;padding:28px 16px">
            <div style="display:flex;justify-content:center;margin-bottom:10px">${UI_ICONS.gift}</div>
            <strong>Инвентарь пуст</strong>
            <p class="muted" style="margin:6px 0 14px">Откройте кейсы или выиграйте подарки в играх</p>
            <button type="button" class="btn-primary" id="inv-go-cases" style="max-width:260px">Открыть кейсы</button>
          </div>`
        : filtered.length === 0
        ? `<div class="panel-card" style="text-align:center;padding:24px 16px">
            <div class="muted">Нет подарков выбранной редкости</div>
          </div>`
        : `<div class="inventory-grid">
            ${filtered
              .map((item) => {
                const g = getGiftById(item.giftId);
                return `
                  <div class="gift-card">
                    <div class="row-between" style="width:100%">
                      <span class="rarity-tag rarity-${g.rarity}">${g.rarity}</span>
                      ${g.nft ? '<span class="nft-badge">TG NFT</span>' : ''}
                    </div>
                    <div class="gift-emoji-box rarity-glow-${g.rarity}">${giftSvg(g.id, 78)}</div>
                    <strong style="font-size:14px">${g.name}</strong>
                    <span class="text-gold" style="font-size:13px;font-weight:800">★ ${g.stars}</span>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%">
                      <button type="button" class="quick-bet-btn inv-sell" data-uid="${item.uid}">Продать</button>
                      <button type="button" class="quick-bet-btn inv-upg" data-uid="${item.uid}">Апгрейд</button>
                    </div>
                    <button type="button" class="btn-secondary inv-withdraw" data-uid="${item.uid}" style="padding:8px;font-size:12px">
                      Вывести в TG
                    </button>
                  </div>
                `;
              })
              .join('')}
          </div>`
    }
  `;

  const goCases = root.querySelector('#inv-go-cases');
  if (goCases) goCases.onclick = onOpenCases;

  root.querySelectorAll('.inv-fchip').forEach((b) => {
    b.onclick = () => {
      invRarityFilter = b.dataset.rf;
      playSound('click');
      renderInventory(root, onOpenCases, onOpenUpgrade);
    };
  });

  const sellAllBtn = root.querySelector('#inv-sell-all');
  if (sellAllBtn) {
    sellAllBtn.onclick = () => {
      if (s.inventory.length === 0) return;
      const sum = s.inventory.reduce((acc, i) => acc + getGiftById(i.giftId).stars, 0);
      const count = s.inventory.length;
      s.inventory = [];
      addStars(sum, `Массовая продажа (${count} шт.)`);
      playSound('coin');
      haptic('success');
      showToast(`Продано ${count} подарков за +${sum.toLocaleString('ru-RU')} ★`);
      renderInventory(root, onOpenCases, onOpenUpgrade);
    };
  }

  root.querySelectorAll('.inv-sell').forEach((btn) => {
    btn.onclick = () => {
      const removed = removeGift(btn.dataset.uid);
      if (!removed) return;
      const g = getGiftById(removed.giftId);
      addStars(g.stars, `Продажа ${g.name}`);
      playSound('coin');
      haptic('success');
      showToast(`Продано ${g.name} за +${g.stars} ★`);
      renderInventory(root, onOpenCases, onOpenUpgrade);
    };
  });

  root.querySelectorAll('.inv-upg').forEach((btn) => {
    btn.onclick = () => {
      playSound('click');
      onOpenUpgrade(btn.dataset.uid);
    };
  });

  root.querySelectorAll('.inv-withdraw').forEach((btn) => {
    btn.onclick = () => {
      const item = s.inventory.find((i) => i.uid === btn.dataset.uid);
      if (!item) return;
      const g = getGiftById(item.giftId);
      playSound('click');
      openWithdrawModal(item, g, () => renderInventory(root, onOpenCases, onOpenUpgrade));
    };
  });
}

/* ===========================
   EARN (7-DAY STREAK, TASKS, REF)
   =========================== */
const STREAK_REWARDS = [25, 40, 60, 85, 120, 160, 250];

export function renderEarn(root) {
  const s = getState();
  const dailyReady = Date.now() - (s.lastDailyAt || 0) >= 86400000;
  const streakIdx = Math.min(6, s.dailyStreak || 0);
  const nextReward = STREAK_REWARDS[streakIdx];
  const refLink = `https://t.me/GiftMoneyBot?start=ref_${s.user.id}`;
  const taskIconMap = {
    t_sub_news: UI_ICONS.megaphone,
    t_sub_chat: UI_ICONS.chat,
    t_play_3: UI_ICONS.gamepad,
    t_ton: UI_ICONS.ton,
    t_invite: UI_ICONS.users
  };

  root.innerHTML = `
    <div class="section-header">
      <div class="section-title">Задания и Адвент</div>
    </div>

    <div class="panel-card">
      <div class="row-between" style="margin-bottom:10px">
        <div>
          <strong class="inline-flex-ic">${UI_ICONS.gift} Новогодний адвент (Стрик ${s.dailyStreak || 0}/7)</strong>
          <div class="muted">Забирайте награды каждый день</div>
        </div>
        <button type="button" class="btn-primary" id="daily-claim-btn" style="width:auto;padding:9px 14px" ${dailyReady ? '' : 'disabled'}>
          ${dailyReady ? `Забрать +${nextReward} ★` : 'Получено'}
        </button>
      </div>
      <div class="streak-grid">
        ${STREAK_REWARDS.map((rew, idx) => {
          const claimed = idx < (s.dailyStreak || 0);
          const isCurrent = idx === streakIdx && dailyReady;
          return `
            <div class="streak-day ${claimed ? 'claimed' : ''} ${isCurrent ? 'current' : ''}">
              <span class="streak-dnum">Д${idx + 1}</span>
              <strong>+${rew}</strong>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="panel-card">
      <strong class="inline-flex-ic" style="margin-bottom:4px">${UI_ICONS.users} Реферальная программа</strong>
      <div class="muted" style="margin-bottom:10px">Получайте 10% с каждого пополнения приглашённых друзей</div>
      <div class="bet-amount-box" style="justify-content:space-between;padding:10px 12px;margin:0">
        <span style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${refLink}</span>
        <button type="button" class="hub-banner-cta" id="copy-ref-btn">Копировать</button>
      </div>
    </div>

    <div class="panel-card">
      <strong style="display:block;margin-bottom:10px">Задания</strong>
      <div class="participants-list" style="margin-top:0">
        ${TASKS.map((t) => {
          const done = s.completedTasks.includes(t.id);
          const progressNote =
            t.id === 't_play_3' && !done
              ? ` (${Math.min(3, s.gamesPlayed)}/3)`
              : t.id === 't_ton' && !done
              ? s.tonConnected
                ? ' (Готово)'
                : ' (Нужен TON)'
              : '';
          return `
            <div class="participant-row">
              <div style="display:flex;align-items:center;gap:10px">
                <span class="task-ico-box">${taskIconMap[t.id] || UI_ICONS.star}</span>
                <div>
                  <div style="font-weight:700">${t.title}</div>
                  <div class="text-gold" style="font-size:11px;font-weight:700">+${t.reward} ★${progressNote}</div>
                </div>
              </div>
              <button type="button" class="${done ? 'quick-bet-btn' : 'hub-banner-cta'} claim-task-btn" data-tid="${t.id}" ${done ? 'disabled' : ''}>
                ${done ? '✓ Готово' : 'Выполнить'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  root.querySelector('#daily-claim-btn').onclick = () => {
    if (Date.now() - (s.lastDailyAt || 0) < 86400000) return;
    const reward = STREAK_REWARDS[Math.min(6, s.dailyStreak || 0)];
    s.lastDailyAt = Date.now();
    s.dailyStreak = ((s.dailyStreak || 0) + 1) % 8 || 7;
    if (s.dailyStreak > 7) s.dailyStreak = 1;
    addStars(reward, `Адвент бонус (День ${s.dailyStreak})`);
    playSound('win');
    haptic('success');
    showToast(`Бонус +${reward} ★ начислен!`);
    renderEarn(root);
  };

  root.querySelector('#copy-ref-btn').onclick = async () => {
    try {
      await navigator.clipboard.writeText(refLink);
    } catch {
      // Fallback ignored
    }
    playSound('click');
    showToast('Реферальная ссылка скопирована!');
  };

  root.querySelectorAll('.claim-task-btn').forEach((btn) => {
    btn.onclick = () => {
      const task = TASKS.find((t) => t.id === btn.dataset.tid);
      if (!task || s.completedTasks.includes(task.id)) return;
      if (task.id === 't_ton' && !s.tonConnected) {
        showToast('Сначала подключите TON-кошелек в шапке!', 'error');
        return;
      }
      if (task.id === 't_play_3' && s.gamesPlayed < 3) {
        showToast(`Сыграно игр: ${s.gamesPlayed}/3`, 'error');
        return;
      }
      s.completedTasks.push(task.id);
      addStars(task.reward, `Задание: ${task.title}`);
      playSound('win');
      haptic('success');
      showToast(`Задание выполнено! +${task.reward} ★`);
      renderEarn(root);
    };
  });
}

/* ===========================
   LEADERBOARD (PERIODS + PODIUM)
   =========================== */
let leadersPeriod = 'all';

export function renderLeaders(root) {
  const s = getState();
  const scale = leadersPeriod === 'day' ? 0.14 : leadersPeriod === 'week' ? 0.42 : 1;
  const me = {
    name: `${s.user.name} (Вы)`,
    level: s.level,
    stars: Math.round((s.stars + s.totalWon) * (leadersPeriod === 'all' ? 1 : 0.75)),
    avatar: s.user.initials,
    isMe: true
  };
  const board = LEADERBOARD.map((u) => ({
    ...u,
    stars: Math.round(u.stars * scale)
  }));
  const merged = [...board, me].sort((a, b) => b.stars - a.stars);
  const top3 = merged.slice(0, 3);
  const rest = merged.slice(3);

  root.innerHTML = `
    <div class="section-header">
      <div class="section-title inline-flex-ic">${UI_ICONS.trophy} Бонусы и Топ</div>
      <span class="muted">Лидеры турнира</span>
    </div>

    <div class="pill-tabs" style="max-width:460px">
      <button type="button" class="pill-tab lead-ptab ${leadersPeriod === 'day' ? 'active' : ''}" data-p="day">День</button>
      <button type="button" class="pill-tab lead-ptab ${leadersPeriod === 'week' ? 'active' : ''}" data-p="week">Неделя</button>
      <button type="button" class="pill-tab lead-ptab ${leadersPeriod === 'all' ? 'active' : ''}" data-p="all">Всё время</button>
    </div>

    <div class="leaders-podium">
      ${[top3[1], top3[0], top3[2]]
        .map((u, slotIdx) => {
          if (!u) return '<div></div>';
          const place = slotIdx === 1 ? 1 : slotIdx === 0 ? 2 : 3;
          return `
            <div class="podium-col place-${place} ${u.isMe ? 'is-me' : ''}">
              <div class="podium-rank">#${place}</div>
              <div class="user-avatar podium-avatar">${u.avatar}</div>
              <div class="podium-name">${escapeHtml(u.name)}</div>
              <div class="podium-stars">★ ${u.stars.toLocaleString('ru-RU')}</div>
            </div>
          `;
        })
        .join('')}
    </div>

    <div class="panel-card">
      <div class="participants-list" style="margin-top:0">
        ${rest
          .map(
            (u, i) => `
          <div class="participant-row" style="${u.isMe ? 'border-color:var(--accent);background:rgba(99,102,241,0.12)' : ''}">
            <div style="display:flex;align-items:center;gap:10px">
              <strong style="width:24px;color:var(--text-secondary)">#${i + 4}</strong>
              <div class="user-avatar" style="width:30px;height:30px;font-size:11px">${u.avatar}</div>
              <div>
                <div style="font-weight:700">${escapeHtml(u.name)}</div>
                <div class="muted" style="font-size:11px">Уровень ${u.level}</div>
              </div>
            </div>
            <strong class="text-gold">★ ${u.stars.toLocaleString('ru-RU')}</strong>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  root.querySelectorAll('.lead-ptab').forEach((btn) => {
    btn.onclick = () => {
      leadersPeriod = btn.dataset.p;
      playSound('click');
      renderLeaders(root);
    };
  });
}

/* ===========================
   PROFILE (BETS + OPS + WITHDRAWALS)
   =========================== */
let profileHistTab = 'bets';

export function renderProfile(root) {
  const s = getState();
  root.innerHTML = `
    <div class="section-header">
      <div class="section-title">Профиль</div>
    </div>

    <div class="panel-card row-between">
      <div style="display:flex;align-items:center;gap:12px">
        <div class="user-avatar" style="width:48px;height:48px;font-size:16px">
          ${s.user.photoUrl ? `<img src="${s.user.photoUrl}" alt="" />` : s.user.initials}
        </div>
        <div>
          <strong style="font-size:16px">${escapeHtml(s.user.name)}</strong>
          <div class="muted">@${escapeHtml(s.user.username)} • ID ${s.user.id}</div>
        </div>
      </div>
      <span class="new-badge">LVL ${s.level}</span>
    </div>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">
      <div class="panel-card" style="margin:0;text-align:center;padding:10px">
        <div class="muted">Баланс</div>
        <strong class="text-gold">${s.stars.toLocaleString('ru-RU')} ★</strong>
      </div>
      <div class="panel-card" style="margin:0;text-align:center;padding:10px">
        <div class="muted">Игр</div>
        <strong>${s.gamesPlayed}</strong>
      </div>
      <div class="panel-card" style="margin:0;text-align:center;padding:10px">
        <div class="muted">Подарки</div>
        <strong class="text-lime">${s.inventory.length}</strong>
      </div>
    </div>

    <div class="panel-card">
      <strong style="display:block;margin-bottom:8px">Промокод</strong>
      <div style="display:flex;gap:8px">
        <input type="text" id="prof-promo-input" placeholder="GIFTMONEY / BLACK / START" style="flex:1;background:#0B0E1A;border:1px solid var(--border-subtle);border-radius:12px;padding:10px 12px;font-size:13px" />
        <button type="button" class="btn-primary" id="prof-promo-btn" style="width:auto;padding:10px 16px">Активировать</button>
      </div>
    </div>

    <div class="panel-card">
      <div class="row-between" style="margin-bottom:10px">
        <div class="pill-tabs" style="margin-bottom:0;flex:1">
          <button type="button" class="pill-tab prof-htab ${profileHistTab === 'bets' ? 'active' : ''}" data-ht="bets">Ставки (${s.betHistory.length})</button>
          <button type="button" class="pill-tab prof-htab ${profileHistTab === 'ops' ? 'active' : ''}" data-ht="ops">Операции</button>
          <button type="button" class="pill-tab prof-htab ${profileHistTab === 'wd' ? 'active' : ''}" data-ht="wd">Выводы (${s.withdrawals.length})</button>
        </div>
        <button type="button" class="muted" id="prof-reset-btn" style="text-decoration:underline;white-space:nowrap">Сброс</button>
      </div>

      <div class="participants-list" style="margin-top:0">
        ${
          profileHistTab === 'bets'
            ? s.betHistory.length === 0
              ? '<div class="muted" style="text-align:center;padding:12px">Ставок пока не было</div>'
              : s.betHistory
                  .slice(0, 12)
                  .map(
                    (b) => `
                  <div class="participant-row">
                    <div>
                      <strong>${escapeHtml(b.game)}</strong>
                      <div class="muted" style="font-size:11px">Ставка ${b.bet} ★ • ${b.mult ? `${b.mult}x` : 'Раунд'}</div>
                    </div>
                    <strong class="${b.win ? 'text-lime' : 'text-red'}">${b.win ? `+${b.payout} ★` : `-${b.bet} ★`}</strong>
                  </div>
                `
                  )
                  .join('')
            : profileHistTab === 'wd'
            ? s.withdrawals.length === 0
              ? '<div class="muted" style="text-align:center;padding:12px">Заявок на вывод пока нет</div>'
              : s.withdrawals
                  .map(
                    (w) => `
                  <div class="participant-row">
                    <div>
                      <strong>${escapeHtml(w.giftName)} → @${escapeHtml(w.username)}</strong>
                      <div class="muted" style="font-size:11px">#${w.id} • ${w.status}</div>
                    </div>
                    <strong class="text-gold">${w.stars} ★</strong>
                  </div>
                `
                  )
                  .join('')
            : s.history
                .slice(0, 12)
                .map(
                  (h) => `
                <div class="participant-row">
                  <span>${escapeHtml(h.text)}</span>
                  <strong class="text-gold">${escapeHtml(h.delta)}</strong>
                </div>
              `
                )
                .join('')
        }
      </div>
    </div>
  `;

  root.querySelectorAll('.prof-htab').forEach((btn) => {
    btn.onclick = () => {
      profileHistTab = btn.dataset.ht;
      playSound('click');
      renderProfile(root);
    };
  });

  root.querySelector('#prof-promo-btn').onclick = () => {
    const code = root.querySelector('#prof-promo-input').value.trim().toUpperCase();
    if (!code) return;
    if (s.usedPromos.includes(code)) {
      showToast('Промокод уже использован', 'error');
      return;
    }
    if (code === 'GIFTMONEY' || code === 'BLACK' || code === 'START') {
      const bonus = code === 'START' ? 150 : 100;
      s.usedPromos.push(code);
      addStars(bonus, `Промокод ${code}`);
      playSound('win');
      haptic('success');
      showToast(`Промокод ${code} активирован! +${bonus} ★`);
      renderProfile(root);
    } else {
      showToast('Неверный промокод (попробуйте GIFTMONEY)', 'error');
    }
  };

  root.querySelector('#prof-reset-btn').onclick = () => {
    resetDemoState();
    renderProfile(root);
  };
}

/* ===========================
   DEPOSIT MODAL
   =========================== */
export function openDepositModal() {
  const modalRoot = document.getElementById('modal-root');
  let tab = 'stars';

  const render = () => {
    const s = getState();
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="dep-backdrop">
        <div class="modal-sheet">
          <div class="row-between" style="margin-bottom:12px">
            <strong style="font-size:18px">Пополнение GIFT MONEY</strong>
            <button type="button" class="back-pill-btn" id="dep-close">✕</button>
          </div>

          <div class="pill-tabs">
            <button type="button" class="pill-tab inline-flex-ic ${tab === 'stars' ? 'active' : ''}" data-t="stars">${UI_ICONS.star} Stars</button>
            <button type="button" class="pill-tab inline-flex-ic ${tab === 'ton' ? 'active' : ''}" data-t="ton">${UI_ICONS.ton} TON</button>
            <button type="button" class="pill-tab inline-flex-ic ${tab === 'promo' ? 'active' : ''}" data-t="promo">${UI_ICONS.ticket} Промо</button>
          </div>

          ${
            tab === 'stars'
              ? `<div class="cases-grid">
                  ${[50, 100, 250, 500, 1000, 2500]
                    .map(
                      (amt) => `
                    <button type="button" class="case-card dep-pack" data-amt="${amt}">
                      <span style="transform:scale(1.3)">${UI_ICONS.star}</span>
                      <strong style="font-size:16px">+${amt} Stars</strong>
                      <span class="muted">Мгновенно</span>
                    </button>
                  `
                    )
                    .join('')}
                </div>`
              : tab === 'ton'
              ? `<div class="panel-card" style="text-align:center">
                  <div style="display:flex;justify-content:center;margin-bottom:8px;transform:scale(1.5)">${UI_ICONS.ton}</div>
                  <strong>${s.tonConnected ? `Подключен: ${s.tonAddress}` : 'Подключите TON-кошелек'}</strong>
                  <p class="muted" style="margin:6px 0 12px">1 TON = 180 ★ в системе GIFT MONEY</p>
                  <button type="button" class="btn-primary" id="dep-ton-action">
                    ${s.tonConnected ? 'Пополнить 1 TON (+180 ★)' : 'Подключить TonConnect'}
                  </button>
                </div>`
              : `<div class="panel-card">
                  <div class="muted" style="margin-bottom:8px">Введите промокод (<strong class="text-lime">GIFTMONEY</strong>, <strong class="text-lime">START</strong>)</div>
                  <input type="text" id="dep-promo-in" placeholder="GIFTMONEY" style="width:100%;background:#0B0E1A;border:1px solid var(--border-subtle);border-radius:12px;padding:12px;margin-bottom:10px" />
                  <button type="button" class="btn-primary" id="dep-promo-go">Активировать (+100 ★)</button>
                </div>`
          }
        </div>
      </div>
    `;

    modalRoot.querySelector('#dep-close').onclick = closeModal;
    modalRoot.querySelector('#dep-backdrop').onclick = (e) => {
      if (e.target.id === 'dep-backdrop') closeModal();
    };

    modalRoot.querySelectorAll('.pill-tab').forEach((b) => {
      b.onclick = () => {
        tab = b.dataset.t;
        playSound('click');
        render();
      };
    });

    modalRoot.querySelectorAll('.dep-pack').forEach((b) => {
      b.onclick = async () => {
        const amt = Number(b.dataset.amt);
        const tg = window.Telegram?.WebApp;
        if (window.GIFT_MONEY_API && tg?.openInvoice) {
          try {
            const res = await fetch(`${window.GIFT_MONEY_API}/api/invoice`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ amount: amt, initData: tg.initData || '' })
            });
            const data = await res.json();
            if (data?.invoiceUrl) {
              tg.openInvoice(data.invoiceUrl, (status) => {
                if (status === 'paid') {
                  addStars(amt, 'Telegram Stars (XTR)');
                  playSound('win');
                  showToast(`Оплачено +${amt} ★!`);
                  closeModal();
                }
              });
              return;
            }
          } catch {
            // Fall back cleanly to local credit
          }
        }
        addStars(amt, 'Пополнение Telegram Stars');
        playSound('coin');
        haptic('success');
        showToast(`Баланс пополнен на +${amt} ★!`);
        closeModal();
      };
    });

    const tonBtn = modalRoot.querySelector('#dep-ton-action');
    if (tonBtn) {
      tonBtn.onclick = () => {
        if (!s.tonConnected) {
          toggleTonConnect();
          render();
        } else {
          addStars(180, 'Пополнение через TON (1 TON)');
          playSound('coin');
          showToast('Пополнено +180 ★ через TON!');
          closeModal();
        }
      };
    }

    const promoBtn = modalRoot.querySelector('#dep-promo-go');
    if (promoBtn) {
      promoBtn.onclick = () => {
        const code = modalRoot.querySelector('#dep-promo-in').value.trim().toUpperCase();
        if (!code || s.usedPromos.includes(code)) {
          showToast('Промокод недействителен или уже использован', 'error');
          return;
        }
        if (code === 'GIFTMONEY' || code === 'BLACK' || code === 'START') {
          const bonus = code === 'START' ? 150 : 100;
          s.usedPromos.push(code);
          addStars(bonus, `Промокод ${code}`);
          playSound('win');
          haptic('success');
          showToast(`+${bonus} ★ по промокоду ${code}!`);
          closeModal();
        } else {
          showToast('Неверный промокод', 'error');
        }
      };
    }
  };

  render();
}
