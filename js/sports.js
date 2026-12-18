import {
  getState,
  placeBet,
  addSportsBet,
  settleSportsBet,
  showToast,
  haptic
} from './state.js';
import { playSound } from './sound.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SPORT_ICONS = {
  all: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>`,
  football: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="12 7 16.5 10.3 14.8 15.5 9.2 15.5 7.5 10.3"/><path d="M12 7V3M16.5 10.3l4-1.3M14.8 15.5l2.6 3.6M9.2 15.5L6.6 19.1M7.5 10.3L3.5 9"/></svg>`,
  ufc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 11V7a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v4c0 4 2 7 6 7s6-3 6-7Z"/><path d="M8 18v3h8v-3"/></svg>`,
  cyber: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>`,
  basket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6c4 4 4 8.8 0 12.8M18.4 5.6c-4 4-4 8.8 0 12.8M3 12h18"/></svg>`,
  tennis: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M6 4.5c4 3 4 12 0 15M18 4.5c-4 3-4 12 0 15"/></svg>`
};

const INITIAL_MATCHES = [
  {
    id: 'm_ucl_1',
    sport: 'football',
    league: 'Лига Чемпионов УЕФА',
    live: true,
    minute: 64,
    timeLabel: '64′ • 2-й тайм',
    team1: 'Реал Мадрид',
    team2: 'Бавария',
    score1: 2,
    score2: 1,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.58 },
      { key: 'x', label: 'Х', odds: 3.95 },
      { key: 'p2', label: 'П2', odds: 5.40 },
      { key: 'tb', label: 'ТБ 3.5', odds: 1.92 }
    ]
  },
  {
    id: 'm_epl_2',
    sport: 'football',
    league: 'Англия • Премьер-лига',
    live: true,
    minute: 38,
    timeLabel: '38′ • 1-й тайм',
    team1: 'Арсенал',
    team2: 'Ливерпуль',
    score1: 1,
    score2: 1,
    markets: [
      { key: 'p1', label: 'П1', odds: 2.35 },
      { key: 'x', label: 'Х', odds: 3.20 },
      { key: 'p2', label: 'П2', odds: 2.85 },
      { key: 'tb', label: 'ТБ 2.5', odds: 1.65 }
    ]
  },
  {
    id: 'm_ufc_1',
    sport: 'ufc',
    league: 'UFC 314 • Главный бой',
    live: true,
    minute: 2,
    timeLabel: 'Раунд 2 • 03:14',
    team1: 'Ислам Махачев',
    team2: 'Арман Царукян',
    score1: 1,
    score2: 0,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.48 },
      { key: 'p2', label: 'П2', odds: 2.65 },
      { key: 'ko', label: 'Досрочно', odds: 2.15 }
    ]
  },
  {
    id: 'm_cs_1',
    sport: 'cyber',
    league: 'CS2 • PGL Major Playoff',
    live: true,
    minute: 18,
    timeLabel: 'Карта 2 • Mirage',
    team1: 'Team Spirit',
    team2: 'Natus Vincere',
    score1: 11,
    score2: 9,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.62 },
      { key: 'p2', label: 'П2', odds: 2.25 },
      { key: 'tb', label: 'ТБ 2.5 карт', odds: 1.88 }
    ]
  },
  {
    id: 'm_nba_1',
    sport: 'basket',
    league: 'NBA • Регулярный сезон',
    live: true,
    minute: 31,
    timeLabel: '3-я четв. • 05:22',
    team1: 'Лейкерс',
    team2: 'Селтикс',
    score1: 78,
    score2: 81,
    markets: [
      { key: 'p1', label: 'П1', odds: 2.18 },
      { key: 'p2', label: 'П2', odds: 1.72 },
      { key: 'tb', label: 'ТБ 224.5', odds: 1.90 }
    ]
  },
  {
    id: 'm_ten_1',
    sport: 'tennis',
    league: 'ATP 1000 • Полуфинал',
    live: true,
    minute: 2,
    timeLabel: '2-й сет • 4:3',
    team1: 'Янник Синнер',
    team2: 'Карлос Алькарас',
    score1: 1,
    score2: 0,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.52 },
      { key: 'p2', label: 'П2', odds: 2.48 }
    ]
  },
  {
    id: 'm_ucl_3',
    sport: 'football',
    league: 'Лига Чемпионов УЕФА',
    live: false,
    minute: 0,
    timeLabel: 'Сегодня • 23:00',
    team1: 'Барселона',
    team2: 'ПСЖ',
    score1: null,
    score2: null,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.95 },
      { key: 'x', label: 'Х', odds: 3.70 },
      { key: 'p2', label: 'П2', odds: 3.60 },
      { key: 'tb', label: 'ТБ 2.5', odds: 1.62 }
    ]
  },
  {
    id: 'm_rpl_1',
    sport: 'football',
    league: 'Россия • Премьер-лига',
    live: false,
    minute: 0,
    timeLabel: 'Завтра • 19:30',
    team1: 'Зенит',
    team2: 'Спартак Москва',
    score1: null,
    score2: null,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.78 },
      { key: 'x', label: 'Х', odds: 3.65 },
      { key: 'p2', label: 'П2', odds: 4.50 },
      { key: 'tb', label: 'ТБ 2.5', odds: 1.85 }
    ]
  },
  {
    id: 'm_ufc_2',
    sport: 'ufc',
    league: 'UFC Fight Night • Co-Main',
    live: false,
    minute: 0,
    timeLabel: 'Вс • 05:00',
    team1: 'Пётр Ян',
    team2: 'Шон О’Мэлли',
    score1: null,
    score2: null,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.82 },
      { key: 'p2', label: 'П2', odds: 1.98 },
      { key: 'ko', label: 'Полный бой', odds: 1.74 }
    ]
  },
  {
    id: 'm_dota_1',
    sport: 'cyber',
    league: 'Dota 2 • DreamLeague S25',
    live: false,
    minute: 0,
    timeLabel: 'Сегодня • 20:00',
    team1: 'BetBoom Team',
    team2: 'Team Liquid',
    score1: null,
    score2: null,
    markets: [
      { key: 'p1', label: 'П1', odds: 2.05 },
      { key: 'p2', label: 'П2', odds: 1.76 },
      { key: 'tb', label: 'ТБ 2.5 карт', odds: 1.95 }
    ]
  },
  {
    id: 'm_nba_2',
    sport: 'basket',
    league: 'NBA • Западная конференция',
    live: false,
    minute: 0,
    timeLabel: 'Завтра • 04:00',
    team1: 'Денвер Наггетс',
    team2: 'Оклахома-Сити',
    score1: null,
    score2: null,
    markets: [
      { key: 'p1', label: 'П1', odds: 1.88 },
      { key: 'p2', label: 'П2', odds: 1.92 }
    ]
  },
  {
    id: 'm_ten_2',
    sport: 'tennis',
    league: 'ATP 500 • Финал',
    live: false,
    minute: 0,
    timeLabel: 'Завтра • 16:00',
    team1: 'Даниил Медведев',
    team2: 'Александр Зверев',
    score1: null,
    score2: null,
    markets: [
      { key: 'p1', label: 'П1', odds: 2.12 },
      { key: 'p2', label: 'П2', odds: 1.72 }
    ]
  }
];

