import {
  getState,
  placeBet,
  addSportsBet,
  settleSportsBet,
  showToast,
  haptic
} from './state.js?v=20261220g';
import { playSound } from './sound.js?v=20261220g';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SPORT_META = {
  all: { label: 'Все', accent: '#6366F1' },
  live: { label: 'Live', accent: '#22C55E', isLive: true },
  football: { label: 'Футбол', accent: '#10B981' },
  basket: { label: 'Баскетбол', accent: '#F59E0B' },
  hockey: { label: 'Хоккей', accent: '#38BDF8' },
  ufc: { label: 'UFC / MMA', accent: '#EF4444' },
  cyber: { label: 'Киберспорт', accent: '#A855F7' }
};

const SPORT_ICONS = {
  all: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>`,
  football: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="12 7 16.5 10.3 14.8 15.5 9.2 15.5 7.5 10.3"/><path d="M12 7V3M16.5 10.3l4-1.3M14.8 15.5l2.6 3.6M9.2 15.5L6.6 19.1M7.5 10.3L3.5 9"/></svg>`,
  basket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6c4 4 4 8.8 0 12.8M18.4 5.6c-4 4-4 8.8 0 12.8M3 12h18"/></svg>`,
  hockey: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5l11 11a2 2 0 0 0 1.4.6H20v3h-3.6a5 5 0 0 1-3.5-1.5L2 7"/><circle cx="7" cy="18" r="2.2"/></svg>`,
  ufc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 11V7a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v4c0 4 2 7 6 7s6-3 6-7Z"/><path d="M8 18v3h8v-3"/></svg>`,
  cyber: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>`
};

// Popular clubs / teams Russian localization
const TEAM_RU = {
  'Arsenal': 'Арсенал',
  'Liverpool': 'Ливерпуль',
  'Manchester City': 'Манчестер Сити',
  'Man City': 'Ман Сити',
  'Manchester United': 'Манчестер Юнайтед',
  'Man United': 'Ман Юнайтед',
  'Chelsea': 'Челси',
  'Tottenham': 'Тоттенхэм',
  'Tottenham Hotspur': 'Тоттенхэм',
  'Newcastle': 'Ньюкасл',
  'Newcastle United': 'Ньюкасл',
  'Aston Villa': 'Астон Вилла',
  'Brighton': 'Брайтон',
  'Brighton & Hove Albion': 'Брайтон',
  'West Ham': 'Вест Хэм',
  'West Ham United': 'Вест Хэм',
  'Ipswich': 'Ипсвич',
  'Ipswich Town': 'Ипсвич',
  'Fulham': 'Фулхэм',
  'Everton': 'Эвертон',
  'Brentford': 'Брентфорд',
  'Bournemouth': 'Борнмут',
  'Crystal Palace': 'Кристал Пэлас',
  'Wolves': 'Вулверхэмптон',
  'Wolverhampton Wanderers': 'Вулверхэмптон',
  'Nottingham Forest': 'Ноттингем Форест',
  'Leicester': 'Лестер',
  'Leicester City': 'Лестер',
  'Southampton': 'Саутгемптон',
  'Real Madrid': 'Реал Мадрид',
  'Barcelona': 'Барселона',
  'Atletico Madrid': 'Атлетико Мадрид',
  'Atlético Madrid': 'Атлетико Мадрид',
  'Sevilla': 'Севилья',
  'Valencia': 'Валенсия',
  'Villarreal': 'Вильярреал',
  'Real Betis': 'Бетис',
  'Real Sociedad': 'Реал Сосьедад',
  'Athletic Club': 'Атлетик Бильбао',
  'Girona': 'Жирона',
  'Celta Vigo': 'Сельта',
  'Osasuna': 'Осасуна',
  'Getafe': 'Хетафе',
  'Mallorca': 'Мальорка',
  'Rayo Vallecano': 'Райо Вальекано',
  'Bayern Munich': 'Бавария',
  'Borussia Dortmund': 'Боруссия Д',
  'Dortmund': 'Боруссия Д',
  'Bayer Leverkusen': 'Байер',
  'Leverkusen': 'Байер',
  'RB Leipzig': 'РБ Лейпциг',
  'Eintracht Frankfurt': 'Айнтрахт',
  'VfB Stuttgart': 'Штутгарт',
  'Stuttgart': 'Штутгарт',
  'Wolfsburg': 'Вольфсбург',
  'Borussia Monchengladbach': 'Боруссия М',
  'Freiburg': 'Фрайбург',
  'Inter': 'Интер',
  'Inter Milan': 'Интер',
  'AC Milan': 'Милан',
  'Milan': 'Милан',
  'Juventus': 'Ювентус',
  'Napoli': 'Наполи',
  'Roma': 'Рома',
  'AS Roma': 'Рома',
  'Lazio': 'Лацио',
  'Atalanta': 'Аталанта',
  'Fiorentina': 'Фиорентина',
  'Bologna': 'Болонья',
  'Torino': 'Торино',
  'Paris Saint-Germain': 'ПСЖ',
  'PSG': 'ПСЖ',
  'Marseille': 'Марсель',
  'Lyon': 'Лион',
  'Monaco': 'Монако',
  'AS Monaco': 'Монако',
  'Lille': 'Лилль',
  'Lens': 'Ланс',
  'Nice': 'Ницца',
  'Rennes': 'Ренн',
  'Benfica': 'Бенфика',
  'Porto': 'Порту',
  'Sporting CP': 'Спортинг',
  'Ajax': 'Аякс',
  'PSV': 'ПСВ',
  'Feyenoord': 'Фейеноорд',
  'Galatasaray': 'Галатасарай',
  'Fenerbahce': 'Фенербахче',
  'Zenit': 'Зенит',
  'Zenit St. Petersburg': 'Зенит',
  'Spartak Moscow': 'Спартак',
  'CSKA Moscow': 'ЦСКА',
  'Lokomotiv Moscow': 'Локомотив',
  'Dynamo Moscow': 'Динамо М',
  'Krasnodar': 'Краснодар',
  'Rubin Kazan': 'Рубин',
  'Rostov': 'Ростов',
  'Krylia Sovetov': 'Крылья Советов',
  'Akhmat Grozny': 'Ахмат',
  'Lakers': 'Лейкерс',
  'Celtics': 'Селтикс',
  'Warriors': 'Уорриорз',
  'Bucks': 'Бакс',
  'Nuggets': 'Наггетс',
  'Suns': 'Санз',
  'Heat': 'Хит',
  'Knicks': 'Никс',
  'Nets': 'Нетс',
  'Bulls': 'Буллз',
  '76ers': '76ers',
  'Thunder': 'Тандер',
  'Mavericks': 'Маверикс',
  'Timberwolves': 'Тимбервулвз',
  'Clippers': 'Клипперс',
  'Rockets': 'Рокетс',
  'Spurs': 'Спёрс',
  'Cavaliers': 'Кавальерс',
  'Grizzlies': 'Гриззлис',
  'Kings': 'Кингз',
  'Hawks': 'Хоукс',
  'Pacers': 'Пэйсерс',
  'Magic': 'Мэджик',
  'Pelicans': 'Пеликанс',
  'Raptors': 'Рэпторс',
  'Pistons': 'Пистонс',
  'Hornets': 'Хорнетс',
  'Trail Blazers': 'Трэйл Блэйзерс',
  'Jazz': 'Джаз',
  'Wizards': 'Уизардс'
};

function ruTeam(name) {
  if (!name) return 'Команда';
  return TEAM_RU[name] || name;
}

function getLocalDateKey(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function americanToDecimal(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const s = String(raw).trim().toUpperCase();
  if (s === 'EVEN' || s === 'EV') return 2.0;
  const n = Number(s.replace(/[^\d.+-]/g, ''));
  if (!Number.isFinite(n) || n === 0) return null;
  const dec = n > 0 ? 1 + n / 100 : 1 + 100 / Math.abs(n);
  return Number(Math.max(1.05, Math.min(18.0, dec)).toFixed(2));
}

function formatStartTime(isoDate) {
  if (!isoDate) return { time: 'Скоро', date: 'Линия' };
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return { time: 'Скоро', date: 'Линия' };
  const now = new Date();
  const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const tomorrow = new Date(now.getTime() + 86400000);
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const dateLabel = sameDay(dt, now)
    ? 'Сегодня'
    : sameDay(dt, tomorrow)
    ? 'Завтра'
    : `${dt.getDate()} ${months[dt.getMonth()]}`;
  return { time: `${hh}:${mm}`, date: dateLabel };
}

function formatLiveBadge(statusObj, sport) {
  const shortDetail = statusObj?.type?.shortDetail || statusObj?.displayClock || 'LIVE';
  if (sport === 'football') {
    const m = String(shortDetail).match(/\d+/);
    if (/HT|Half/i.test(shortDetail)) return 'Перерыв';
    if (m) return `${m[0]}′ LIVE`;
  }
  return String(shortDetail)
    .replace('1st Quarter', '1-я четв.')
    .replace('2nd Quarter', '2-я четв.')
    .replace('3rd Quarter', '3-я четв.')
    .replace('4th Quarter', '4-я четв.')
    .replace('Halftime', 'Перерыв')
    .replace('1st Period', '1-й пер.')
    .replace('2nd Period', '2-й пер.')
    .replace('3rd Period', '3-й пер.')
    .replace('Round', 'Раунд');
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function buildFallbackMarkets(eventId, sport, isFootball, homeRecord, awayRecord) {
  const r = hashSeed(String(eventId));
  let bias = (r - 0.5) * 0.55;
  const parseWinPct = (rec) => {
    if (!rec) return null;
    const m = String(rec).match(/(\d+)-(\d+)/);
    if (!m) return null;
    const w = Number(m[1]);
    const l = Number(m[2]);
    return w + l > 0 ? w / (w + l) : null;
  };
  const hw = parseWinPct(homeRecord);
  const aw = parseWinPct(awayRecord);
  if (hw !== null && aw !== null) bias += (hw - aw) * 0.45;
  bias = Math.max(-0.45, Math.min(0.45, bias));

  if (isFootball) {
    const pHome = Math.max(0.18, Math.min(0.68, 0.42 + bias * 0.6));
    const pDraw = 0.26;
    const pAway = Math.max(0.15, 1 - pHome - pDraw);
    const margin = 1.07;
    return [
      { key: 'p1', label: 'П1', odds: Number((margin / pHome).toFixed(2)), group: 'main' },
      { key: 'x', label: 'Х', odds: Number((margin / pDraw).toFixed(2)), group: 'main' },
      { key: 'p2', label: 'П2', odds: Number((margin / pAway).toFixed(2)), group: 'main' },
      { key: 'tb', label: 'ТБ 2.5', odds: Number((1.62 + (r * 0.42)).toFixed(2)), group: 'total' }
    ];
  }
  const pHome = Math.max(0.24, Math.min(0.76, 0.52 + bias * 0.55));
  const pAway = 1 - pHome;
  const margin = 1.07;
  const totalLabel = sport === 'basket' ? 'ТБ 223.5' : sport === 'hockey' ? 'ТБ 5.5' : 'ТБ 2.5 раундов';
  return [
    { key: 'p1', label: 'П1', odds: Number((margin / pHome).toFixed(2)), group: 'main' },
    { key: 'p2', label: 'П2', odds: Number((margin / pAway).toFixed(2)), group: 'main' },
    { key: 'tb', label: totalLabel, odds: Number((1.82 + (r * 0.2)).toFixed(2)), group: 'total' }
  ];
}

function parseEspnOdds(comp, sport, eventId, homeRec, awayRec) {
  const isFootball = sport === 'football';
  const oddObj = comp?.odds?.[0];
  if (!oddObj) {
    return {
      markets: buildFallbackMarkets(eventId, sport, isFootball, homeRec, awayRec),
      oddsSource: 'estimated'
    };
  }

  const ml = oddObj.moneyline || {};
  const p1 = americanToDecimal(ml.home?.close?.odds ?? ml.home?.open?.odds ?? oddObj.homeTeamOdds?.moneyLine);
  const p2 = americanToDecimal(ml.away?.close?.odds ?? ml.away?.open?.odds ?? oddObj.awayTeamOdds?.moneyLine);
  const draw = americanToDecimal(ml.draw?.close?.odds ?? ml.draw?.open?.odds ?? oddObj.drawOdds?.moneyLine);
  const overLine = oddObj.overUnder || (oddObj.total?.over?.close?.line || '').replace(/[^\d.]/g, '');
  const overOdds = americanToDecimal(oddObj.total?.over?.close?.odds ?? oddObj.total?.over?.open?.odds);

  const markets = [];
  if (p1) markets.push({ key: 'p1', label: 'П1', odds: p1, group: 'main' });
  if (isFootball && draw) markets.push({ key: 'x', label: 'Х', odds: draw, group: 'main' });
  if (p2) markets.push({ key: 'p2', label: 'П2', odds: p2, group: 'main' });
  if (overLine && overOdds) {
    markets.push({ key: 'tb', label: `ТБ ${overLine}`, odds: overOdds, group: 'total' });
  } else if (oddObj.total?.under?.close?.odds) {
    const tmOdds = americanToDecimal(oddObj.total.under.close.odds);
    if (tmOdds) markets.push({ key: 'tm', label: `ТМ ${overLine || '2.5'}`, odds: tmOdds, group: 'total' });
  }

  if (markets.length < 2) {
    return {
      markets: buildFallbackMarkets(eventId, sport, isFootball, homeRec, awayRec),
      oddsSource: 'estimated'
    };
  }
  return {
    markets,
    oddsSource: oddObj.provider?.displayName || oddObj.provider?.name || 'DraftKings'
  };
}

const ESPN_LEAGUES = [
  { sport: 'football', path: 'soccer/eng.1', league: 'Англия • АПЛ', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { sport: 'football', path: 'soccer/esp.1', league: 'Испания • Ла Лига', flag: '🇪🇸' },
  { sport: 'football', path: 'soccer/ita.1', league: 'Италия • Серия А', flag: '🇮🇹' },
  { sport: 'football', path: 'soccer/ger.1', league: 'Германия • Бундеслига', flag: '🇩🇪' },
  { sport: 'football', path: 'soccer/fra.1', league: 'Франция • Лига 1', flag: '🇫🇷' },
  { sport: 'football', path: 'soccer/uefa.champions', league: 'Лига Чемпионов УЕФА', flag: '🏆' },
  { sport: 'football', path: 'soccer/rus.1', league: 'Россия • РПЛ', flag: '🇷🇺' },
  { sport: 'basket', path: 'basketball/nba', league: 'NBA • Баскетбол', flag: '🏀', today: true },
  { sport: 'hockey', path: 'hockey/nhl', league: 'NHL • Хоккей', flag: '🏒', today: true },
  { sport: 'ufc', path: 'mma/ufc', league: 'UFC • Главные бои', flag: '🥊' }
];

const CYBER_DEMO_MATCHES = [
  {
    id: 'demo_cs_1',
    sport: 'cyber',
    league: 'CS2 • Major Playoff',
    flag: '🎮',
    live: true,
    timeLabel: 'Карта 2 • Mirage',
    dateLabel: 'Демо-линия',
    team1: 'Team Spirit',
    team2: 'Natus Vincere',
    logo1: '',
    logo2: '',
    score1: 11,
    score2: 9,
    color1: '#38BDF8',
    color2: '#FACC15',
    oddsSource: 'demo',
    markets: [
      { key: 'p1', label: 'П1', odds: 1.58, group: 'main' },
      { key: 'p2', label: 'П2', odds: 2.32, group: 'main' },
      { key: 'tb', label: 'ТБ 2.5 карт', odds: 1.88, group: 'total' }
    ]
  },
  {
    id: 'demo_dota_1',
    sport: 'cyber',
    league: 'Dota 2 • DreamLeague',
    flag: '🎮',
    live: false,
    timeLabel: '20:00',
    dateLabel: 'Сегодня',
    team1: 'BetBoom Team',
    team2: 'Team Liquid',
    logo1: '',
    logo2: '',
    score1: null,
    score2: null,
    color1: '#EF4444',
    color2: '#3B82F6',
    oddsSource: 'demo',
    markets: [
      { key: 'p1', label: 'П1', odds: 2.04, group: 'main' },
      { key: 'p2', label: 'П2', odds: 1.78, group: 'main' },
      { key: 'tb', label: 'ТБ 2.5 карт', odds: 1.94, group: 'total' }
    ]
  }
];

const FALLBACK_MATCHES = [
  {
    id: 'fb_ucl_1',
    sport: 'football',
    league: 'Лига Чемпионов УЕФА',
    flag: '🏆',
    live: true,
    timeLabel: '64′ LIVE',
    dateLabel: 'Офлайн-демо',
    team1: 'Реал Мадрид',
    team2: 'Бавария',
    logo1: 'https://a.espncdn.com/i/teamlogos/soccer/500/86.png',
    logo2: 'https://a.espncdn.com/i/teamlogos/soccer/500/132.png',
    score1: 2,
    score2: 1,
    color1: '#E2E8F0',
    color2: '#DC2626',
    oddsSource: 'demo',
    markets: [
      { key: 'p1', label: 'П1', odds: 1.58, group: 'main' },
      { key: 'x', label: 'Х', odds: 3.95, group: 'main' },
      { key: 'p2', label: 'П2', odds: 5.4, group: 'main' },
      { key: 'tb', label: 'ТБ 3.5', odds: 1.92, group: 'total' }
    ]
  },
  {
    id: 'fb_epl_1',
    sport: 'football',
    league: 'Англия • АПЛ',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    live: false,
    timeLabel: '19:30',
    dateLabel: 'Сегодня',
    team1: 'Арсенал',
    team2: 'Ливерпуль',
    logo1: 'https://a.espncdn.com/i/teamlogos/soccer/500/359.png',
    logo2: 'https://a.espncdn.com/i/teamlogos/soccer/500/364.png',
    score1: null,
    score2: null,
    color1: '#EF4444',
    color2: '#DC2626',
    oddsSource: 'demo',
    markets: [
      { key: 'p1', label: 'П1', odds: 2.35, group: 'main' },
      { key: 'x', label: 'Х', odds: 3.2, group: 'main' },
      { key: 'p2', label: 'П2', odds: 2.85, group: 'main' },
      { key: 'tb', label: 'ТБ 2.5', odds: 1.65, group: 'total' }
    ]
  },
  ...CYBER_DEMO_MATCHES
];

const CACHE_TTL_MS = 60000;
let cachedAt = 0;
let isLoadingFeed = false;
let feedSource = 'loading'; // espn | fallback
let matches = [...FALLBACK_MATCHES];
let activeSubTab = 'events'; // events | mybets
let sportFilter = 'all';
let searchQuery = '';
let couponLegs = [];
let stake = 50;
let sportsTimer = null;
let oddsFlashMap = {}; // `${matchId}_${key}` -> 'up' | 'down'

async function fetchEspnLeague(cfg) {
  const dateParam = cfg.today ? `?dates=${getLocalDateKey(0)}` : '';
  const url = `https://site.api.espn.com/apis/site/v2/sports/${cfg.path}/scoreboard${dateParam}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const events = Array.isArray(data.events) ? data.events : [];
  const parsed = [];

  for (const ev of events) {
    const state = ev.status?.type?.state || 'pre';
    // Skip completed games to keep the betting line clean and relevant
    if (state === 'post') continue;

    const comp = ev.competitions?.[0];
    if (!comp || !Array.isArray(comp.competitors) || comp.competitors.length < 2) continue;
    const home = comp.competitors.find((c) => c.homeAway === 'home') || comp.competitors[0];
    const away = comp.competitors.find((c) => c.homeAway === 'away') || comp.competitors[1];

    const rawT1 = home.team?.shortDisplayName || home.team?.displayName || home.athlete?.displayName || 'Team 1';
    const rawT2 = away.team?.shortDisplayName || away.team?.displayName || away.athlete?.displayName || 'Team 2';
    const logo1 = home.team?.logo || home.athlete?.flag?.href || '';
    const logo2 = away.team?.logo || away.athlete?.flag?.href || '';
    const color1 = home.team?.color ? `#${home.team.color}` : '#6366F1';
    const color2 = away.team?.color ? `#${away.team.color}` : '#38BDF8';
    const homeRec = home.records?.[0]?.summary || '';
    const awayRec = away.records?.[0]?.summary || '';
    const isLive = state === 'in';
    const started = formatStartTime(ev.date);
    const { markets, oddsSource } = parseEspnOdds(comp, cfg.sport, ev.id, homeRec, awayRec);

    parsed.push({
      id: `espn_${cfg.sport}_${ev.id}`,
      sport: cfg.sport,
      league: cfg.league,
      flag: cfg.flag,
      live: isLive,
      startTs: new Date(ev.date || 0).getTime() || 0,
      timeLabel: isLive ? formatLiveBadge(ev.status, cfg.sport) : started.time,
      dateLabel: isLive ? 'Сейчас' : started.date,
      team1: ruTeam(rawT1),
      team2: ruTeam(rawT2),
      rec1: homeRec,
      rec2: awayRec,
      logo1,
      logo2,
      score1: isLive ? Number(home.score ?? 0) : null,
      score2: isLive ? Number(away.score ?? 0) : null,
      color1,
      color2,
      oddsSource,
      markets
    });
  }
  return parsed.slice(0, 8);
}

