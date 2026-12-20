import { GIFTS, GAMES, CASES, LIVE_DROPS_INIT, TASKS, LEADERBOARD, getGiftById } from './catalog.js?v=20261220h';
import { UI_ICONS, giftSvg, tgStarSvg } from './icons.js';
import { playSound } from './sound.js?v=20261220h';
import { getAdminConfig, updateAdminConfig } from './admin.js?v=20261220h';
import {
  TON_RATE,
  FREE_CASE_REQUIRED_REFS,
  getState,
  addStars,
  spendStars,
  addGift,
  removeGift,
  addWithdrawal,
  addBalanceWithdrawal,
  getRequiredRefs,
  getQualifiedRefCount,
  isFreeGiftLocked,
  getReferralLink,
  addDemoQualifiedReferral,
  toggleTonConnect,
  resetDemoState,
  saveState,
  showToast,
  haptic
} from './state.js?v=20261220h';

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
  { name: 'Adesanya_99', badge: '', text: 'В Леденцовом Буме 500x бомба залетела!!' },
  { name: 'DarkStar', badge: 'TOP 3', text: 'Апгрейд Lol Pop → Snoop Cigar с 14% зашёл' },
  { name: 'TonHunter', badge: 'TON', text: 'Бесплатный кейс обновился, забирайте' },
  { name: 'yciara', badge: '', text: 'Экспресс 4.8x на Лигу Чемпионов и UFC зашёл!' },
  { name: 'LuckyFrog', badge: 'LVL 6', text: 'В UFC Бою правый угол вырубил с первого раунда!' },
  { name: 'Semyon_Pro', badge: '', text: 'Мины на 3 бомбах лучший стабильный фарм' }
];