let matches = INITIAL_MATCHES.map((m) => ({ ...m }));
let activeSubTab = 'events'; // events | mybets
let sportFilter = 'all';
let searchQuery = '';
let couponLegs = []; // [{ matchId, matchTitle, league, key, label, odds }]
let stake = 50;
let sportsTimer = null;

export function cleanupSports() {
  if (sportsTimer) {
    clearInterval(sportsTimer);
    sportsTimer = null;
  }
}

function getWinProbabilityFromOdds(totalOdds) {
  // Realistic sportsbook margin ~92% implied return
  return Math.min(0.88, Math.max(0.08, 0.92 / Math.max(1.05, totalOdds)));
}

function settleNow(coupon) {
  const won = Math.random() < getWinProbabilityFromOdds(coupon.totalOdds);
  const settled = settleSportsBet(coupon.id, won);
  if (!settled) return;
  if (won) {
    playSound(settled.potentialWin >= settled.stake * 3 ? 'bigwin' : 'win');
    haptic('success');
    showToast(`Ставка сыграла! Выигрыш +${settled.potentialWin.toLocaleString('ru-RU')} ★`);
  } else {
    playSound('lose');
    haptic('error');
    showToast(`Купон #${settled.id.slice(-4)} не зашёл`, 'error');
  }
}