async function loadLiveMatches(force = false, onUpdate = null) {
  if (isLoadingFeed) return;
  if (!force && Date.now() - cachedAt < CACHE_TTL_MS && feedSource === 'espn') return;
  isLoadingFeed = true;
  if (onUpdate) onUpdate();

  try {
    const prevOdds = new Map();
    matches.forEach((m) => {
      (m.markets || []).forEach((mk) => prevOdds.set(`${m.id}_${mk.key}`, mk.odds));
    });

    const settled = await Promise.allSettled(ESPN_LEAGUES.map((cfg) => fetchEspnLeague(cfg)));
    const nextReal = [];
    settled.forEach((res) => {
      if (res.status === 'fulfilled' && res.value.length) {
        nextReal.push(...res.value);
      }
    });

    if (nextReal.length > 0) {
      // Sort: live first, then matches with real odds, then soonest kickoff
      nextReal.sort((a, b) => {
        if (a.live !== b.live) return a.live ? -1 : 1;
        const aReal = a.oddsSource !== 'estimated' && a.oddsSource !== 'demo';
        const bReal = b.oddsSource !== 'estimated' && b.oddsSource !== 'demo';
        if (aReal !== bReal) return aReal ? -1 : 1;
        return (a.startTs || 0) - (b.startTs || 0);
      });

      const combined = [...nextReal, ...CYBER_DEMO_MATCHES];
      oddsFlashMap = {};
      combined.forEach((m) => {
        (m.markets || []).forEach((mk) => {
          const k = `${m.id}_${mk.key}`;
          const oldVal = prevOdds.get(k);
          if (oldVal !== undefined && Math.abs(oldVal - mk.odds) >= 0.01) {
            oddsFlashMap[k] = mk.odds > oldVal ? 'up' : 'down';
          }
        });
      });

      matches = combined;
      feedSource = 'espn';
      cachedAt = Date.now();
    } else if (feedSource !== 'espn') {
      matches = [...FALLBACK_MATCHES];
      feedSource = 'fallback';
    }
  } catch {
    if (feedSource !== 'espn') {
      matches = [...FALLBACK_MATCHES];
      feedSource = 'fallback';
    }
  } finally {
    isLoadingFeed = false;
    if (onUpdate) onUpdate();
    if (Object.keys(oddsFlashMap).length) {
      setTimeout(() => {
        oddsFlashMap = {};
      }, 2200);
    }
  }
}