let chatMessages = [
  { name: 'CryptoWhale', badge: 'VIP', text: 'Забрал x4.20 в Ракетке!', time: '13:18', isMe: false },
  { name: 'DarkStar', badge: 'TOP 3', text: 'Кто грузит в Live на Реал Мадрид?', time: '13:19', isMe: false },
  { name: 'PepeKing', badge: 'LVL 15', text: 'В Леденцовом Буме насыпало 450 ★ за фриспины', time: '13:20', isMe: false }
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
      const nftPool = GIFTS.filter((g) => !g.isStars);
      const randGift = nftPool[Math.floor(Math.random() * nftPool.length)];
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
  const admUi = getAdminConfig().ui || {};
  const disabledSet = new Set(admUi.disabledGames || []);
  const visibleGames = GAMES.filter((g) => !disabledSet.has(g.id));
  const heroTitle = admUi.heroTitle ? escapeHtml(admUi.heroTitle) : 'ЗИМНИЙ<br/>ТУРНИР';
  const heroSub = admUi.heroSub ? escapeHtml(admUi.heroSub) : '3 000 NFT на 3 млн ★';
  const pepeImg = getGiftById('plush_pepe').image;
  const peachImg = getGiftById('precious_peach').image;
  const capImg = getGiftById('durovs_cap').image;

  root.innerHTML = `
    <div id="hub-view-marker">
      <section class="promo-grid">
        <div class="promo-hero">
          <div class="promo-hero-content">
            <div class="promo-hero-title">${heroTitle}</div>
            <div class="promo-hero-sub">${heroSub}</div>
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

      ${
        admUi.showLiveDrops !== false
          ? `<div class="rubup-live-row">
              <span class="rubup-live-badge"><span class="live-dot"></span> LIVE</span>
              <div class="rubup-live-strip" id="hub-live-strip">${renderLiveCapsulesHtml()}</div>
            </div>`
          : ''
      }

      <div class="section-header" style="margin-top:6px">
        <div class="section-title">Игры</div>
        <span class="muted">${visibleGames.length} режимов</span>
      </div>

      <div class="rubup-games-grid">
        ${visibleGames.map((g) => {
          const artHtml = g.image
            ? `<img class="game-card-img" src="${g.image}" alt="${g.title}" loading="lazy" />`
            : `<div class="sport-hub-art" aria-hidden="true">
                <svg viewBox="0 0 220 260" fill="none" class="sport-hub-svg">
                  <defs>
                    <radialGradient id="spGlow" cx="50%" cy="42%" r="60%">
                      <stop offset="0%" stop-color="#22C55E" stop-opacity="0.45"/>
                      <stop offset="60%" stop-color="#1E3A8A" stop-opacity="0.35"/>
                      <stop offset="100%" stop-color="#0F1221" stop-opacity="0.95"/>
                    </radialGradient>
                  </defs>
                  <rect width="220" height="260" fill="url(#spGlow)"/>
                  <ellipse cx="110" cy="145" rx="88" ry="44" stroke="rgba(74,222,128,0.35)" stroke-width="2"/>
                  <line x1="110" y1="101" x2="110" y2="189" stroke="rgba(74,222,128,0.28)" stroke-width="1.5"/>
                  <circle cx="110" cy="122" r="36" fill="#0F172A" stroke="#22C55E" stroke-width="2.5"/>
                  <polygon points="110 99 128 112 121 133 99 133 92 112" fill="#22C55E" stroke="#DCFCE7" stroke-width="2"/>
                </svg>
              </div>`;

          return `
          <button type="button" class="rubup-game-card ${g.featured ? 'featured' : ''} ${g.isLiveSports ? 'sports-featured' : ''}" data-game="${g.id}">
            ${artHtml}
            <div class="game-card-overlay"></div>

            <div class="game-card-top">
              <span class="live-pill">
                <span class="live-dot"></span>
                <span>${g.players.toLocaleString('ru-RU')} играют</span>
              </span>
              ${g.isLiveSports ? '<span class="featured-badge sports-live">LIVE</span>' : g.featured ? '<span class="featured-badge">TOP</span>' : g.pvp ? '<span class="pvp-badge">PvP</span>' : ''}
            </div>

            <div class="game-card-title">${g.title}</div>
          </button>
        `;
        }).join('')}
      </div>

      <footer class="rubup-footer">
        <div class="rubup-footer-links">
          <button type="button" class="footer-link-btn" data-info="terms">Соглашение</button>
          <button type="button" class="footer-link-btn" data-info="privacy">Конфиденциальность</button>
          <button type="button" class="footer-link-btn" data-info="docs">Документы</button>
          <button type="button" class="footer-link-btn" data-info="fair">Честная игра</button>
          <button type="button" class="footer-link-btn" data-info="support">Поддержка</button>
        </div>
        <span class="muted">GIFT MONEY • Telegram Mini App</span>
      </footer>
    </div>
  `;

  root.querySelectorAll('.footer-link-btn').forEach((btn) => {
    btn.onclick = () => {
      playSound('click');
      openInfoModal(btn.dataset.info);
    };
  });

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
    openCashierModal('deposit');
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
  const adm = getAdminConfig();
  const cdMs = Math.max(0, Number(adm.freeCaseCooldownMin ?? 60) * 60000);
  const ovs = adm.cases?.overrides || {};
  const effCases = CASES.filter((c) => ovs[c.id]?.enabled !== false).map((c) =>
    ovs[c.id]?.price !== undefined ? { ...c, price: Number(ovs[c.id].price) } : c
  );
  const getFreeRem = (c) => {
    const cdStart = (s.freeCaseCooldowns && s.freeCaseCooldowns[c.id]) || 0;
    return Math.max(0, cdStart + cdMs - Date.now());
  };

  let filtered = effCases.filter((c) => {
    if (casesCat !== 'all' && c.category !== casesCat && !(c.tags || []).includes(casesCat)) {
      return false;
    }
    if (casesSearch.trim()) {
      const q = casesSearch.trim().toLowerCase();
      const matchCase = c.name.toLowerCase().includes(q);
      const matchDrop = c.drops.some((id) => getGiftById(id).name.toLowerCase().includes(q));
      return matchCase || matchDrop;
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

      <div class="cases-rubup-toolbar cases-toolbar-2col">
        <div class="cases-search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" id="cases-search-in" placeholder="Кейс или подарок..." value="${escapeHtml(casesSearch)}" />
        </div>
        <button type="button" class="cases-tool-btn" id="cases-sort-btn">${casesSortAsc ? '↑ Дешевле' : '↓ Дороже'}</button>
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

      ${
        filtered.length === 0
          ? `<div class="panel-card" style="text-align:center;padding:28px">
              <strong>Кейсы не найдены</strong>
              <div class="muted" style="margin-top:4px">Попробуйте изменить поиск или фильтр</div>
            </div>`
          : `<div class="cases-grid-rubup">
              ${filtered
                .map((c) => {
                  const isFree = c.price === 0;
                  const rem = isFree ? getFreeRem(c) : 0;
                  const ready = rem === 0;
                  const badgeText = isFree ? (ready ? 'Бесплатно' : formatCountdown(rem)) : `${c.price} ★`;
                  return `
                    <div class="case-card-v2 rubup-case open-case-card" data-cid="${c.id}" role="button" tabindex="0">
                      <button type="button" class="case-info-btn" data-info="${c.id}" aria-label="Содержимое и шансы">i</button>
                      <div class="case-art-wrap">
                        <img class="case-art-img" src="${c.image}" alt="${c.name}" loading="lazy" />
                      </div>
                      <div class="case-title-v2">${c.name}</div>
                      <span class="case-open-pill ${isFree ? 'free' : ''} ${isFree && !ready ? 'cooldown' : ''}">
                        <span class="${isFree ? 'free-cd-pill' : ''}" data-free-cid="${c.id}">${badgeText}</span>
                      </span>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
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

  root.querySelectorAll('.open-case-card').forEach((card) => {
    card.onclick = () => {
      playSound('click');
      openCaseModal(card.dataset.cid, () => renderCases(root, onOpenGame));
    };
  });

  startStripTicker(root.querySelector('#cases-live-strip'), root.querySelector('#cases-view-marker'), () => {
    const curS = getState();
    root.querySelectorAll('.free-cd-pill').forEach((el) => {
      const box = CASES.find((x) => x.id === el.dataset.freeCid);
      if (!box || box.price !== 0) return;
      const cdStart = (curS.freeCaseCooldowns && curS.freeCaseCooldowns[box.id]) || 0;
      const rem = Math.max(0, cdStart + cdMs - Date.now());
      el.textContent = rem > 0 ? formatCountdown(rem) : 'Бесплатно';
      el.parentElement?.classList.toggle('cooldown', rem > 0);
    });
  });
}

export function getDropProbabilities(dropGifts, casePrice = 100) {
  const ref = Math.max(25, casePrice || 40);
  const expCfg = Math.max(0.5, Number(getAdminConfig().cases?.expensiveExp) || 1.38);
  const raw = dropGifts.map((g) => {
    const ratio = g.stars / ref;
    const exp = ratio > 1.8 ? expCfg : ratio > 1.0 ? Math.max(0.5, expCfg - 0.23) : 0.72;
    return { gift: g, weight: 1 / Math.pow(Math.max(5, g.stars), exp) };
  });
  const totalW = raw.reduce((acc, x) => acc + x.weight, 0);
  return raw.map((x) => ({
    gift: x.gift,
    weight: x.weight,
    pct: (x.weight / totalW) * 100
  }));
}

function openCaseInfoModal(caseId) {
  const box = CASES.find((c) => c.id === caseId);
  if (!box) return;
  const probs = getDropProbabilities(box.drops.map(getGiftById), box.price).sort((a, b) => b.gift.stars - a.gift.stars);
  const modalRoot = document.getElementById('modal-root');

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="case-info-backdrop">
      <div class="modal-sheet">
        <div class="row-between" style="margin-bottom:12px">
          <div>
            <strong style="font-size:16px">Содержимое «${box.name}»</strong>
            <div class="muted" style="font-size:11.5px">${box.price === 0 ? 'Бесплатный кейс раз в час' : `Стоимость открытия: ${box.price} ★`}</div>
          </div>
          <button type="button" class="back-pill-btn" id="case-info-close">✕</button>
        </div>
        <div class="tg-nft-grid">
          ${probs
            .map(({ gift: g, pct }) => {
              const pctLabel = pct >= 10 ? `${pct.toFixed(1)}%` : `${pct.toFixed(2)}%`;
              return `
            <div class="tg-nft-card rarity-bar-${g.rarity}" style="background:${g.bg}">
              <span class="tg-nft-chance">${pctLabel}</span>
              <span class="tg-nft-price inline-flex-ic" style="gap:2px">${tgStarSvg(10, `ip_${g.id}`)}${g.stars.toLocaleString('ru-RU')}</span>
              ${
                g.isStars
                  ? `<div class="tg-nft-star-wrap">${giftSvg(g.id, 62)}</div>`
                  : `<img class="${g.isTgStarGift ? 'tg-nft-img tg-star-gift-img' : 'tg-nft-img'}" src="${g.image}" alt="${g.name}" loading="lazy" />`
              }
              <div class="tg-nft-name">${g.name}</div>
            </div>
          `;
            })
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

export function pickWeightedGift(dropGifts, casePrice = 100) {
  const forcedId = getAdminConfig().cases?.forceDropId;
  if (forcedId) {
    updateAdminConfig({ cases: { forceDropId: '' } });
    return getGiftById(forcedId);
  }
  const probs = getDropProbabilities(dropGifts, casePrice);
  const totalW = probs.reduce((a, b) => a + b.weight, 0);
  let r = Math.random() * totalW;
  for (let i = 0; i < probs.length; i++) {
    r -= probs[i].weight;
    if (r <= 0) return probs[i].gift;
  }
  return probs[0].gift;
}

function openCaseModal(caseId, onDone) {
  const baseBox = CASES.find((c) => c.id === caseId);
  if (!baseBox) return;
  const ov = getAdminConfig().cases?.overrides?.[caseId];
  const box = ov?.price !== undefined ? { ...baseBox, price: Number(ov.price) } : baseBox;
  const s = getState();

  if (box.price === 0) {
    const cdMs = Math.max(0, Number(getAdminConfig().freeCaseCooldownMin ?? 60) * 60000);
    const cdStart = (s.freeCaseCooldowns && s.freeCaseCooldowns[box.id]) || 0;
    const left = cdStart + cdMs - Date.now();
    if (left > 0) {
      showToast(`Кейс «${box.name}» будет доступен через ${formatCountdown(left)}`, 'error');
      return;
    }
  }

  const dropGifts = box.drops.map(getGiftById);
  const probs = getDropProbabilities(dropGifts, box.price).sort((a, b) => b.gift.stars - a.gift.stars);
  const modalRoot = document.getElementById('modal-root');
  const prevOverflow = document.body.style.overflow;
  const prevHtmlOverflow = document.documentElement.style.overflow;
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';

  let qty = 1;
  let fastMode = false;
  let spinning = false;
  let pendingResults = null;
  let tickRaf = null;
  let spinEndTimer = null;
  const slotTimers = [];

  const rarityLabels = {
    common: 'Обычный',
    rare: 'Редкий',
    epic: 'Эпический',
    legendary: 'Легендарный',
    mythic: 'Мифический'
  };

  const buildStripHtml = (count, isCompact, laneIdx = 0) =>
    Array.from({ length: count })
      .map(() => {
        const g = dropGifts[Math.floor(Math.random() * dropGifts.length)];
        const sz = isCompact ? 54 : 84;
        return `
          <div class="cf-item rarity-bar-${g.rarity} ${isCompact ? 'compact' : ''}" style="background:${g.bg}">
            <div class="cf-item-art">${giftSvg(g.id, sz)}</div>
            <div class="cf-item-name">${escapeHtml(g.name)}</div>
            <div class="cf-item-price">${tgStarSvg(11, `ci_${laneIdx}_${g.id}_${Math.random().toString(36).slice(2, 5)}`)}<span>${g.stars.toLocaleString('ru-RU')}</span></div>
          </div>
        `;
      })
      .join('');

  const updateModalBalance = () => {
    const balEl = modalRoot.querySelector('#case-modal-bal');
    if (balEl) balEl.textContent = getState().stars.toLocaleString('ru-RU');
  };

  const claimPendingDrops = (silent = false) => {
    if (!pendingResults || pendingResults.length === 0) return;
    let starsSum = 0;
    let nftCount = 0;
    pendingResults.forEach((g) => {
      if (g.isStars) {
        starsSum += g.stars;
      } else {
        nftCount += 1;
        addGift(g.id, `Кейс «${box.name}»`, {
          fromFreeCase: box.price === 0,
          sourceCase: box.name
        });
      }
    });
    if (starsSum > 0) addStars(starsSum, `Кейс «${box.name}» (${starsSum} ★)`);
    pendingResults = null;
    updateModalBalance();
    if (!silent) {
      playSound('coin');
      if (nftCount > 0 && starsSum > 0) {
        showToast(`Начислено +${starsSum} ★ и ${nftCount} подарков в инвентарь!`);
      } else if (starsSum > 0) {
        showToast(`Начислено +${starsSum} ★!`);
      } else if (nftCount > 0) {
        showToast(nftCount === 1 ? 'Подарок добавлен в инвентарь' : `${nftCount} подарков добавлены в инвентарь`);
      }
    }
  };

  const stopTicks = () => {
    if (tickRaf) {
      cancelAnimationFrame(tickRaf);
      tickRaf = null;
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
    if (pendingResults) {
      claimPendingDrops(true);
      onDone();
    }
    document.body.style.overflow = prevOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    closeModal();
  };

  const startSyncedTicks = (track, windowEl) => {
    let lastCardIdx = -1;
    const step = () => {
      if (!spinning || !track || !document.body.contains(track)) return;
      const tr = getComputedStyle(track).transform;
      let tx = 0;
      if (tr && tr !== 'none') {
        const m = tr.match(/matrix\(([^)]+)\)/);
        if (m) {
          const vals = m[1].split(',');
          tx = Math.abs(parseFloat(vals[4]) || 0);
        }
      }
      const firstItem = track.querySelector('.cf-item');
      const cardStride = firstItem ? firstItem.offsetWidth + 10 : 152;
      const centerPos = tx + (windowEl?.clientWidth || 360) / 2;
      const idx = Math.floor(centerPos / Math.max(1, cardStride));
      if (idx !== lastCardIdx && lastCardIdx !== -1) {
        playSound('tick');
      }
      lastCardIdx = idx;
      tickRaf = requestAnimationFrame(step);
    };
    tickRaf = requestAnimationFrame(step);
  };

  const animateLane = (track, windowEl, winGift, targetIdx, durationMs, laneIdx = 0) => {
    if (!track || !windowEl) return;
    track.style.transition = 'none';
    track.style.transform = 'translateX(0px)';
    const isCompact = track.classList.contains('compact');
    const items = track.querySelectorAll('.cf-item');
    items.forEach((el, idx) => {
      const g = idx === targetIdx ? winGift : dropGifts[Math.floor(Math.random() * dropGifts.length)];
      const sz = isCompact ? 54 : 84;
      el.className = `cf-item rarity-bar-${g.rarity} ${isCompact ? 'compact' : ''}`;
      el.style.background = g.bg;
      el.innerHTML = `
        <div class="cf-item-art">${giftSvg(g.id, sz)}</div>
        <div class="cf-item-name">${escapeHtml(g.name)}</div>
        <div class="cf-item-price">${tgStarSvg(11, `cs_${laneIdx}_${idx}_${g.id}`)}<span>${g.stars.toLocaleString('ru-RU')}</span></div>
      `;
    });
    void track.offsetWidth;
    const winW = windowEl.clientWidth;
    const targetEl = items[targetIdx];
    const jitter = isCompact ? Math.random() * 14 - 7 : Math.random() * 24 - 12;
    const centerOffset = targetEl.offsetLeft + targetEl.offsetWidth / 2 - winW / 2 + jitter;

    track.style.transition = `transform ${(durationMs / 1000).toFixed(2)}s cubic-bezier(0.05, 0.90, 0.12, 1)`;
    requestAnimationFrame(() => {
      track.style.transform = `translateX(-${Math.max(0, centerOffset)}px)`;
    });
  };

  const startSpin = () => {
    if (spinning) return;
    if (pendingResults) {
      claimPendingDrops(true);
      onDone();
    }

    const isFree = box.price === 0;
    const totalCost = box.price * qty;
    const curS = getState();

    if (isFree) {
      const cdStart = (curS.freeCaseCooldowns && curS.freeCaseCooldowns[box.id]) || 0;
      const left = cdStart + (box.cooldownMs || 3600000) - Date.now();
      if (left > 0) {
        showToast(`Подождите ${formatCountdown(left)}`, 'error');
        return;
      }
      if (!curS.freeCaseCooldowns) curS.freeCaseCooldowns = {};
      curS.freeCaseCooldowns[box.id] = Date.now();
      saveState();
    } else {
      if (curS.stars < totalCost) {
        showToast(`Не хватает ${(totalCost - curS.stars).toLocaleString('ru-RU')} ★`, 'error');
        playSound('lose');
        haptic('error');
        return;
      }
      if (!spendStars(totalCost, `Кейс «${box.name}» x${qty}`)) return;
      updateModalBalance();
    }

    spinning = true;
    const results = Array.from({ length: qty }, () => pickWeightedGift(dropGifts, box.price));
    const baseSpinMs = fastMode ? 1500 : 6200;
    const staggerMs = qty > 1 ? (fastMode ? 180 : 320) : 0;
    const totalSpinMs = baseSpinMs + staggerMs * (qty - 1);

    const actionsEl = modalRoot.querySelector('#case-actions');
    if (actionsEl) {
      actionsEl.innerHTML = `<button type="button" class="btn-secondary cf-opening-btn" disabled>Открываем ${qty > 1 ? `×${qty} ` : ''}…</button>`;
    }
    modalRoot.querySelectorAll('.case-qty-btn, #case-fast-btn').forEach((el) => {
      el.disabled = true;
    });
    modalRoot.querySelector('#case-full-overlay')?.scrollTo({ top: 0, behavior: 'smooth' });

    if (qty === 1) {
      const track = modalRoot.querySelector('#cf-track-0');
      const winEl = modalRoot.querySelector('#cf-win-0');
      animateLane(track, winEl, results[0], 52, baseSpinMs);
      startSyncedTicks(track, winEl);
    } else {
      for (let i = 0; i < qty; i++) {
        const track = modalRoot.querySelector(`#cf-track-${i}`);
        const winEl = modalRoot.querySelector(`#cf-win-${i}`);
        const laneDur = baseSpinMs + i * staggerMs;
        animateLane(track, winEl, results[i], 44, laneDur, i);
        if (i === 0) startSyncedTicks(track, winEl);
        slotTimers.push(
          setTimeout(() => {
            if (!document.body.contains(winEl)) return;
            winEl.classList.add('landed');
            playSound('gem');
          }, laneDur)
        );
      }
    }

    spinEndTimer = setTimeout(() => {
      stopTicks();
      spinning = false;
      pendingResults = results;

      const curActions = modalRoot.querySelector('#case-actions');
      if (!curActions || !document.body.contains(curActions)) {
        claimPendingDrops(true);
        document.body.style.overflow = prevOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        return;
      }

      modalRoot.querySelectorAll('.case-qty-btn, #case-fast-btn').forEach((el) => {
        el.disabled = false;
      });
      modalRoot.querySelectorAll('.cf-roulette-window').forEach((w, idx) => {
        w.classList.add('landed');
        const targetIdx = qty === 1 ? 52 : 44;
        w.querySelectorAll('.cf-item')[targetIdx]?.classList.add('winner');
      });

      totalOpenedCounter += qty;
      results.forEach((g) => {
        if (!g.isStars) {
          liveDrops.unshift({
            user: curS.user.name,
            giftId: g.id,
            label: g.name,
            stars: g.stars,
            rarity: g.rarity,
            color: '#6366F1'
          });
        }
      });
      if (liveDrops.length > 14) liveDrops.length = 14;

      const totalVal = results.reduce((acc, g) => acc + g.stars, 0);
      const hasNfts = results.some((g) => !g.isStars);
      const curRefCount = getQualifiedRefCount();
      const freeLockedNow = isFree && curRefCount < getRequiredRefs();
      haptic('success');
      playSound(totalVal >= 1000 ? 'bigwin' : 'win');

      const refNoticeHtml = freeLockedNow
        ? `<div class="ref-gate-box compact">
            <div class="row-between" style="gap:8px;margin-bottom:6px">
              <strong style="font-size:12.5px;color:#FDE047">🔒 Условие вывода бесплатного приза</strong>
              <span class="ref-prog-pill">${curRefCount} / ${getRequiredRefs()}</span>
            </div>
            <div class="ref-gate-txt">
              Чтобы вывести этот подарок на аккаунт, пригласите <strong>${getRequiredRefs()} друзей</strong> по своей реф-ссылке: каждый должен зайти, открыть бесплатный кейс и также пригласить ${getRequiredRefs()} друзей.
            </div>
          </div>`
        : '';

      const summaryHtml =
        qty === 1
          ? `<div class="cf-win-banner rarity-bar-${results[0].rarity}" style="background:${results[0].bg}">
              <div class="cf-win-art">${giftSvg(results[0].id, 92)}</div>
              <div class="cf-win-info">
                <span class="cf-win-rarity">${rarityLabels[results[0].rarity] || results[0].rarity}</span>
                <strong class="cf-win-title">${escapeHtml(results[0].name)}</strong>
                <div class="cf-win-val">${tgStarSvg(16, 'cv')} ${results[0].stars.toLocaleString('ru-RU')}</div>
              </div>
            </div>${refNoticeHtml}`
          : `<div class="cf-win-banner multi">
              <strong style="font-size:15px">Выпало ${qty} наград на сумму ${totalVal.toLocaleString('ru-RU')} ${tgStarSvg(15, 'cmw')}</strong>
              <div class="cf-win-mini-row">
                ${results
                  .map(
                    (g, idx) => `<div class="cf-win-mini rarity-bar-${g.rarity}" style="background:${g.bg}">
                      ${giftSvg(g.id, 46)}
                      <span>${escapeHtml(g.name)}</span>
                      <strong class="inline-flex-ic" style="gap:2px;font-size:11px;color:#FDE047">${tgStarSvg(10, `mw_${idx}`)}${g.stars.toLocaleString('ru-RU')}</strong>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>`;

      curActions.innerHTML = `
        ${summaryHtml}
        <div class="case-result-actions-grid ${hasNfts && !isFree ? 'three' : isFree ? 'one' : 'two'}">
          ${
            hasNfts && !isFree
              ? `<button type="button" class="btn-secondary" id="case-sell-btn">Продать за ${totalVal.toLocaleString('ru-RU')} ${tgStarSvg(13, 'csb')}</button>`
              : ''
          }
          <button type="button" class="btn-rubup-primary" id="case-keep-btn">${hasNfts ? (freeLockedNow ? 'Забрать в инвентарь (вывод по реф.)' : 'Забрать в инвентарь') : `Забрать +${totalVal.toLocaleString('ru-RU')}`}</button>
          ${
            !isFree
              ? `<button type="button" class="btn-secondary case-again-btn" id="case-again-btn">Ещё ×${qty}</button>`
              : ''
          }
        </div>
      `;

      modalRoot.querySelector('#case-keep-btn').onclick = () => {
        claimPendingDrops(false);
        cleanupAndClose();
        onDone();
      };

      const sellBtn = modalRoot.querySelector('#case-sell-btn');
      if (sellBtn) {
        sellBtn.onclick = () => {
          pendingResults = null;
          addStars(totalVal, `Продажа из кейса «${box.name}»`);
          playSound('coin');
          showToast(`Продано за +${totalVal.toLocaleString('ru-RU')} ★`);
          onDone();
          renderModal();
        };
      }

      const againBtn = modalRoot.querySelector('#case-again-btn');
      if (againBtn) {
        againBtn.onclick = () => {
          modalRoot.querySelectorAll('.cf-roulette-window').forEach((w) => w.classList.remove('landed'));
          startSpin();
        };
      }
    }, totalSpinMs + 180);
  };

  const renderModal = () => {
    const curS = getState();
    const totalCost = box.price * qty;
    const isFree = box.price === 0;
    const canAfford = isFree || curS.stars >= totalCost;

    const lanesHtml =
      qty === 1
        ? `<div class="cf-roulette-window" id="cf-win-0">
            <div class="cf-needle top"></div>
            <div class="cf-needle-line"></div>
            <div class="cf-needle bottom"></div>
            <div class="cf-fade left"></div>
            <div class="cf-fade right"></div>
            <div class="cf-track" id="cf-track-0">${buildStripHtml(64, false, 0)}</div>
          </div>`
        : `<div class="cf-multi-lanes">
            ${Array.from({ length: qty })
              .map(
                (_, i) => `
              <div class="cf-roulette-window compact" id="cf-win-${i}">
                <div class="cf-needle top"></div>
                <div class="cf-needle-line"></div>
                <div class="cf-needle bottom"></div>
                <div class="cf-fade left"></div>
                <div class="cf-fade right"></div>
                <div class="cf-track compact" id="cf-track-${i}">${buildStripHtml(54, true, i)}</div>
              </div>
            `
              )
              .join('')}
          </div>`;

    modalRoot.innerHTML = `
      <div class="case-full-overlay" id="case-full-overlay" role="dialog" aria-modal="true" style="--case-accent:${box.color || '#6366F1'}">
        <header class="cf-topbar">
          <button type="button" class="back-pill-btn" id="case-close">← К кейсам</button>
          <div class="cf-title-wrap">
            <strong class="cf-title">${escapeHtml(box.name)}</strong>
          </div>
          <div class="cf-bal-pill">
            ${tgStarSvg(15, 'cfbal')}
            <span id="case-modal-bal">${curS.stars.toLocaleString('ru-RU')}</span>
          </div>
        </header>

        <section class="cf-stage">
          ${lanesHtml}
        </section>

        <div class="cf-controls-wrap">
          ${
            !isFree
              ? `<div class="case-controls-bar cf-toolbar">
                  <div class="case-qty-pills">
                    ${[1, 2, 3, 5]
                      .map(
                        (n) => `<button type="button" class="case-qty-btn ${qty === n ? 'active' : ''}" data-q="${n}">×${n}</button>`
                      )
                      .join('')}
                  </div>
                  <button type="button" class="case-fast-toggle ${fastMode ? 'active' : ''}" id="case-fast-btn">
                    ${UI_ICONS.bolt} Быстро
                  </button>
                </div>`
              : ''
          }

          <div id="case-actions" class="cf-actions-box">
            ${
              canAfford
                ? `<button type="button" class="btn-rubup-primary cf-open-btn" id="case-spin-btn">
                    ${isFree ? 'Открыть бесплатно' : `Открыть ×${qty} за ${totalCost.toLocaleString('ru-RU')} ${tgStarSvg(15, 'copen')}`}
                  </button>`
                : `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                    <button type="button" class="btn-secondary" disabled>Не хватает ${(totalCost - curS.stars).toLocaleString('ru-RU')} ★</button>
                    <button type="button" class="btn-rubup-primary" id="case-topup-btn">Пополнить баланс</button>
                  </div>`
            }
          </div>
        </div>

        <section class="cf-drops-section">
          <div class="row-between" style="margin-bottom:10px">
            <strong style="font-size:15px">Содержимое кейса</strong>
            <span class="muted" style="font-size:12px">${probs.length} предметов • Telegram Gifts & NFT</span>
          </div>
          <div class="tg-nft-grid cf-drops-grid">
            ${probs
              .map(({ gift: g, pct }) => {
                const pctLabel = pct >= 10 ? `${pct.toFixed(1)}%` : `${pct.toFixed(2)}%`;
                const imgCls = g.isTgStarGift ? 'tg-nft-img tg-star-gift-img' : 'tg-nft-img';
                return `
              <div class="tg-nft-card rarity-bar-${g.rarity}" style="background:${g.bg}">
                <span class="tg-nft-chance">${pctLabel}</span>
                <span class="tg-nft-price inline-flex-ic" style="gap:2px">${tgStarSvg(10, `dp_${g.id}`)}${g.stars.toLocaleString('ru-RU')}</span>
                ${
                  g.isStars
                    ? `<div class="tg-nft-star-wrap">${giftSvg(g.id, 62)}</div>`
                    : `<img class="${imgCls}" src="${g.image}" alt="${escapeHtml(g.name)}" loading="lazy" />`
                }
                <div class="tg-nft-name">${escapeHtml(g.name)}</div>
              </div>
            `;
              })
              .join('')}
          </div>
        </section>
      </div>
    `;

    modalRoot.querySelector('#case-close').onclick = cleanupAndClose;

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

    const spinBtn = modalRoot.querySelector('#case-spin-btn');
    if (spinBtn) spinBtn.onclick = startSpin;

    const topupBtn = modalRoot.querySelector('#case-topup-btn');
    if (topupBtn) {
      topupBtn.onclick = () => {
        cleanupAndClose();
        openCashierModal('deposit');
      };
    }
  };

  renderModal();
}

/* ===========================
   INVENTORY
   =========================== */
let invRarityFilter = 'all';

function openWithdrawModal(item, gift, onDone) {
  const modalRoot = document.getElementById('modal-root');

  const renderWd = () => {
    const s = getState();
    const refCount = getQualifiedRefCount();
    const locked = isFreeGiftLocked(item);
    const refLink = getReferralLink();
    const shareText = encodeURIComponent('Забирай бесплатный подарок Telegram в GIFT MONEY! Зайди по ссылке и открой бесплатный кейс 🎁');
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${shareText}`;

    if (locked) {
      const reqRefs = Math.max(1, getRequiredRefs());
      const pct = Math.min(100, Math.round((refCount / reqRefs) * 100));
      modalRoot.innerHTML = `
        <div class="modal-backdrop" id="wd-backdrop">
          <div class="modal-sheet">
            <div class="row-between" style="margin-bottom:12px">
              <strong style="font-size:16px">Условие вывода подарка</strong>
              <button type="button" class="back-pill-btn" id="wd-close">✕</button>
            </div>

            <div class="panel-card" style="text-align:center;margin-bottom:10px">
              <div style="display:flex;justify-content:center;margin-bottom:8px">${giftSvg(gift.id, 84)}</div>
              <strong style="font-size:16px">${escapeHtml(gift.name)}</strong>
              <div class="text-gold inline-flex-ic" style="gap:4px;font-size:13px;font-weight:800;margin-top:4px">${tgStarSvg(13, 'wgl')} ${gift.stars.toLocaleString('ru-RU')}</div>
            </div>

            <div class="ref-gate-box" style="margin-bottom:12px">
              <div class="row-between" style="margin-bottom:6px">
                <strong style="font-size:13.5px;color:#FDE047">🔒 Пригласите ${reqRefs} друзей</strong>
                <span class="ref-prog-pill">${refCount} / ${reqRefs}</span>
              </div>
              <div class="ref-gate-txt" style="margin-bottom:10px">
                Подарок выпал из бесплатного кейса. Чтобы вывести его на свой Telegram-аккаунт, пригласите <strong>${reqRefs} друзей</strong> по вашей ссылке — каждый друг должен зайти, открыть бесплатный кейс и также пригласить ${reqRefs} друзей.
              </div>

              <div class="ref-prog-bar">
                <div class="ref-prog-fill" style="width:${pct}%"></div>
              </div>

              <div class="ref-slots-row">
                ${Array.from({ length: Math.min(8, reqRefs) })
                  .map((_, i) => {
                    const done = i < refCount;
                    return `<div class="ref-slot ${done ? 'done' : ''}">
                      <span class="ref-slot-ico">${done ? '✓' : i + 1}</span>
                      <span class="ref-slot-lbl">${done ? 'Готово' : 'Друг'}</span>
                    </div>`;
                  })
                  .join('')}
              </div>

              <div class="ref-link-row">
                <span class="ref-link-txt">${escapeHtml(refLink)}</span>
                <button type="button" class="hub-banner-cta" id="wd-copy-ref">Копия</button>
              </div>

              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
                <a class="btn-rubup-primary" href="${shareUrl}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:12.5px;padding:10px">Поделиться в TG</a>
                <button type="button" class="ref-demo-btn" id="wd-demo-ref">+1 друг (демо-тест)</button>
              </div>
            </div>

            <button type="button" class="btn-secondary" disabled style="width:100%">Вывод заблокирован (${refCount}/${reqRefs} друзей)</button>
          </div>
        </div>
      `;

      modalRoot.querySelector('#wd-close').onclick = closeModal;
      modalRoot.querySelector('#wd-backdrop').onclick = (e) => {
        if (e.target.id === 'wd-backdrop') closeModal();
      };
      modalRoot.querySelector('#wd-copy-ref').onclick = async () => {
        try {
          await navigator.clipboard.writeText(refLink);
        } catch {
          // Ignore clipboard errors
        }
        playSound('click');
        showToast('Реферальная ссылка скопирована!');
      };
      modalRoot.querySelector('#wd-demo-ref').onclick = () => {
        if (!addDemoQualifiedReferral()) return;
        playSound('gem');
        haptic('success');
        const nextCount = getQualifiedRefCount();
        const reqNow = getRequiredRefs();
        showToast(nextCount >= reqNow ? `${reqNow}/${reqNow} друзей выполнено! Вывод разблокирован 🎉` : `Демо-друг засчитан (${nextCount}/${reqNow})`);
        if (onDone) onDone();
        renderWd();
      };
      return;
    }

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="wd-backdrop">
        <div class="modal-sheet">
          <div class="row-between" style="margin-bottom:12px">
            <strong style="font-size:16px">Вывод подарка в Telegram</strong>
            <button type="button" class="back-pill-btn" id="wd-close">✕</button>
          </div>

          <div class="panel-card" style="text-align:center">
            <div style="display:flex;justify-content:center;margin-bottom:8px">${giftSvg(gift.id, 84)}</div>
            <strong style="font-size:16px">${escapeHtml(gift.name)}</strong>
            <div class="text-gold inline-flex-ic" style="gap:4px;font-size:13px;font-weight:800;margin-top:4px">${tgStarSvg(13, 'wg')} ${gift.stars.toLocaleString('ru-RU')}</div>
            ${item.fromFreeCase ? '<div style="margin-top:6px;font-size:11.5px;color:#4ADE80;font-weight:700">✓ Условие 5/5 друзей выполнено — вывод доступен</div>' : ''}
          </div>

          <label class="muted" style="display:block;margin-bottom:6px">Ваш Telegram @username для получения подарка:</label>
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
  };

  renderWd();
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
        <button type="button" class="hub-banner-cta" id="inv-wd-cashier">Вывести ★</button>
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
                const locked = isFreeGiftLocked(item);
                const refCnt = getQualifiedRefCount();
                return `
                  <div class="gift-card ${locked ? 'is-ref-locked' : ''}">
                    <div class="row-between" style="width:100%">
                      <span class="rarity-tag rarity-${g.rarity}">${g.rarity}</span>
                      ${locked ? `<span class="ref-lock-badge">🔒 ${refCnt}/${getRequiredRefs()}</span>` : g.nft ? '<span class="nft-badge">TG NFT</span>' : g.isTgStarGift ? '<span class="nft-badge">TG Gift</span>' : ''}
                    </div>
                    <div class="gift-emoji-box rarity-glow-${g.rarity}">${giftSvg(g.id, 78)}</div>
                    <strong style="font-size:14px">${escapeHtml(g.name)}</strong>
                    <span class="text-gold inline-flex-ic" style="gap:3px;font-size:13px;font-weight:800">${tgStarSvg(13, `ig_${item.uid}`)} ${g.stars.toLocaleString('ru-RU')}</span>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%">
                      <button type="button" class="quick-bet-btn inv-sell" data-uid="${item.uid}" ${locked ? 'disabled title="Приз из бесплатного кейса"' : ''}>Продать</button>
                      <button type="button" class="quick-bet-btn inv-upg" data-uid="${item.uid}" ${locked ? 'disabled title="Приз из бесплатного кейса"' : ''}>Апгрейд</button>
                    </div>
                    <button type="button" class="btn-secondary inv-withdraw ${locked ? 'locked-wd' : ''}" data-uid="${item.uid}" style="padding:8px;font-size:12px">
                      ${locked ? `🔒 Условия (${refCnt}/${getRequiredRefs()})` : 'Вывести в TG'}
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

  const invWdBtn = root.querySelector('#inv-wd-cashier');
  if (invWdBtn) {
    invWdBtn.onclick = () => {
      playSound('click');
      openCashierModal('withdraw', () => renderInventory(root, onOpenCases, onOpenUpgrade));
    };
  }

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
      const sellable = s.inventory.filter((i) => !isFreeGiftLocked(i));
      if (sellable.length === 0) {
        showToast(`Призы из бесплатных кейсов ждут ${getRequiredRefs()} друзей`, 'error');
        return;
      }
      const sum = sellable.reduce((acc, i) => acc + getGiftById(i.giftId).stars, 0);
      const count = sellable.length;
      s.inventory = s.inventory.filter((i) => isFreeGiftLocked(i));
      addStars(sum, `Массовая продажа (${count} шт.)`);
      playSound('coin');
      haptic('success');
      showToast(`Продано ${count} подарков за +${sum.toLocaleString('ru-RU')} ★`);
      renderInventory(root, onOpenCases, onOpenUpgrade);
    };
  }

  root.querySelectorAll('.inv-sell').forEach((btn) => {
    btn.onclick = () => {
      const item = s.inventory.find((i) => i.uid === btn.dataset.uid);
      if (!item || isFreeGiftLocked(item)) {
        showToast(`Сначала пригласите ${getRequiredRefs()} друзей для разблокировки приза`, 'error');
        return;
      }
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
      const item = s.inventory.find((i) => i.uid === btn.dataset.uid);
      if (isFreeGiftLocked(item)) {
        showToast(`Сначала пригласите ${getRequiredRefs()} друзей для разблокировки приза`, 'error');
        return;
      }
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

export function renderEarn(root, onNavigateTab = null) {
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
      ${onNavigateTab ? '<button type="button" class="back-pill-btn" id="earn-leaders-btn" style="font-size:12px;padding:6px 12px">🏆 Бонусы и Топ</button>' : ''}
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
      <div class="row-between" style="margin-bottom:6px">
        <strong class="inline-flex-ic">${UI_ICONS.users} Реферальная программа</strong>
        <span class="ref-prog-pill">${getQualifiedRefCount()} / ${getRequiredRefs()}</span>
      </div>
      <div class="muted" style="margin-bottom:10px">
        Пригласите <strong>${getRequiredRefs()} друзей</strong> по вашей ссылке (каждый должен открыть бесплатный кейс и также пригласить ${getRequiredRefs()} друзей) — это откроет вывод бесплатных призов! Также получайте 10% с пополнений друзей.
      </div>
      <div class="ref-prog-bar" style="margin-bottom:10px">
        <div class="ref-prog-fill" style="width:${Math.min(100, Math.round((getQualifiedRefCount() / Math.max(1, getRequiredRefs())) * 100))}%"></div>
      </div>
      <div class="bet-amount-box" style="justify-content:space-between;padding:10px 12px;margin:0 0 8px">
        <span style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${getReferralLink()}</span>
        <button type="button" class="hub-banner-cta" id="copy-ref-btn">Копировать</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <a class="btn-rubup-primary" href="https://t.me/share/url?url=${encodeURIComponent(getReferralLink())}&text=${encodeURIComponent('Забирай бесплатный подарок Telegram в GIFT MONEY!')}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:12.5px;padding:10px">Поделиться в TG</a>
        <button type="button" class="ref-demo-btn" id="earn-demo-ref-btn" ${getQualifiedRefCount() >= getRequiredRefs() ? 'disabled' : ''}>${getQualifiedRefCount() >= getRequiredRefs() ? `✓ ${getRequiredRefs()}/${getRequiredRefs()} выполнено` : '+1 друг (демо-тест)'}</button>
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

  const earnLeadBtn = root.querySelector('#earn-leaders-btn');
  if (earnLeadBtn && onNavigateTab) {
    earnLeadBtn.onclick = () => {
      playSound('click');
      onNavigateTab('leaders');
    };
  }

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
    renderEarn(root, onNavigateTab);
  };

  const earnDemoRef = root.querySelector('#earn-demo-ref-btn');
  if (earnDemoRef) {
    earnDemoRef.onclick = () => {
      if (!addDemoQualifiedReferral()) return;
      playSound('gem');
      haptic('success');
      const nextCount = getQualifiedRefCount();
      showToast(nextCount >= getRequiredRefs() ? `${getRequiredRefs()}/${getRequiredRefs()} друзей выполнено! Вывод открыт 🎉` : `Демо-друг засчитан (${nextCount}/${getRequiredRefs()})`);
      renderEarn(root, onNavigateTab);
    };
  }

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
      renderEarn(root, onNavigateTab);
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

export function renderProfile(root, onNavigateTab = null) {
  const s = getState();
  root.innerHTML = `
    <div class="section-header">
      <div class="section-title">Профиль</div>
      ${onNavigateTab ? '<button type="button" class="back-pill-btn" id="prof-leaders-btn" style="font-size:12px;padding:6px 12px">🏆 Топ и VIP</button>' : ''}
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

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">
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

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">
      <button type="button" class="btn-rubup-primary" id="prof-dep-btn">+ Пополнить</button>
      <button type="button" class="btn-secondary prof-wd-highlight" id="prof-wd-btn">↑ Вывести</button>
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

  const profLeadBtn = root.querySelector('#prof-leaders-btn');
  if (profLeadBtn && onNavigateTab) {
    profLeadBtn.onclick = () => {
      playSound('click');
      onNavigateTab('leaders');
    };
  }

  root.querySelector('#prof-dep-btn').onclick = () => {
    playSound('click');
    openCashierModal('deposit', () => renderProfile(root, onNavigateTab));
  };

  root.querySelector('#prof-wd-btn').onclick = () => {
    playSound('click');
    openCashierModal('withdraw', () => renderProfile(root, onNavigateTab));
  };

  root.querySelectorAll('.prof-htab').forEach((btn) => {
    btn.onclick = () => {
      profileHistTab = btn.dataset.ht;
      playSound('click');
      renderProfile(root, onNavigateTab);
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
      renderProfile(root, onNavigateTab);
    } else {
      showToast('Неверный промокод (попробуйте GIFTMONEY)', 'error');
    }
  };

  root.querySelector('#prof-reset-btn').onclick = () => {
    resetDemoState();
    renderProfile(root, onNavigateTab);
  };
}

/* ===========================
   UNIFIED CASHIER (DEPOSIT & WITHDRAW)
   =========================== */
export function openCashierModal(initialTab = 'deposit', onDone = null) {
  const modalRoot = document.getElementById('modal-root');
  let mode = initialTab === 'withdraw' ? 'withdraw' : 'deposit';
  let depTab = 'stars';
  let wdMethod = 'stars'; // stars | ton | gift
  let wdAmt = 100;
  let selectedGiftUid = null;

  const render = () => {
    const s = getState();
    const nftItems = s.inventory.filter((item) => !getGiftById(item.giftId).isStars);
    if (!selectedGiftUid && nftItems.length > 0) selectedGiftUid = nftItems[0].uid;
    if (selectedGiftUid && !nftItems.some((i) => i.uid === selectedGiftUid)) {
      selectedGiftUid = nftItems[0]?.uid || null;
    }

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="dep-backdrop">
        <div class="modal-sheet">
          <div class="row-between" style="margin-bottom:10px">
            <div>
              <strong style="font-size:18px">Касса GIFT MONEY</strong>
              <div class="muted" style="font-size:11.5px">Баланс: <strong class="text-gold">${s.stars.toLocaleString('ru-RU')} ★</strong></div>
            </div>
            <button type="button" class="back-pill-btn" id="dep-close">✕</button>
          </div>

          <div class="pill-tabs" style="margin-bottom:12px">
            <button type="button" class="pill-tab cash-mode-tab ${mode === 'deposit' ? 'active' : ''}" data-m="deposit">Пополнить</button>
            <button type="button" class="pill-tab cash-mode-tab ${mode === 'withdraw' ? 'active' : ''}" data-m="withdraw">Вывести</button>
          </div>

          ${
            mode === 'deposit'
              ? `
                <div class="pill-tabs">
                  <button type="button" class="pill-tab dep-sub-tab inline-flex-ic ${depTab === 'stars' ? 'active' : ''}" data-t="stars">${UI_ICONS.star} Stars</button>
                  <button type="button" class="pill-tab dep-sub-tab inline-flex-ic ${depTab === 'ton' ? 'active' : ''}" data-t="ton">${UI_ICONS.ton} TON</button>
                  <button type="button" class="pill-tab dep-sub-tab inline-flex-ic ${depTab === 'promo' ? 'active' : ''}" data-t="promo">${UI_ICONS.ticket} Промо</button>
                </div>

                ${
                  depTab === 'stars'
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
                    : depTab === 'ton'
                    ? `<div class="panel-card" style="text-align:center">
                        <div style="display:flex;justify-content:center;margin-bottom:8px;transform:scale(1.5)">${UI_ICONS.ton}</div>
                        <strong>${s.tonConnected ? `Подключен: ${s.tonAddress}` : 'Подключите TON-кошелек'}</strong>
                        <p class="muted" style="margin:6px 0 12px">1 TON = ${TON_RATE} ★ в системе GIFT MONEY</p>
                        <button type="button" class="btn-rubup-primary" id="dep-ton-action">
                          ${s.tonConnected ? `Пополнить 1 TON (+${TON_RATE} ★)` : 'Подключить TonConnect'}
                        </button>
                      </div>`
                    : `<div class="panel-card">
                        <div class="muted" style="margin-bottom:8px">Введите промокод (<strong class="text-lime">GIFTMONEY</strong>, <strong class="text-lime">START</strong>)</div>
                        <input type="text" id="dep-promo-in" placeholder="GIFTMONEY" style="width:100%;background:#0B0E1A;border:1px solid var(--border-subtle);border-radius:12px;padding:12px;margin-bottom:10px" />
                        <button type="button" class="btn-rubup-primary" id="dep-promo-go">Активировать (+100 ★)</button>
                      </div>`
                }
              `
              : `
                <div class="pill-tabs">
                  <button type="button" class="pill-tab wd-sub-tab inline-flex-ic ${wdMethod === 'stars' ? 'active' : ''}" data-w="stars">${UI_ICONS.star} Stars</button>
                  <button type="button" class="pill-tab wd-sub-tab inline-flex-ic ${wdMethod === 'ton' ? 'active' : ''}" data-w="ton">${UI_ICONS.ton} TON</button>
                  <button type="button" class="pill-tab wd-sub-tab inline-flex-ic ${wdMethod === 'gift' ? 'active' : ''}" data-w="gift">${UI_ICONS.gift} Подарки (${nftItems.length})</button>
                </div>

                ${
                  wdMethod === 'stars'
                    ? `<div class="panel-card" style="margin-bottom:0">
                        <label class="muted" style="display:block;font-size:11.5px;margin-bottom:5px">Telegram @username для зачисления Stars:</label>
                        <input type="text" id="cash-wd-user" value="@${escapeHtml(s.user.username)}" class="rubup-search-in" />

                        <label class="muted" style="display:block;font-size:11.5px;margin-bottom:5px">Сумма вывода (мин. 50 ★):</label>
                        <div class="rubup-bet-box" style="margin-bottom:8px">
                          <span class="text-gold">★</span>
                          <input type="number" min="50" max="${Math.max(50, s.stars)}" value="${Math.min(Math.max(50, s.stars), wdAmt)}" id="cash-wd-amt" />
                          <button type="button" class="bet-inline-chip wd-qpct" data-p="0.25">25%</button>
                          <button type="button" class="bet-inline-chip wd-qpct" data-p="0.5">50%</button>
                          <button type="button" class="bet-inline-chip wd-qpct" data-p="1">МАКС</button>
                        </div>
                        <div class="muted" style="font-size:11px;margin-bottom:10px">Комиссия 0% • Выплата в течение 1–3 минут на ваш Telegram-аккаунт.</div>
                        <button type="button" class="btn-rubup-primary" id="cash-wd-submit" ${s.stars < 50 ? 'disabled' : ''}>
                          ${s.stars < 50 ? 'Минимум для вывода 50 ★' : `Вывести ${Math.min(s.stars, Math.max(50, wdAmt)).toLocaleString('ru-RU')} ★`}
                        </button>
                      </div>`
                    : wdMethod === 'ton'
                    ? `<div class="panel-card" style="margin-bottom:0">
                        <label class="muted" style="display:block;font-size:11.5px;margin-bottom:5px">Адрес TON-кошелька (Tonkeeper / Wallet):</label>
                        <input type="text" id="cash-wd-ton-addr" value="${escapeHtml(s.tonAddress || 'UQDr9xK4mN8pLq2v...8fW2')}" placeholder="UQ..." class="rubup-search-in" />

                        <label class="muted" style="display:block;font-size:11.5px;margin-bottom:5px">Сколько ★ конвертировать (мин. ${TON_RATE} ★ = 1 TON):</label>
                        <div class="rubup-bet-box" style="margin-bottom:6px">
                          <span class="text-gold">★</span>
                          <input type="number" min="${TON_RATE}" max="${Math.max(TON_RATE, s.stars)}" value="${Math.max(TON_RATE, wdAmt)}" id="cash-wd-ton-amt" />
                          <button type="button" class="bet-inline-chip wd-ton-q" data-v="180">1 TON</button>
                          <button type="button" class="bet-inline-chip wd-ton-q" data-v="900">5 TON</button>
                          <button type="button" class="bet-inline-chip wd-ton-q" data-v="max">МАКС</button>
                        </div>
                        <div class="row-between" style="margin-bottom:10px;font-size:12.5px">
                          <span class="muted">Получите на кошелёк:</span>
                          <strong style="color:#38BDF8" id="cash-wd-ton-preview">${(Math.max(TON_RATE, wdAmt) / TON_RATE).toFixed(2)} TON</strong>
                        </div>
                        <button type="button" class="btn-rubup-primary" id="cash-wd-ton-submit" ${s.stars < TON_RATE ? 'disabled' : ''}>
                          ${s.stars < TON_RATE ? `Недостаточно ★ (мин. ${TON_RATE} ★)` : 'Вывести TON'}
                        </button>
                      </div>`
                    : `<div class="panel-card" style="margin-bottom:0">
                        ${
                          nftItems.length === 0
                            ? `<div style="text-align:center;padding:18px 8px">
                                <strong>Нет NFT-подарков в инвентаре</strong>
                                <div class="muted" style="margin-top:4px">Выбейте подарок в кейсах или Апгрейде — и выведите его прямо в Telegram!</div>
                              </div>`
                            : `
                              <div class="upg-items-grid" style="max-height:175px;margin-bottom:10px">
                                ${nftItems
                                  .map((item) => {
                                    const g = getGiftById(item.giftId);
                                    const locked = isFreeGiftLocked(item);
                                    return `
                                      <button type="button" class="upg-item-card cash-wd-gift ${item.uid === selectedGiftUid ? 'active' : ''}" data-uid="${item.uid}">
                                        ${locked ? `<span class="ref-lock-badge mini">🔒 ${getQualifiedRefCount()}/${getRequiredRefs()}</span>` : ''}
                                        ${giftSvg(g.id, 42)}
                                        <span class="upg-ic-name">${escapeHtml(g.name)}</span>
                                        <span class="text-gold inline-flex-ic" style="gap:2px;font-size:11px;font-weight:800">${tgStarSvg(10, `cg_${item.uid}`)}${g.stars}</span>
                                      </button>
                                    `;
                                  })
                                  .join('')}
                              </div>
                              <label class="muted" style="display:block;font-size:11.5px;margin-bottom:5px">Telegram @username получателя:</label>
                              <input type="text" id="cash-wd-gift-user" value="@${escapeHtml(s.user.username)}" class="rubup-search-in" />
                              <button type="button" class="btn-rubup-primary" id="cash-wd-gift-submit">Вывести выбранный NFT в TG</button>
                            `
                        }
                      </div>`
                }
              `
          }
        </div>
      </div>
    `;

    modalRoot.querySelector('#dep-close').onclick = closeModal;
    modalRoot.querySelector('#dep-backdrop').onclick = (e) => {
      if (e.target.id === 'dep-backdrop') closeModal();
    };

    modalRoot.querySelectorAll('.cash-mode-tab').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m;
        playSound('click');
        render();
      };
    });

    modalRoot.querySelectorAll('.dep-sub-tab').forEach((b) => {
      b.onclick = () => {
        depTab = b.dataset.t;
        playSound('click');
        render();
      };
    });

    modalRoot.querySelectorAll('.wd-sub-tab').forEach((b) => {
      b.onclick = () => {
        wdMethod = b.dataset.w;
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
                  if (onDone) onDone();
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
        if (onDone) onDone();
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
          addStars(TON_RATE, `Пополнение через TON (1 TON)`);
          playSound('coin');
          showToast(`Пополнено +${TON_RATE} ★ через TON!`);
          if (onDone) onDone();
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
          if (onDone) onDone();
          closeModal();
        } else {
          showToast('Неверный промокод', 'error');
        }
      };
    }

    // Withdraw Stars handlers
    const wdAmtIn = modalRoot.querySelector('#cash-wd-amt');
    if (wdAmtIn) {
      wdAmtIn.oninput = () => {
        wdAmt = Math.max(50, Math.floor(Number(wdAmtIn.value) || 50));
        const btn = modalRoot.querySelector('#cash-wd-submit');
        if (btn && getState().stars >= 50) {
          btn.textContent = `Вывести ${Math.min(getState().stars, wdAmt).toLocaleString('ru-RU')} ★`;
        }
      };
    }
    modalRoot.querySelectorAll('.wd-qpct').forEach((b) => {
      b.onclick = () => {
        const p = Number(b.dataset.p);
        wdAmt = Math.max(50, Math.floor(getState().stars * p));
        render();
      };
    });
    const wdSubmit = modalRoot.querySelector('#cash-wd-submit');
    if (wdSubmit) {
      wdSubmit.onclick = () => {
        const curStars = getState().stars;
        const amt = Math.min(curStars, Math.max(50, Math.floor(Number(modalRoot.querySelector('#cash-wd-amt')?.value) || wdAmt)));
        const user = modalRoot.querySelector('#cash-wd-user')?.value.trim();
        if (!user || user.length < 2) {
          showToast('Укажите корректный @username', 'error');
          return;
        }
        if (amt < 50 || curStars < amt) {
          showToast('Недостаточно Stars (минимум 50 ★)', 'error');
          return;
        }
        const req = addBalanceWithdrawal('stars', amt, user, `${amt} ★`);
        if (!req) return;
        playSound('win');
        haptic('success');
        showToast(`Заявка ${req.id} на вывод ${amt} ★ → @${req.username} создана!`);
        if (onDone) onDone();
        closeModal();
      };
    }

    // Withdraw TON handlers
    const tonAmtIn = modalRoot.querySelector('#cash-wd-ton-amt');
    if (tonAmtIn) {
      tonAmtIn.oninput = () => {
        wdAmt = Math.max(TON_RATE, Math.floor(Number(tonAmtIn.value) || TON_RATE));
        const prev = modalRoot.querySelector('#cash-wd-ton-preview');
        if (prev) prev.textContent = `${(wdAmt / TON_RATE).toFixed(2)} TON`;
      };
    }
    modalRoot.querySelectorAll('.wd-ton-q').forEach((b) => {
      b.onclick = () => {
        wdAmt = b.dataset.v === 'max' ? Math.max(TON_RATE, getState().stars) : Number(b.dataset.v);
        render();
      };
    });
    const wdTonSubmit = modalRoot.querySelector('#cash-wd-ton-submit');
    if (wdTonSubmit) {
      wdTonSubmit.onclick = () => {
        const curStars = getState().stars;
        const amt = Math.max(TON_RATE, Math.floor(Number(modalRoot.querySelector('#cash-wd-ton-amt')?.value) || wdAmt));
        const addr = modalRoot.querySelector('#cash-wd-ton-addr')?.value.trim();
        if (!addr || addr.length < 6) {
          showToast('Введите корректный адрес TON-кошелька', 'error');
          return;
        }
        if (curStars < amt) {
          showToast('Недостаточно Stars для вывода в TON', 'error');
          return;
        }
        const tonVal = (amt / TON_RATE).toFixed(2);
        const req = addBalanceWithdrawal('ton', amt, addr, `${tonVal} TON`);
        if (!req) return;
        playSound('win');
        haptic('success');
        showToast(`Заявка ${req.id} на вывод ${tonVal} TON создана!`);
        if (onDone) onDone();
        closeModal();
      };
    }

    // Withdraw NFT Gift handlers
    modalRoot.querySelectorAll('.cash-wd-gift').forEach((b) => {
      b.onclick = () => {
        selectedGiftUid = b.dataset.uid;
        playSound('click');
        render();
      };
    });
    const wdGiftSubmit = modalRoot.querySelector('#cash-wd-gift-submit');
    if (wdGiftSubmit) {
      wdGiftSubmit.onclick = () => {
        const item = getState().inventory.find((i) => i.uid === selectedGiftUid);
        if (!item) return;
        const gift = getGiftById(item.giftId);
        if (isFreeGiftLocked(item)) {
          showToast(`Пригласите ${getRequiredRefs()} друзей для вывода бесплатного приза`, 'error');
          openWithdrawModal(item, gift, () => {
            if (onDone) onDone();
          });
          return;
        }
        const user = modalRoot.querySelector('#cash-wd-gift-user')?.value.trim();
        if (!user || user.length < 2) {
          showToast('Укажите @username получателя', 'error');
          return;
        }
        const removed = removeGift(item.uid);
        if (!removed) return;
        const req = addWithdrawal(gift, user);
        playSound('win');
        haptic('success');
        showToast(`Заявка ${req.id} на вывод ${gift.name} → @${req.username} создана!`);
        if (onDone) onDone();
        closeModal();
      };
    }
  };

  render();
}

export function openInfoModal(topic = 'terms') {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const topics = {
    terms: {
      title: 'Пользовательское соглашение',
      body: 'GIFT MONEY — развлекательная платформа с мини-играми, кейсами NFT-подарков Telegram и спортивными прогнозами в внутриигровых звёздах ★. Участие доступно пользователям старше 18 лет.'
    },
    privacy: {
      title: 'Политика конфиденциальности',
      body: 'Приложение использует публичный профиль Telegram WebApp (ID, имя, юзернейм) для идентификации аккаунта, сохранения инвентаря и истории ставок. Привязка TON-кошелька осуществляется по вашему явному подтверждению.'
    },
    docs: {
      title: 'Правила и документы',
      body: 'Все вероятности выпадения в кейсах открыты и указаны в карточке каждого кейса (иконка ⓘ). Внутриигровые звёзды ★ и выигранные NFT-подарки доступны к обмену и выводу в разделе Кассы.'
    },
    fair: {
      title: 'Честная игра (Provably Fair)',
      body: 'Каждый раунд мини-игр и открытие кейса формируется с использованием криптографического SHA-256 хэша (Server Seed Hash + Client Seed + Nonce). Вы можете проверить и сменить свой Client Seed в окне «Fair» внутри любой игры.'
    },
    support: {
      title: 'Поддержка GIFT MONEY',
      body: 'Если возникли вопросы по пополнению Stars/TON, выводу подарков или работе мини-игр, напишите в официальную поддержку в Telegram — отвечаем 24/7.'
    }
  };
  const info = topics[topic] || topics.terms;
  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="info-backdrop">
      <div class="modal-sheet rubup-modal-card">
        <div class="modal-header">
          <div class="modal-title">${info.title}</div>
          <button type="button" class="back-pill-btn" id="info-close-btn">✕</button>
        </div>
        <p style="font-size:13.5px;line-height:1.55;color:#CBD5E1;margin:6px 0 14px">${info.body}</p>
        ${
          topic === 'support'
            ? '<a class="btn-rubup-primary" href="https://t.me/GiftMoneyDemoBot" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;margin-bottom:8px">Написать в Telegram-бот</a>'
            : ''
        }
        <button type="button" class="btn-secondary" id="info-ok-btn" style="width:100%">Понятно</button>
      </div>
    </div>
  `;
  const close = () => { modalRoot.innerHTML = ''; };
  modalRoot.querySelector('#info-close-btn').onclick = close;
  modalRoot.querySelector('#info-ok-btn').onclick = close;
  modalRoot.querySelector('#info-backdrop').onclick = (e) => {
    if (e.target.id === 'info-backdrop') close();
  };
}

export function openDepositModal() {
  openCashierModal('deposit');
}