export function renderSports(root) {
  cleanupSports();

  const render = () => {
    const s = getState();
    const activeBetsCount = s.sportsBets.filter((b) => b.status === 'active').length;
    const totalOdds = couponLegs.length
      ? Number(couponLegs.reduce((acc, l) => acc * l.odds, 1).toFixed(2))
      : 0;
    const potentialWin = Math.round(stake * totalOdds);

    const filteredMatches = matches.filter((m) => {
      if (sportFilter === 'live' && !m.live) return false;
      if (sportFilter !== 'all' && sportFilter !== 'live' && m.sport !== sportFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          m.team1.toLowerCase().includes(q) ||
          m.team2.toLowerCase().includes(q) ||
          m.league.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const categories = [
      { id: 'all', label: 'Все', icon: SPORT_ICONS.all },
      { id: 'live', label: 'Live', icon: null, isLive: true },
      { id: 'football', label: 'Футбол', icon: SPORT_ICONS.football },
      { id: 'ufc', label: 'UFC / MMA', icon: SPORT_ICONS.ufc },
      { id: 'cyber', label: 'Киберспорт', icon: SPORT_ICONS.cyber },
      { id: 'basket', label: 'Баскетбол', icon: SPORT_ICONS.basket },
      { id: 'tennis', label: 'Теннис', icon: SPORT_ICONS.tennis }
    ];

    root.innerHTML = `
      <div id="sports-view-marker">
        <div class="section-header" style="margin-bottom:10px">
          <div class="section-title inline-flex-ic">
            <span class="sports-title-dot"></span>
            Ставки на спорт
            <span class="sports-demo-pill" title="Коэффициенты и счёт симулируются в демо-режиме">Демо</span>
          </div>
          <div class="pill-tabs" style="margin-bottom:0">
            <button type="button" class="pill-tab sp-main-tab ${activeSubTab === 'events' ? 'active' : ''}" data-st="events">Линия и Live</button>
            <button type="button" class="pill-tab sp-main-tab ${activeSubTab === 'mybets' ? 'active' : ''}" data-st="mybets">
              Мои ставки ${activeBetsCount > 0 ? `<span class="sp-count-badge">${activeBetsCount}</span>` : `(${s.sportsBets.length})`}
            </button>
          </div>
        </div>

        ${
          activeSubTab === 'events'
            ? `
          <div class="cases-rubup-toolbar" style="margin-bottom:10px">
            <div class="cases-search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input type="text" id="sp-search-in" placeholder="Поиск команды, бойца или турнира..." value="${escapeHtml(searchQuery)}" />
            </div>
            ${
              couponLegs.length > 0
                ? `<button type="button" class="cases-tool-btn pvp" id="sp-scroll-coupon">Купон (${couponLegs.length}) • ${totalOdds.toFixed(2)}×</button>`
                : ''
            }
          </div>

          <div class="cases-tag-row" style="margin-bottom:12px">
            ${categories
              .map(
                (c) => `
              <button type="button" class="cases-tag-pill sp-cat-btn ${sportFilter === c.id ? 'active' : ''}" data-sc="${c.id}">
                ${c.isLive ? '<span class="live-dot"></span>' : `<span class="sp-cat-svg">${c.icon}</span>`}
                <span>${c.label}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="sports-2col">
            <div class="sports-matches-col">
              ${
                filteredMatches.length === 0
                  ? `<div class="panel-card" style="text-align:center;padding:28px">
                      <strong>Матчи не найдены</strong>
                      <div class="muted" style="margin-top:4px">Выберите другую категорию или очистите поиск</div>
                    </div>`
                  : filteredMatches
                      .map((m) => {
                        const selectedForMatch = couponLegs.find((l) => l.matchId === m.id);
                        return `
                          <div class="sport-match-card ${m.live ? 'is-live' : ''}">
                            <div class="sport-match-head">
                              <span class="sport-league">${escapeHtml(m.league)}</span>
                              <span class="sport-time-badge ${m.live ? 'live' : ''}">
                                ${m.live ? '<span class="live-dot"></span>' : ''}
                                ${escapeHtml(m.timeLabel)}
                              </span>
                            </div>

                            <div class="sport-teams-row">
                              <div class="sport-teams-names">
                                <div class="sport-team-line">${escapeHtml(m.team1)}</div>
                                <div class="sport-team-line">${escapeHtml(m.team2)}</div>
                              </div>
                              ${
                                m.live && m.score1 !== null
                                  ? `<div class="sport-score-box">
                                      <span>${m.score1}</span>
                                      <span>${m.score2}</span>
                                    </div>`
                                  : `<div class="sport-vs-tag">VS</div>`
                              }
                            </div>

                            <div class="sport-odds-row" style="grid-template-columns:repeat(${m.markets.length}, 1fr)">
                              ${m.markets
                                .map((mk) => {
                                  const isSel = selectedForMatch && selectedForMatch.key === mk.key;
                                  return `
                                    <button type="button" class="sport-odd-btn ${isSel ? 'active' : ''}"
                                      data-mid="${m.id}" data-key="${mk.key}" data-label="${escapeHtml(mk.label)}" data-odds="${mk.odds}">
                                      <span class="odd-lbl">${escapeHtml(mk.label)}</span>
                                      <strong class="odd-val">${mk.odds.toFixed(2)}</strong>
                                    </button>
                                  `;
                                })
                                .join('')}
                            </div>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>

            <aside class="sports-coupon-col" id="sp-coupon-panel">
              <div class="bet-amount-card sports-coupon-card">
                <div class="row-between" style="margin-bottom:8px">
                  <strong style="font-size:15px">
                    Купон ${couponLegs.length > 1 ? '• Экспресс' : couponLegs.length === 1 ? '• Ординар' : ''}
                  </strong>
                  ${
                    couponLegs.length > 0
                      ? `<button type="button" class="muted" id="sp-clear-coupon" style="font-size:11.5px;text-decoration:underline;cursor:pointer">Очистить</button>`
                      : ''
                  }
                </div>

                ${
                  couponLegs.length === 0
                    ? `<div class="coupon-empty-box">
                        <strong>Выберите исход в матче</strong>
                        <span class="muted">Нажмите на коэффициент П1, Х, П2 или ТБ, чтобы добавить событие в купон.</span>
                      </div>`
                    : `
                      <div class="coupon-legs-list">
                        ${couponLegs
                          .map(
                            (l) => `
                          <div class="coupon-leg-item">
                            <div class="row-between">
                              <span class="muted" style="font-size:10.5px">${escapeHtml(l.league)}</span>
                              <button type="button" class="coupon-leg-del" data-mid="${l.matchId}" aria-label="Удалить">✕</button>
                            </div>
                            <div style="font-weight:700;font-size:12.5px;margin:2px 0">${escapeHtml(l.matchTitle)}</div>
                            <div class="row-between">
                              <span class="text-gold" style="font-size:12px;font-weight:700">Исход: ${escapeHtml(l.label)}</span>
                              <strong style="color:#818CF8;font-size:13px">${l.odds.toFixed(2)}×</strong>
                            </div>
                          </div>
                        `
                          )
                          .join('')}
                      </div>

                      <div class="coupon-summary-box">
                        <div class="row-between">
                          <span class="muted">Общий коэффициент</span>
                          <strong style="color:#818CF8;font-size:15px">${totalOdds.toFixed(2)}×</strong>
                        </div>
                      </div>

                      <div style="margin-top:8px">
                        <div class="muted" style="font-size:11px;margin-bottom:4px">Сумма ставки</div>
                        <div class="rubup-bet-box">
                          <span class="text-gold">★</span>
                          <input type="number" min="1" max="50000" value="${stake}" id="sp-stake-in" />
                          <button type="button" class="bet-inline-chip" id="sp-half">1/2</button>
                          <button type="button" class="bet-inline-chip" id="sp-dbl">2×</button>
                          <button type="button" class="bet-inline-chip" id="sp-max">МАКС</button>
                        </div>
                        <div class="bet-quick-row" style="margin-top:6px;margin-bottom:8px">
                          ${[25, 50, 100, 250]
                            .map((q) => `<button type="button" class="quick-bet-btn sp-qbet ${stake === q ? 'active' : ''}" data-q="${q}">${q} ★</button>`)
                            .join('')}
                        </div>
                      </div>

                      <div class="row-between" style="margin-bottom:10px;font-size:13px">
                        <span class="muted">Возможный выигрыш</span>
                        <strong class="text-lime" id="sp-pot-win" style="font-size:16px">+${potentialWin.toLocaleString('ru-RU')} ★</strong>
                      </div>

                      <button type="button" class="btn-rubup-primary" id="sp-place-btn">
                        Поставить ${stake} ★ (→ ${potentialWin.toLocaleString('ru-RU')} ★)
                      </button>
                    `
                }
              </div>
            </aside>
          </div>
        `
            : `
          <div class="panel-card">
            ${
              s.sportsBets.length === 0
                ? `<div style="text-align:center;padding:28px 12px">
                    <strong>У вас пока нет спортивных ставок</strong>
                    <p class="muted" style="margin:6px 0 14px">Выберите матч в разделе «Линия и Live» и соберите ординар или экспресс.</p>
                    <button type="button" class="btn-rubup-primary" id="sp-go-line" style="max-width:240px">К матчам</button>
                  </div>`
                : `<div class="participants-list" style="margin-top:0">
                    ${s.sportsBets
                      .map((c) => {
                        const secLeft = Math.max(0, Math.ceil(((c.settlesAt || 0) - Date.now()) / 1000));
                        const badge =
                          c.status === 'won'
                            ? `<span class="sp-bet-status won">Выигрыш +${c.potentialWin.toLocaleString('ru-RU')} ★</span>`
                            : c.status === 'lost'
                            ? `<span class="sp-bet-status lost">Проигрыш</span>`
                            : `<span class="sp-bet-status active">В игре • ${secLeft}с</span>`;
                        return `
                          <div class="sport-coupon-history-card">
                            <div class="row-between" style="margin-bottom:6px">
                              <strong>${c.type} • ${c.totalOdds.toFixed(2)}×</strong>
                              ${badge}
                            </div>
                            <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:8px">
                              ${c.legs
                                .map(
                                  (l) => `
                                <div class="row-between" style="font-size:12px">
                                  <span>${escapeHtml(l.matchTitle)} — <strong class="text-gold">${escapeHtml(l.label)}</strong></span>
                                  <span class="muted">${l.odds.toFixed(2)}×</span>
                                </div>
                              `
                                )
                                .join('')}
                            </div>
                            <div class="row-between" style="font-size:12px">
                              <span class="muted">Ставка: <strong class="text-gold">${c.stake} ★</strong> • ${
                                c.status === 'won'
                                  ? `Выплата: <strong class="text-lime">+${c.potentialWin.toLocaleString('ru-RU')} ★</strong>`
                                  : c.status === 'lost'
                                  ? `Выплата: <strong style="color:#F87171">0 ★</strong>`
                                  : `Потенц. выплата: <strong>${Math.round(c.stake * c.totalOdds).toLocaleString('ru-RU')} ★</strong>`
                              }</span>
                              ${
                                c.status === 'active'
                                  ? `<button type="button" class="hub-banner-cta sp-settle-now" data-bid="${c.id}">Рассчитать</button>`
                                  : ''
                              }
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </div>
        `
        }
      </div>
    `;

    root.querySelectorAll('.sp-main-tab').forEach((b) => {
      b.onclick = () => {
        activeSubTab = b.dataset.st;
        playSound('click');
        render();
      };
    });

    const searchIn = root.querySelector('#sp-search-in');
    if (searchIn) {
      searchIn.oninput = () => {
        searchQuery = searchIn.value;
        render();
        const next = root.querySelector('#sp-search-in');
        if (next) {
          next.focus();
          next.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      };
    }

    const scrollBtn = root.querySelector('#sp-scroll-coupon');
    if (scrollBtn) {
      scrollBtn.onclick = () => {
        root.querySelector('#sp-coupon-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
    }

    root.querySelectorAll('.sp-cat-btn').forEach((b) => {
      b.onclick = () => {
        sportFilter = b.dataset.sc;
        playSound('click');
        render();
      };
    });

    root.querySelectorAll('.sport-odd-btn').forEach((btn) => {
      btn.onclick = () => {
        const mid = btn.dataset.mid;
        const key = btn.dataset.key;
        const m = matches.find((x) => x.id === mid);
        if (!m) return;
        const existingIdx = couponLegs.findIndex((l) => l.matchId === mid);
        if (existingIdx !== -1 && couponLegs[existingIdx].key === key) {
          couponLegs.splice(existingIdx, 1);
        } else {
          const leg = {
            matchId: mid,
            matchTitle: `${m.team1} — ${m.team2}`,
            league: m.league,
            key,
            label: btn.dataset.label,
            odds: Number(btn.dataset.odds)
          };
          if (existingIdx !== -1) couponLegs[existingIdx] = leg;
          else couponLegs.push(leg);
        }
        playSound('click');
        haptic('light');
        render();
      };
    });

    const clearBtn = root.querySelector('#sp-clear-coupon');
    if (clearBtn) {
      clearBtn.onclick = () => {
        couponLegs = [];
        playSound('click');
        render();
      };
    }

    root.querySelectorAll('.coupon-leg-del').forEach((b) => {
      b.onclick = () => {
        couponLegs = couponLegs.filter((l) => l.matchId !== b.dataset.mid);
        playSound('click');
        render();
      };
    });

    const stakeIn = root.querySelector('#sp-stake-in');
    if (stakeIn) {
      stakeIn.oninput = () => {
        stake = Math.max(1, Math.floor(Number(stakeIn.value) || 1));
        const liveOdds = couponLegs.length
          ? Number(couponLegs.reduce((acc, l) => acc * l.odds, 1).toFixed(2))
          : 0;
        const pot = Math.round(stake * liveOdds);
        const potEl = root.querySelector('#sp-pot-win');
        if (potEl) potEl.textContent = `+${pot.toLocaleString('ru-RU')} ★`;
        const pEl = root.querySelector('#sp-place-btn');
        if (pEl) pEl.textContent = `Поставить ${stake} ★ (→ ${pot.toLocaleString('ru-RU')} ★)`;
      };
    }

    const halfBtn = root.querySelector('#sp-half');
    if (halfBtn) {
      halfBtn.onclick = () => {
        stake = Math.max(1, Math.floor(stake / 2));
        render();
      };
    }
    const dblBtn = root.querySelector('#sp-dbl');
    if (dblBtn) {
      dblBtn.onclick = () => {
        stake = Math.min(50000, stake * 2);
        render();
      };
    }
    const maxBtn = root.querySelector('#sp-max');
    if (maxBtn) {
      maxBtn.onclick = () => {
        stake = Math.max(1, getState().stars);
        render();
      };
    }

    root.querySelectorAll('.sp-qbet').forEach((b) => {
      b.onclick = () => {
        stake = Number(b.dataset.q);
        playSound('click');
        render();
      };
    });

    const placeBtn = root.querySelector('#sp-place-btn');
    if (placeBtn) {
      placeBtn.onclick = () => {
        if (couponLegs.length === 0) return;
        const stakeEl = root.querySelector('#sp-stake-in');
        if (stakeEl) {
          stake = Math.max(1, Math.floor(Number(stakeEl.value) || stake));
        }
        const liveOdds = Number(couponLegs.reduce((acc, l) => acc * l.odds, 1).toFixed(2));
        const livePotentialWin = Math.round(stake * liveOdds);
        const res = placeBet(stake, couponLegs.length > 1 ? 'Спорт (Экспресс)' : 'Спорт (Ординар)');
        if (!res.ok) return;
        const coupon = {
          id: `sp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          type: couponLegs.length > 1 ? `Экспресс (${couponLegs.length})` : 'Ординар',
          legs: couponLegs.map((l) => ({ ...l })),
          totalOdds: liveOdds,
          stake,
          potentialWin: livePotentialWin,
          status: 'active',
          createdAt: Date.now(),
          settlesAt: Date.now() + 18000
        };
        addSportsBet(coupon);
        couponLegs = [];
        activeSubTab = 'mybets';
        playSound('coin');
        haptic('success');
        showToast(`Купон принят! Коэфф. ${coupon.totalOdds.toFixed(2)}×`);
        render();
      };
    }

    const goLineBtn = root.querySelector('#sp-go-line');
    if (goLineBtn) {
      goLineBtn.onclick = () => {
        activeSubTab = 'events';
        render();
      };
    }

    root.querySelectorAll('.sp-settle-now').forEach((b) => {
      b.onclick = () => {
        const coupon = getState().sportsBets.find((x) => x.id === b.dataset.bid);
        if (!coupon) return;
        settleNow(coupon);
        render();
      };
    });
  };

  render();

  sportsTimer = setInterval(() => {
    if (!document.getElementById('sports-view-marker')) {
      cleanupSports();
      return;
    }
    const s = getState();
    let changed = false;
    s.sportsBets.forEach((c) => {
      if (c.status === 'active' && Date.now() >= (c.settlesAt || 0)) {
        settleNow(c);
        changed = true;
      }
    });

    // Dynamic live match clocks, scores & slight odds movement (demo simulation)
    if (activeSubTab === 'events') {
      matches.forEach((m) => {
        if (!m.live) return;
        if (m.sport === 'football' && Math.random() < 0.45) {
          if (m.minute < 90) {
            m.minute += 1;
            m.timeLabel = `${m.minute}′ • ${m.minute <= 45 ? '1-й тайм' : '2-й тайм'}`;
            changed = true;
          }
          if (Math.random() < 0.09) {
            if (Math.random() < 0.52) m.score1 += 1;
            else m.score2 += 1;
            changed = true;
          }
        } else if (m.sport === 'basket' && Math.random() < 0.55) {
          if (Math.random() < 0.5) m.score1 += Math.random() < 0.3 ? 3 : 2;
          else m.score2 += Math.random() < 0.3 ? 3 : 2;
          m.minute = Math.min(48, (m.minute || 31) + 1);
          const q = Math.min(4, Math.floor(m.minute / 12) + 1);
          const sec = String(Math.floor(Math.random() * 59)).padStart(2, '0');
          m.timeLabel = `${q}-я четв. • ${String(12 - (m.minute % 12)).padStart(2, '0')}:${sec}`;
          changed = true;
        } else if (m.sport === 'cyber' && Math.random() < 0.3) {
          if (m.score1 < 13 && m.score2 < 13) {
            if (Math.random() < 0.5) m.score1 += 1;
            else m.score2 += 1;
            changed = true;
          }
        } else if (m.sport === 'ufc' && Math.random() < 0.35) {
          const r = Math.min(5, Math.max(1, m.minute || 2));
          const min = Math.floor(Math.random() * 4);
          const sec = String(Math.floor(Math.random() * 59)).padStart(2, '0');
          m.timeLabel = `Раунд ${r} • 0${min}:${sec}`;
          changed = true;
        }
        // Subtle live odds tick
        if (Math.random() < 0.25 && m.markets && m.markets.length) {
          const mk = m.markets[Math.floor(Math.random() * m.markets.length)];
          const delta = (Math.random() - 0.5) * 0.08;
          mk.odds = Number(Math.max(1.12, Math.min(9.5, mk.odds + delta)).toFixed(2));
          changed = true;
        }
      });
    }

    if (changed || (activeSubTab === 'mybets' && s.sportsBets.some((b) => b.status === 'active'))) {
      render();
    }
  }, 2000);
}