export function cleanupSports() {
  if (sportsTimer) {
    clearInterval(sportsTimer);
    sportsTimer = null;
  }
}

function getWinProbabilityFromOdds(totalOdds) {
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

function teamInitials(name) {
  const words = String(name || 'T').trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return String(name || 'TM').slice(0, 2).toUpperCase();
}

function renderTeamLogo(logo, name, color) {
  const init = escapeHtml(teamInitials(name));
  const safeCol = escapeHtml(color || '#6366F1');
  if (logo) {
    return `
      <span class="sp-logo-ring" style="--tcol:${safeCol}">
        <img src="${escapeHtml(logo)}" alt="${escapeHtml(name)}" loading="lazy"
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
        <span class="sp-logo-fallback" style="display:none;background:${safeCol}26;color:#fff">${init}</span>
      </span>
    `;
  }
  return `
    <span class="sp-logo-ring" style="--tcol:${safeCol}">
      <span class="sp-logo-fallback" style="background:${safeCol}2b;color:#fff">${init}</span>
    </span>
  `;
}

function formatSyncTime() {
  if (!cachedAt) return 'загрузка...';
  const d = new Date(cachedAt);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

export function renderSports(root) {
  cleanupSports();

  const render = () => {
    if (!document.body.contains(root)) return;
    const s = getState();
    const activeBetsCount = s.sportsBets.filter((b) => b.status === 'active').length;
    const totalOdds = couponLegs.length
      ? Number(couponLegs.reduce((acc, l) => acc * l.odds, 1).toFixed(2))
      : 0;
    const potentialWin = Math.round(stake * totalOdds);

    const liveTotal = matches.filter((m) => m.live).length;
    const realOddsTotal = matches.filter((m) => m.oddsSource !== 'estimated' && m.oddsSource !== 'demo').length;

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

    const categories = ['all', 'live', 'football', 'basket', 'hockey', 'ufc', 'cyber'].map((id) => {
      const count =
        id === 'all'
          ? matches.length
          : id === 'live'
          ? matches.filter((m) => m.live).length
          : matches.filter((m) => m.sport === id).length;
      return { id, ...SPORT_META[id], count, icon: SPORT_ICONS[id] || '' };
    });

    root.innerHTML = `
      <div id="sports-view-marker" class="sp-shell">
        <div class="sp-hero-banner">
          <div class="sp-hero-left">
            <div class="sp-hero-eyebrow">
              <span class="sp-source-pill ${feedSource === 'espn' ? 'live' : 'demo'}">
                <span class="sp-src-dot"></span>
                ${
                  isLoadingFeed
                    ? 'Синхронизация ESPN...'
                    : feedSource === 'espn'
                    ? 'Реальные матчи • ESPN'
                    : 'Офлайн-демо линия'
                }
              </span>
              <span class="sp-sync-time">Обновлено: ${formatSyncTime()}</span>
            </div>
            <h1 class="sp-hero-title">Ставки на спорт</h1>
            <div class="sp-hero-stats">
              <div class="sp-hstat">
                <strong>${matches.length}</strong>
                <span>матчей</span>
              </div>
              <div class="sp-hstat-sep"></div>
              <div class="sp-hstat live">
                <strong>${liveTotal}</strong>
                <span>в LIVE</span>
              </div>
              <div class="sp-hstat-sep"></div>
              <div class="sp-hstat gold">
                <strong>${realOddsTotal}</strong>
                <span>кэфы БК</span>
              </div>
            </div>
          </div>
          <div class="sp-hero-right">
            <button type="button" class="sp-refresh-btn ${isLoadingFeed ? 'spinning' : ''}" id="sp-refresh-btn" title="Обновить матчи и коэффициенты">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>
              <span>Обновить</span>
            </button>
            <div class="sp-segmented">
              <button type="button" class="sp-seg-btn sp-main-tab ${activeSubTab === 'events' ? 'active' : ''}" data-st="events">Линия</button>
              <button type="button" class="sp-seg-btn sp-main-tab ${activeSubTab === 'mybets' ? 'active' : ''}" data-st="mybets">
                Мои ставки ${activeBetsCount > 0 ? `<span class="sp-count-badge">${activeBetsCount}</span>` : `<span class="sp-count-muted">${s.sportsBets.length}</span>`}
              </button>
            </div>
          </div>
        </div>

        ${
          activeSubTab === 'events'
            ? `
          <div class="sp-toolbar">
            <div class="cases-search-box sp-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input type="text" id="sp-search-in" placeholder="Найти клуб, лигу или бойца..." value="${escapeHtml(searchQuery)}" />
              ${searchQuery ? `<button type="button" class="sp-search-clr" id="sp-search-clr" aria-label="Очистить">✕</button>` : ''}
            </div>
            ${
              couponLegs.length > 0
                ? `<button type="button" class="sp-coupon-jump" id="sp-scroll-coupon">
                    <span>Купон</span>
                    <span class="sp-jump-cnt">${couponLegs.length}</span>
                    <strong>${totalOdds.toFixed(2)}×</strong>
                  </button>`
                : ''
            }
          </div>

          <div class="sp-cat-row">
            ${categories
              .map(
                (c) => `
              <button type="button" class="sp-cat-chip sp-cat-btn ${sportFilter === c.id ? 'active' : ''}" data-sc="${c.id}" style="--chip-col:${c.accent}">
                ${c.isLive ? '<span class="live-dot"></span>' : `<span class="sp-cat-svg">${c.icon}</span>`}
                <span>${c.label}</span>
                <span class="sp-chip-cnt">${c.count}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="sports-2col">
            <div class="sports-matches-col">
              ${
                filteredMatches.length === 0
                  ? `<div class="sp-empty-card">
                      <strong>Матчи не найдены</strong>
                      <p class="muted">Попробуйте выбрать другую категорию или нажмите «Обновить».</p>
                      <button type="button" class="sp-reset-btn" id="sp-reset-filters">Показать все матчи</button>
                    </div>`
                  : filteredMatches
                      .map((m) => {
                        const selectedForMatch = couponLegs.find((l) => l.matchId === m.id);
                        const accent = SPORT_META[m.sport]?.accent || '#6366F1';
                        const isRealOdds = m.oddsSource !== 'estimated' && m.oddsSource !== 'demo';
                        const oddsBadge = isRealOdds
                          ? `<span class="sp-bk-tag real">${escapeHtml(m.oddsSource)}</span>`
                          : m.oddsSource === 'estimated'
                          ? `<span class="sp-bk-tag est">Ориентир</span>`
                          : `<span class="sp-bk-tag demo">Демо</span>`;
                        return `
                          <article class="sp-card ${m.live ? 'is-live' : ''}" style="--sp-accent:${accent}">
                            <div class="sp-card-top">
                              <div class="sp-card-league">
                                <span class="sp-flag">${m.flag || '🏅'}</span>
                                <span>${escapeHtml(m.league)}</span>
                              </div>
                              <div class="sp-card-meta">
                                ${oddsBadge}
                                <span class="sp-time-pill ${m.live ? 'live' : ''}">
                                  ${m.live ? '<span class="live-dot"></span>' : ''}
                                  ${escapeHtml(m.timeLabel)}
                                </span>
                              </div>
                            </div>

                            <div class="sp-scoreboard">
                              <div class="sp-side home">
                                ${renderTeamLogo(m.logo1, m.team1, m.color1)}
                                <div class="sp-side-txt">
                                  <strong class="sp-team-name">${escapeHtml(m.team1)}</strong>
                                  ${m.rec1 ? `<span class="sp-team-rec">${escapeHtml(m.rec1)}</span>` : `<span class="sp-team-rec">Хозяева</span>`}
                                </div>
                              </div>

                              <div class="sp-center-box ${m.live ? 'live' : ''}">
                                ${
                                  m.live && m.score1 !== null
                                    ? `<div class="sp-score-digits">
                                        <span>${m.score1}</span>
                                        <span class="sp-score-sep">:</span>
                                        <span>${m.score2}</span>
                                      </div>
                                      <span class="sp-center-sub">LIVE</span>`
                                    : `<div class="sp-kickoff-time">${escapeHtml(m.timeLabel)}</div>
                                       <span class="sp-center-sub">${escapeHtml(m.dateLabel)}</span>`
                                }
                              </div>

                              <div class="sp-side away">
                                <div class="sp-side-txt right">
                                  <strong class="sp-team-name">${escapeHtml(m.team2)}</strong>
                                  ${m.rec2 ? `<span class="sp-team-rec">${escapeHtml(m.rec2)}</span>` : `<span class="sp-team-rec">Гости</span>`}
                                </div>
                                ${renderTeamLogo(m.logo2, m.team2, m.color2)}
                              </div>
                            </div>

                            <div class="sp-odds-grid" style="grid-template-columns:repeat(${m.markets.length}, minmax(0, 1fr))">
                              ${m.markets
                                .map((mk) => {
                                  const isSel = selectedForMatch && selectedForMatch.key === mk.key;
                                  const flash = oddsFlashMap[`${m.id}_${mk.key}`] || '';
                                  return `
                                    <button type="button" class="sp-odd-btn ${isSel ? 'active' : ''} ${flash ? `flash-${flash}` : ''}"
                                      data-mid="${m.id}" data-key="${mk.key}" data-label="${escapeHtml(mk.label)}" data-odds="${mk.odds}">
                                      <span class="sp-odd-lbl">${escapeHtml(mk.label)}</span>
                                      <strong class="sp-odd-val">
                                        ${flash === 'up' ? '<i class="sp-arr up">▲</i>' : flash === 'down' ? '<i class="sp-arr down">▼</i>' : ''}
                                        ${mk.odds.toFixed(2)}
                                      </strong>
                                    </button>
                                  `;
                                })
                                .join('')}
                            </div>
                          </article>
                        `;
                      })
                      .join('')
              }
            </div>

            <aside class="sports-coupon-col" id="sp-coupon-panel">
              <div class="sp-coupon-card">
                <div class="sp-coupon-head">
                  <div class="inline-flex-ic" style="gap:8px">
                    <span class="sp-coupon-ico">🎫</span>
                    <div>
                      <strong class="sp-coupon-title">Купон</strong>
                      <div class="sp-coupon-sub">
                        ${couponLegs.length > 1 ? `Экспресс • ${couponLegs.length} исхода` : couponLegs.length === 1 ? 'Ординар • 1 исход' : 'Пусто'}
                      </div>
                    </div>
                  </div>
                  ${
                    couponLegs.length > 0
                      ? `<button type="button" class="sp-clear-btn" id="sp-clear-coupon">Очистить</button>`
                      : ''
                  }
                </div>

                ${
                  couponLegs.length === 0
                    ? `<div class="sp-coupon-empty">
                        <div class="sp-empty-ico">⚡</div>
                        <strong>Выберите исход в матче</strong>
                        <span class="muted">Нажмите на коэффициент П1, Х, П2 или ТБ — он сразу попадёт в купон.</span>
                      </div>`
                    : `
                      <div class="coupon-legs-list">
                        ${couponLegs
                          .map(
                            (l) => `
                          <div class="sp-leg-card">
                            <div class="row-between">
                              <span class="sp-leg-league">${escapeHtml(l.league)}</span>
                              <button type="button" class="sp-leg-del" data-mid="${l.matchId}" aria-label="Удалить">✕</button>
                            </div>
                            <div class="sp-leg-match">${escapeHtml(l.matchTitle)}</div>
                            <div class="row-between" style="margin-top:4px">
                              <span class="sp-leg-pick">${escapeHtml(l.label)}</span>
                              <strong class="sp-leg-odd">${l.odds.toFixed(2)}×</strong>
                            </div>
                          </div>
                        `
                          )
                          .join('')}
                      </div>

                      <div class="sp-summary-pill">
                        <span class="muted">Итоговый коэффициент</span>
                        <strong>${totalOdds.toFixed(2)}×</strong>
                      </div>

                      <div class="sp-stake-wrap">
                        <div class="muted" style="font-size:11px;margin-bottom:5px">Сумма ставки</div>
                        <div class="rubup-bet-box">
                          <span class="text-gold">★</span>
                          <input type="number" min="1" max="50000" value="${stake}" id="sp-stake-in" />
                          <button type="button" class="bet-inline-chip" id="sp-half">1/2</button>
                          <button type="button" class="bet-inline-chip" id="sp-dbl">2×</button>
                          <button type="button" class="bet-inline-chip" id="sp-max">МАКС</button>
                        </div>
                        <div class="bet-quick-row sp-quick-row">
                          ${[25, 50, 100, 250, 500]
                            .map((q) => `<button type="button" class="quick-bet-btn sp-qbet ${stake === q ? 'active' : ''}" data-q="${q}">${q} ★</button>`)
                            .join('')}
                        </div>
                      </div>

                      <div class="sp-payout-row">
                        <span class="muted">Возможный выигрыш</span>
                        <strong id="sp-pot-win">+${potentialWin.toLocaleString('ru-RU')} ★</strong>
                      </div>

                      <button type="button" class="btn-rubup-primary sp-submit-btn" id="sp-place-btn">
                        Поставить ${stake} ★ → ${potentialWin.toLocaleString('ru-RU')} ★
                      </button>
                      <div class="sp-demo-note">Демо-баланс звёзд • реальные события ESPN</div>
                    `
                }
              </div>
            </aside>
          </div>
        `
            : `
          <div class="sp-history-wrap">
            ${
              s.sportsBets.length === 0
                ? `<div class="sp-empty-card">
                    <strong>У вас пока нет спортивных ставок</strong>
                    <p class="muted" style="margin:6px 0 14px">Выберите реальный матч в линии и соберите ординар или экспресс.</p>
                    <button type="button" class="btn-rubup-primary" id="sp-go-line" style="max-width:240px">К матчам</button>
                  </div>`
                : `<div class="sp-history-grid">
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
                          <div class="sp-history-card ${c.status}">
                            <div class="row-between" style="margin-bottom:8px">
                              <strong class="sp-hist-title">${c.type} • <span>${c.totalOdds.toFixed(2)}×</span></strong>
                              ${badge}
                            </div>
                            <div class="sp-hist-legs">
                              ${c.legs
                                .map(
                                  (l) => `
                                <div class="sp-hist-leg">
                                  <span>${escapeHtml(l.matchTitle)} — <strong class="text-gold">${escapeHtml(l.label)}</strong></span>
                                  <span class="sp-hist-odd">${l.odds.toFixed(2)}×</span>
                                </div>
                              `
                                )
                                .join('')}
                            </div>
                            <div class="sp-hist-foot">
                              <span class="muted">Ставка: <strong class="text-gold">${c.stake} ★</strong> • ${
                                c.status === 'won'
                                  ? `Выплата: <strong class="text-lime">+${c.potentialWin.toLocaleString('ru-RU')} ★</strong>`
                                  : c.status === 'lost'
                                  ? `Выплата: <strong style="color:#F87171">0 ★</strong>`
                                  : `Выплата: <strong>${Math.round(c.stake * c.totalOdds).toLocaleString('ru-RU')} ★</strong>`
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

    root.querySelector('#sp-refresh-btn')?.addEventListener('click', () => {
      playSound('click');
      haptic('light');
      loadLiveMatches(true, render);
    });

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

    root.querySelector('#sp-search-clr')?.addEventListener('click', () => {
      searchQuery = '';
      render();
    });

    root.querySelector('#sp-reset-filters')?.addEventListener('click', () => {
      sportFilter = 'all';
      searchQuery = '';
      render();
    });

    root.querySelector('#sp-scroll-coupon')?.addEventListener('click', () => {
      root.querySelector('#sp-coupon-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    root.querySelectorAll('.sp-cat-btn').forEach((b) => {
      b.onclick = () => {
        sportFilter = b.dataset.sc;
        playSound('click');
        render();
      };
    });

    root.querySelectorAll('.sp-odd-btn').forEach((btn) => {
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

    root.querySelector('#sp-clear-coupon')?.addEventListener('click', () => {
      couponLegs = [];
      playSound('click');
      render();
    });

    root.querySelectorAll('.sp-leg-del').forEach((b) => {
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
        if (pEl) pEl.textContent = `Поставить ${stake} ★ → ${pot.toLocaleString('ru-RU')} ★`;
      };
    }

    root.querySelector('#sp-half')?.addEventListener('click', () => {
      stake = Math.max(1, Math.floor(stake / 2));
      render();
    });
    root.querySelector('#sp-dbl')?.addEventListener('click', () => {
      stake = Math.min(50000, stake * 2);
      render();
    });
    root.querySelector('#sp-max')?.addEventListener('click', () => {
      stake = Math.max(1, getState().stars);
      render();
    });

    root.querySelectorAll('.sp-qbet').forEach((b) => {
      b.onclick = () => {
        stake = Number(b.dataset.q);
        playSound('click');
        render();
      };
    });

    root.querySelector('#sp-place-btn')?.addEventListener('click', () => {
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
    });

    root.querySelector('#sp-go-line')?.addEventListener('click', () => {
      activeSubTab = 'events';
      render();
    });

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
  loadLiveMatches(false, render);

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

    // Auto-refresh live ESPN feed every 60 seconds while viewing Sports
    if (Date.now() - cachedAt >= CACHE_TTL_MS && !isLoadingFeed) {
      loadLiveMatches(false, render);
    }

    if (changed || (activeSubTab === 'mybets' && s.sportsBets.some((b) => b.status === 'active'))) {
      render();
    }
  }, 2000);
}
