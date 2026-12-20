export const GIFTS = [
  // Официальные подарки за Звёзды Telegram (1:1 оригиналы)
  { id: 'tg_heart', name: 'Сердце', stars: 15, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #421830 0%, #1c0b15 100%)', image: 'assets/tg_gifts/heart.png' },
  { id: 'tg_bear', name: 'Мишка', stars: 15, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #3b2a19 0%, #1a120a 100%)', image: 'assets/tg_gifts/bear.png' },
  { id: 'tg_gift_box', name: 'Подарок', stars: 25, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #3e2711 0%, #1b1108 100%)', image: 'assets/tg_gifts/gift_box.png' },
  { id: 'tg_rose', name: 'Роза', stars: 25, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #3d1720 0%, #1a090e 100%)', image: 'assets/tg_gifts/rose.png' },
  { id: 'tg_cake', name: 'Торт', stars: 50, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #2d2638 0%, #14111a 100%)', image: 'assets/tg_gifts/cake.png' },
  { id: 'tg_bouquet', name: 'Букет', stars: 50, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #1b3626 0%, #0b1811 100%)', image: 'assets/tg_gifts/bouquet.png' },
  { id: 'tg_rocket', name: 'Ракета', stars: 50, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #182e4d 0%, #0b1424 100%)', image: 'assets/tg_gifts/rocket.png' },
  { id: 'tg_champagne', name: 'Шампанское', stars: 50, rarity: 'common', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #24381a 0%, #10190c 100%)', image: 'assets/tg_gifts/champagne.png' },
  { id: 'tg_trophy', name: 'Кубок', stars: 100, rarity: 'rare', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #4a3512 0%, #1f1607 100%)', image: 'assets/tg_gifts/trophy.png' },
  { id: 'tg_ring', name: 'Кольцо', stars: 100, rarity: 'rare', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #1d354d 0%, #0c1722 100%)', image: 'assets/tg_gifts/ring.png' },
  { id: 'tg_diamond', name: 'Бриллиант', stars: 100, rarity: 'rare', nft: false, isTgStarGift: true, bg: 'linear-gradient(135deg, #123c63 0%, #081a2c 100%)', image: 'assets/tg_gifts/diamond.png' },
  // Паки Telegram Stars
  { id: 'stars_15', name: '15 ★', stars: 15, rarity: 'common', nft: false, isStars: true, bg: 'linear-gradient(135deg, #272210 0%, #141108 100%)', image: '' },
  { id: 'stars_35', name: '35 ★', stars: 35, rarity: 'common', nft: false, isStars: true, bg: 'linear-gradient(135deg, #2e2611 0%, #161208 100%)', image: '' },
  { id: 'stars_75', name: '75 ★', stars: 75, rarity: 'common', nft: false, isStars: true, bg: 'linear-gradient(135deg, #3b2d12 0%, #1a1408 100%)', image: '' },
  { id: 'stars_180', name: '180 ★', stars: 180, rarity: 'rare', nft: false, isStars: true, bg: 'linear-gradient(135deg, #1d3557 0%, #0d1829 100%)', image: '' },
  { id: 'stars_350', name: '350 ★', stars: 350, rarity: 'rare', nft: false, isStars: true, bg: 'linear-gradient(135deg, #24406b 0%, #0f1b2e 100%)', image: '' },
  { id: 'stars_650', name: '650 ★', stars: 650, rarity: 'epic', nft: false, isStars: true, bg: 'linear-gradient(135deg, #43226b 0%, #1a0d2b 100%)', image: '' },
  { id: 'stars_1100', name: '1 100 ★', stars: 1100, rarity: 'epic', nft: false, isStars: true, bg: 'linear-gradient(135deg, #5c2875 0%, #240e30 100%)', image: '' },
  // Официальные коллекционные NFT подарки Telegram (Fragment)
  { id: 'bday_candle', name: 'B-Day Candle', stars: 25, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #272e3f 0%, #141824 100%)', image: 'https://nft.fragment.com/gift/bdaycandle-1.medium.jpg' },
  { id: 'lol_pop', name: 'Lol Pop', stars: 50, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #3b1d36 0%, #1a0f1c 100%)', image: 'https://nft.fragment.com/gift/lolpop-1.medium.jpg' },
  { id: 'happy_brownie', name: 'Happy Brownie', stars: 482, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #855e18 0%, #3b2608 100%)', image: 'https://nft.fragment.com/gift/happybrownie-1.medium.jpg' },
  { id: 'money_pot', name: 'Money Pot', stars: 478, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #7c3824 0%, #36160e 100%)', image: 'https://nft.fragment.com/gift/moneypot-1.medium.jpg' },
  { id: 'perfume_bottle', name: 'Perfume Bottle', stars: 620, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4b2559 0%, #1d0e26 100%)', image: 'https://nft.fragment.com/gift/perfumebottle-1.medium.jpg' },
  { id: 'magic_potion', name: 'Magic Potion', stars: 790, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #37226b 0%, #160d30 100%)', image: 'https://nft.fragment.com/gift/magicpotion-1.medium.jpg' },
  { id: 'sleigh_bell', name: 'Sleigh Bell', stars: 1492, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #456835 0%, #1e3116 100%)', image: 'https://nft.fragment.com/gift/sleighbell-1.medium.jpg' },
  { id: 'pretty_posy', name: 'Pretty Posy', stars: 1663, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #2b6b64 0%, #12332f 100%)', image: 'https://nft.fragment.com/gift/prettyposy-1.medium.jpg' },
  { id: 'signet_ring', name: 'Signet Ring', stars: 1950, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #1e3b5c 0%, #0d1b2b 100%)', image: 'https://nft.fragment.com/gift/signetring-1.medium.jpg' },
  { id: 'scared_cat', name: 'Scared Cat', stars: 2450, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #693b1a 0%, #2e1809 100%)', image: 'https://nft.fragment.com/gift/scaredcat-1.medium.jpg' },
  { id: 'snoop_cigar', name: 'Snoop Cigar', stars: 3127, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #2c3539 0%, #13181b 100%)', image: 'https://nft.fragment.com/gift/snoopcigar-1.medium.jpg' },
  { id: 'voodoo_doll', name: 'Voodoo Doll', stars: 3907, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #4d2e73 0%, #211236 100%)', image: 'https://nft.fragment.com/gift/voodoodoll-1.medium.jpg' },
  { id: 'mini_oscar', name: 'Mini Oscar', stars: 4600, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #6b5214 0%, #2b2006 100%)', image: 'https://nft.fragment.com/gift/minioscar-1.medium.jpg' },
  { id: 'loot_bag', name: 'Loot Bag', stars: 5800, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #3c1f63 0%, #180b29 100%)', image: 'https://nft.fragment.com/gift/lootbag-1.medium.jpg' },
  { id: 'low_rider', name: 'Low Rider', stars: 7723, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #2b546b 0%, #112430 100%)', image: 'https://nft.fragment.com/gift/lowrider-1.medium.jpg' },
  { id: 'ion_gem', name: 'Ion Gem', stars: 9200, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #16496b 0%, #091f2e 100%)', image: 'https://nft.fragment.com/gift/iongem-1.medium.jpg' },
  { id: 'swiss_watch', name: 'Swiss Watch', stars: 11139, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #245c5a 0%, #0e2827 100%)', image: 'https://nft.fragment.com/gift/swisswatch-1.medium.jpg' },
  { id: 'astral_shard', name: 'Astral Shard', stars: 14500, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #4b1f75 0%, #1d0a30 100%)', image: 'https://nft.fragment.com/gift/astralshard-1.medium.jpg' },
  { id: 'precious_peach', name: 'Precious Peach', stars: 18900, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #752742 0%, #300d1a 100%)', image: 'https://nft.fragment.com/gift/preciouspeach-1.medium.jpg' },
  { id: 'durovs_cap', name: "Durov's Cap", stars: 24500, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #1a3f6e 0%, #0a192e 100%)', image: 'https://nft.fragment.com/gift/durovscap-1.medium.jpg' },
  { id: 'heart_locket', name: 'Heart Locket', stars: 34000, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #7a182d 0%, #330811 100%)', image: 'https://nft.fragment.com/gift/heartlocket-1.medium.jpg' },
  { id: 'plush_pepe', name: 'Plush Pepe', stars: 65000, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #1f5c2e 0%, #0b2612 100%)', image: 'https://nft.fragment.com/gift/plushpepe-1.medium.jpg' }
];

export const CASES = [
  // Бесплатные (3)
  {
    id: 'free',
    name: 'ПОДАРОК ДНЯ',
    price: 0,
    category: 'free',
    tags: ['free'],
    color: '#FFB800',
    image: 'assets/case_free.jpg',
    cooldownMs: 3600000,
    drops: ['tg_heart', 'tg_bear', 'tg_gift_box', 'tg_rose', 'tg_cake', 'tg_trophy', 'happy_brownie']
  },
  {
    id: 'free_daily',
    name: 'NFT-КЕЙС',
    price: 0,
    category: 'free',
    tags: ['free', 'tg'],
    color: '#22C55E',
    image: 'assets/case_free_daily.jpg',
    cooldownMs: 3600000,
    drops: ['tg_bear', 'tg_rose', 'bday_candle', 'tg_bouquet', 'tg_rocket', 'tg_diamond', 'sleigh_bell']
  },
  {
    id: 'free_night',
    name: 'НОЧНОЙ ДРОП',
    price: 0,
    category: 'free',
    tags: ['free', 'newyear'],
    color: '#8B5CF6',
    image: 'assets/case_free_night.jpg',
    cooldownMs: 3600000,
    drops: ['tg_heart', 'tg_gift_box', 'lol_pop', 'tg_champagne', 'tg_ring', 'perfume_bottle', 'voodoo_doll']
  },
  // Платные (6)
  {
    id: 'lucky',
    name: 'УДАЧЛИВЫЙ КЕЙС',
    price: 50,
    category: 'paid',
    tags: ['newyear'],
    color: '#22C55E',
    image: 'assets/case_lucky.jpg',
    drops: ['tg_heart', 'tg_bear', 'tg_gift_box', 'tg_rose', 'tg_cake', 'tg_trophy', 'tg_diamond', 'happy_brownie', 'sleigh_bell']
  },
  {
    id: 'neon',
    name: 'НЕОН БОКС',
    price: 120,
    category: 'paid',
    tags: ['tg'],
    color: '#6366F1',
    image: 'assets/case_neon.jpg',
    drops: ['tg_rose', 'tg_cake', 'tg_rocket', 'tg_champagne', 'tg_ring', 'tg_diamond', 'happy_brownie', 'magic_potion', 'voodoo_doll']
  },
  {
    id: 'cyber_pepe',
    name: 'CYBER PEPE',
    price: 250,
    category: 'paid',
    tags: ['tg'],
    color: '#3B82F6',
    image: 'assets/case_cyber_pepe.jpg',
    drops: ['tg_bouquet', 'tg_rocket', 'tg_trophy', 'tg_diamond', 'money_pot', 'pretty_posy', 'voodoo_doll', 'swiss_watch', 'plush_pepe']
  },
  {
    id: 'dark_black',
    name: 'DARK BLACK',
    price: 450,
    category: 'paid',
    tags: ['newyear'],
    color: '#A855F7',
    image: 'assets/case_dark_black.jpg',
    drops: ['tg_champagne', 'tg_trophy', 'tg_ring', 'tg_diamond', 'perfume_bottle', 'scared_cat', 'loot_bag', 'low_rider', 'astral_shard']
  },
  {
    id: 'ton_whale',
    name: 'TON WHALE',
    price: 700,
    category: 'paid',
    tags: ['tg'],
    color: '#0098EA',
    image: 'assets/case_ton_whale.jpg',
    drops: ['tg_trophy', 'tg_ring', 'tg_diamond', 'magic_potion', 'signet_ring', 'low_rider', 'ion_gem', 'durovs_cap']
  },
  {
    id: 'millionaire',
    name: 'MILLIONAIRE',
    price: 1500,
    category: 'paid',
    tags: ['collections'],
    color: '#FFB800',
    image: 'assets/case_millionaire.jpg',
    drops: ['tg_diamond', 'stars_350', 'stars_650', 'magic_potion', 'swiss_watch', 'ion_gem', 'precious_peach', 'durovs_cap', 'plush_pepe']
  },
  // Коллекции (3)
  {
    id: 'ufc_champ',
    name: 'БОЙЦОВСКИЙ КЕЙС',
    price: 750,
    category: 'collections',
    tags: ['collections'],
    color: '#FF4757',
    image: 'assets/case_ufc_champ.jpg',
    drops: ['tg_trophy', 'tg_champagne', 'tg_ring', 'perfume_bottle', 'snoop_cigar', 'mini_oscar', 'loot_bag', 'durovs_cap']
  },
  {
    id: 'tg_og',
    name: 'TELEGRAM OG',
    price: 950,
    category: 'collections',
    tags: ['collections', 'tg'],
    color: '#3B82F6',
    image: 'assets/case_tg_og.jpg',
    drops: ['tg_rocket', 'tg_trophy', 'tg_diamond', 'happy_brownie', 'signet_ring', 'scared_cat', 'astral_shard', 'plush_pepe']
  },
  {
    id: 'mythic_nft',
    name: 'MYTHIC NFT',
    price: 2000,
    category: 'collections',
    tags: ['collections', 'newyear'],
    color: '#8B5CF6',
    image: 'assets/case_mythic_nft.jpg',
    drops: ['stars_650', 'stars_1100', 'snoop_cigar', 'ion_gem', 'astral_shard', 'precious_peach', 'heart_locket', 'plush_pepe']
  }
];

export const LIVE_DROPS_INIT = [
  { user: 'Uwant...', giftId: 'swiss_watch', label: 'Swiss Watch', stars: 1051, rarity: 'legendary', color: '#6366F1' },
  { user: 'Legend', giftId: 'low_rider', label: 'Low Rider', stars: 7498, rarity: 'legendary', color: '#EF4444' },
  { user: 'Egor', giftId: 'happy_brownie', label: 'Brownie', stars: 960, rarity: 'rare', color: '#3B82F6' },
  { user: 'awzent', giftId: 'voodoo_doll', label: 'Voodoo Doll', stars: 2794, rarity: 'epic', color: '#F59E0B' },
  { user: 'trust', giftId: 'snoop_cigar', label: 'Cigar', stars: 1308, rarity: 'epic', color: '#10B981' },
  { user: 'Alonex', giftId: 'magic_potion', label: 'Potion', stars: 2318, rarity: 'rare', color: '#8B5CF6' },
  { user: 'Артём', giftId: 'plush_pepe', label: 'Plush Pepe', stars: 1827, rarity: 'mythic', color: '#06B6D4' },
  { user: 'gmon', giftId: 'durovs_cap', label: "Durov's Cap", stars: 3326, rarity: 'mythic', color: '#EC4899' }
];

export const GAMES = [
  {
    id: 'upgrade',
    title: 'Апгрейд',
    players: 912,
    pvp: false,
    featured: true,
    image: 'assets/upgrade.jpg'
  },
  {
    id: 'storm',
    title: 'Леденцовый Бум',
    players: 418,
    pvp: false,
    image: 'assets/candy.jpg'
  },
  {
    id: 'rocket',
    title: 'Ракетка',
    players: 385,
    pvp: false,
    image: 'assets/rocket.jpg'
  },
  {
    id: 'sports',
    title: 'Спорт',
    players: 1640,
    pvp: false,
    featured: true,
    isLiveSports: true,
    isTab: 'sports',
    image: 'assets/sports.jpg'
  },
  {
    id: 'ufc',
    title: 'UFC Бой',
    players: 1428,
    pvp: true,
    featured: true,
    image: 'assets/ufc.jpg'
  },
  {
    id: 'mansion',
    title: 'Особняк',
    players: 139,
    pvp: false,
    image: 'assets/grave.jpg'
  },
  {
    id: 'mines',
    title: 'Мины',
    players: 173,
    pvp: false,
    image: 'assets/mines.jpg'
  },
  {
    id: 'blackjack',
    title: 'Блэкджек',
    players: 115,
    pvp: false,
    image: 'assets/case_millionaire.jpg'
  },
  {
    id: 'plinko',
    title: 'Plinko',
    players: 234,
    pvp: false,
    image: 'assets/strike.jpg'
  },
  {
    id: 'arena',
    title: 'Арена',
    players: 95,
    pvp: true,
    image: 'assets/farming.jpg'
  }
];

export const TASKS = [
  { id: 't_sub_news', title: 'Подписаться на новости GIFT MONEY', reward: 25, icon: 'news' },
  { id: 't_sub_chat', title: 'Вступить в чат игроков', reward: 25, icon: 'chat' },
  { id: 't_play_3', title: 'Сыграть 3 любые игры', reward: 40, icon: 'game' },
  { id: 't_ton', title: 'Подключить TON-кошелек', reward: 50, icon: 'ton' },
  { id: 't_invite', title: 'Пригласить друга по ссылке', reward: 100, icon: 'ref' }
];

export const LEADERBOARD = [
  { name: 'CryptoWhale', level: 18, stars: 48200, avatar: 'CW' },
  { name: 'PepeKing', level: 15, stars: 31450, avatar: 'PK' },
  { name: 'DarkStar', level: 14, stars: 22900, avatar: 'DS' },
  { name: 'TonHunter', level: 11, stars: 14300, avatar: 'TH' },
  { name: 'Semyon_Pro', level: 9, stars: 9850, avatar: 'SP' },
  { name: 'GiftMaster', level: 8, stars: 6420, avatar: 'GM' },
  { name: 'LuckyFrog', level: 6, stars: 3190, avatar: 'LF' }
];

export function getGiftById(id) {
  return GIFTS.find((g) => g.id === id) || GIFTS[0];
}
