export const GIFTS = [
  // Официальные подарки за Звёзды Telegram (1:1 оригиналы) — 11 шт.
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

  // Паки Telegram Stars — 7 шт.
  { id: 'stars_15', name: '15 ★', stars: 15, rarity: 'common', nft: false, isStars: true, bg: 'linear-gradient(135deg, #272210 0%, #141108 100%)', image: '' },
  { id: 'stars_35', name: '35 ★', stars: 35, rarity: 'common', nft: false, isStars: true, bg: 'linear-gradient(135deg, #2e2611 0%, #161208 100%)', image: '' },
  { id: 'stars_75', name: '75 ★', stars: 75, rarity: 'common', nft: false, isStars: true, bg: 'linear-gradient(135deg, #3b2d12 0%, #1a1408 100%)', image: '' },
  { id: 'stars_180', name: '180 ★', stars: 180, rarity: 'rare', nft: false, isStars: true, bg: 'linear-gradient(135deg, #1d3557 0%, #0d1829 100%)', image: '' },
  { id: 'stars_350', name: '350 ★', stars: 350, rarity: 'rare', nft: false, isStars: true, bg: 'linear-gradient(135deg, #24406b 0%, #0f1b2e 100%)', image: '' },
  { id: 'stars_650', name: '650 ★', stars: 650, rarity: 'epic', nft: false, isStars: true, bg: 'linear-gradient(135deg, #43226b 0%, #1a0d2b 100%)', image: '' },
  { id: 'stars_1100', name: '1 100 ★', stars: 1100, rarity: 'epic', nft: false, isStars: true, bg: 'linear-gradient(135deg, #5c2875 0%, #240e30 100%)', image: '' },

  // Официальные коллекционные NFT подарки Telegram (Fragment) — 122 шт. (HTTP 200 проверены)
  // --- COMMON (35–160 ★) ---
  { id: 'bday_candle', name: 'B-Day Candle', stars: 35, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #272e3f 0%, #141824 100%)', image: 'https://nft.fragment.com/gift/bdaycandle-1.medium.jpg' },
  { id: 'lol_pop', name: 'Lol Pop', stars: 45, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #3b1d36 0%, #1a0f1c 100%)', image: 'https://nft.fragment.com/gift/lolpop-1.medium.jpg' },
  { id: 'candy_cane', name: 'Candy Cane', stars: 50, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4f1c2d 0%, #210b13 100%)', image: 'https://nft.fragment.com/gift/candycane-1.medium.jpg' },
  { id: 'desk_calendar', name: 'Desk Calendar', stars: 55, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #1d3247 0%, #0d1721 100%)', image: 'https://nft.fragment.com/gift/deskcalendar-1.medium.jpg' },
  { id: 'clover_pin', name: 'Clover Pin', stars: 60, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #183d29 0%, #0a1c12 100%)', image: 'https://nft.fragment.com/gift/cloverpin-1.medium.jpg' },
  { id: 'cookie_heart', name: 'Cookie Heart', stars: 65, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #47281e 0%, #1f110d 100%)', image: 'https://nft.fragment.com/gift/cookieheart-1.medium.jpg' },
  { id: 'ginger_cookie', name: 'Ginger Cookie', stars: 70, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4a3118 0%, #21150a 100%)', image: 'https://nft.fragment.com/gift/gingercookie-1.medium.jpg' },
  { id: 'homemade_cake', name: 'Homemade Cake', stars: 75, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #452136 0%, #1f0e18 100%)', image: 'https://nft.fragment.com/gift/homemadecake-1.medium.jpg' },
  { id: 'ice_cream', name: 'Ice Cream', stars: 80, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #1d3e52 0%, #0c1c26 100%)', image: 'https://nft.fragment.com/gift/icecream-1.medium.jpg' },
  { id: 'instant_ramen', name: 'Instant Ramen', stars: 85, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4a2a16 0%, #211209 100%)', image: 'https://nft.fragment.com/gift/instantramen-1.medium.jpg' },
  { id: 'jester_hat', name: 'Jester Hat', stars: 90, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #3a1f52 0%, #190d24 100%)', image: 'https://nft.fragment.com/gift/jesterhat-1.medium.jpg' },
  { id: 'jingle_bells', name: 'Jingle Bells', stars: 95, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4a3b14 0%, #211a08 100%)', image: 'https://nft.fragment.com/gift/jinglebells-1.medium.jpg' },
  { id: 'lunar_snake', name: 'Lunar Snake', stars: 100, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #1f3d28 0%, #0d1c12 100%)', image: 'https://nft.fragment.com/gift/lunarsnake-1.medium.jpg' },
  { id: 'mood_pack', name: 'Mood Pack', stars: 105, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #2b2952 0%, #121126 100%)', image: 'https://nft.fragment.com/gift/moodpack-1.medium.jpg' },
  { id: 'party_sparkler', name: 'Party Sparkler', stars: 110, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4f3116 0%, #241509 100%)', image: 'https://nft.fragment.com/gift/partysparkler-1.medium.jpg' },
  { id: 'pet_snake', name: 'Pet Snake', stars: 115, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #1a3f3a 0%, #0a1f1c 100%)', image: 'https://nft.fragment.com/gift/petsnake-1.medium.jpg' },
  { id: 'pool_float', name: 'Pool Float', stars: 120, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #163d54 0%, #091d29 100%)', image: 'https://nft.fragment.com/gift/poolfloat-1.medium.jpg' },
  { id: 'snake_box', name: 'Snake Box', stars: 125, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #333d1e 0%, #161b0c 100%)', image: 'https://nft.fragment.com/gift/snakebox-1.medium.jpg' },
  { id: 'snow_mittens', name: 'Snow Mittens', stars: 130, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #1c3654 0%, #0b1826 100%)', image: 'https://nft.fragment.com/gift/snowmittens-1.medium.jpg' },
  { id: 'spiced_wine', name: 'Spiced Wine', stars: 135, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4a1929 0%, #210a12 100%)', image: 'https://nft.fragment.com/gift/spicedwine-1.medium.jpg' },
  { id: 'star_notepad', name: 'Star Notepad', stars: 140, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #3d3316 0%, #1c1709 100%)', image: 'https://nft.fragment.com/gift/starnotepad-1.medium.jpg' },
  { id: 'tama_gadget', name: 'Tama Gadget', stars: 145, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #2b2452 0%, #120e26 100%)', image: 'https://nft.fragment.com/gift/tamagadget-1.medium.jpg' },
  { id: 'whip_cupcake', name: 'Whip Cupcake', stars: 150, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4d213d 0%, #240e1c 100%)', image: 'https://nft.fragment.com/gift/whipcupcake-1.medium.jpg' },
  { id: 'winter_wreath', name: 'Winter Wreath', stars: 155, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #183b2a 0%, #0a1c13 100%)', image: 'https://nft.fragment.com/gift/winterwreath-1.medium.jpg' },
  { id: 'xmas_stocking', name: 'Xmas Stocking', stars: 160, rarity: 'common', nft: true, bg: 'linear-gradient(135deg, #4f1c20 0%, #240b0d 100%)', image: 'https://nft.fragment.com/gift/xmasstocking-1.medium.jpg' },

  // --- RARE (180–650 ★) ---
  { id: 'big_year', name: 'Big Year', stars: 180, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #1f365c 0%, #0d1729 100%)', image: 'https://nft.fragment.com/gift/bigyear-1.medium.jpg' },
  { id: 'bow_tie', name: 'Bow Tie', stars: 195, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #2f2347 0%, #140e21 100%)', image: 'https://nft.fragment.com/gift/bowtie-1.medium.jpg' },
  { id: 'bunny_muffin', name: 'Bunny Muffin', stars: 210, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4f2544 0%, #24101e 100%)', image: 'https://nft.fragment.com/gift/bunnymuffin-1.medium.jpg' },
  { id: 'chill_flame', name: 'Chill Flame', stars: 220, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #1a3b5e 0%, #0a192b 100%)', image: 'https://nft.fragment.com/gift/chillflame-1.medium.jpg' },
  { id: 'easter_egg', name: 'Easter Egg', stars: 235, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #2b4534 0%, #122117 100%)', image: 'https://nft.fragment.com/gift/easteregg-1.medium.jpg' },
  { id: 'eternal_candle', name: 'Eternal Candle', stars: 250, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4d3018 0%, #24150a 100%)', image: 'https://nft.fragment.com/gift/eternalcandle-1.medium.jpg' },
  { id: 'faith_amulet', name: 'Faith Amulet', stars: 260, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #1f424a 0%, #0c1f24 100%)', image: 'https://nft.fragment.com/gift/faithamulet-1.medium.jpg' },
  { id: 'fine_pen', name: 'Fine Pen', stars: 275, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #262e42 0%, #10141f 100%)', image: 'https://nft.fragment.com/gift/finepen-1.medium.jpg' },
  { id: 'fresh_socks', name: 'Fresh Socks', stars: 290, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #1b423c 0%, #0a1f1c 100%)', image: 'https://nft.fragment.com/gift/freshsocks-1.medium.jpg' },
  { id: 'hanging_star', name: 'Hanging Star', stars: 310, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4a3c16 0%, #211b09 100%)', image: 'https://nft.fragment.com/gift/hangingstar-1.medium.jpg' },
  { id: 'holiday_drink', name: 'Holiday Drink', stars: 325, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4d2224 0%, #240e0f 100%)', image: 'https://nft.fragment.com/gift/holidaydrink-1.medium.jpg' },
  { id: 'hypno_lollipop', name: 'Hypno Lollipop', stars: 340, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #421f57 0%, #1d0c29 100%)', image: 'https://nft.fragment.com/gift/hypnolollipop-1.medium.jpg' },
  { id: 'input_key', name: 'Input Key', stars: 355, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #1d354f 0%, #0b1624 100%)', image: 'https://nft.fragment.com/gift/inputkey-1.medium.jpg' },
  { id: 'jack_in_the_box', name: 'Jack-in-the-Box', stars: 370, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #47254d 0%, #1f0f24 100%)', image: 'https://nft.fragment.com/gift/jackinthebox-1.medium.jpg' },
  { id: 'happy_brownie', name: 'Happy Brownie', stars: 390, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #6b4b15 0%, #302008 100%)', image: 'https://nft.fragment.com/gift/happybrownie-1.medium.jpg' },
  { id: 'money_pot', name: 'Money Pot', stars: 410, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #69301e 0%, #2e130c 100%)', image: 'https://nft.fragment.com/gift/moneypot-1.medium.jpg' },
  { id: 'jolly_chimp', name: 'Jolly Chimp', stars: 425, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4f3518 0%, #24170a 100%)', image: 'https://nft.fragment.com/gift/jollychimp-1.medium.jpg' },
  { id: 'joyful_bundle', name: 'Joyful Bundle', stars: 440, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4a1e38 0%, #210c19 100%)', image: 'https://nft.fragment.com/gift/joyfulbundle-1.medium.jpg' },
  { id: 'love_candle', name: 'Love Candle', stars: 455, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #541c31 0%, #260b15 100%)', image: 'https://nft.fragment.com/gift/lovecandle-1.medium.jpg' },
  { id: 'lush_bouquet', name: 'Lush Bouquet', stars: 470, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #1b4730 0%, #0a2115 100%)', image: 'https://nft.fragment.com/gift/lushbouquet-1.medium.jpg' },
  { id: 'moon_pendant', name: 'Moon Pendant', stars: 485, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #252c59 0%, #0f1229 100%)', image: 'https://nft.fragment.com/gift/moonpendant-1.medium.jpg' },
  { id: 'mousse_cake', name: 'Mousse Cake', stars: 500, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4a243d 0%, #210e1b 100%)', image: 'https://nft.fragment.com/gift/moussecake-1.medium.jpg' },
  { id: 'perfume_bottle', name: 'Perfume Bottle', stars: 520, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4b2559 0%, #1d0e26 100%)', image: 'https://nft.fragment.com/gift/perfumebottle-1.medium.jpg' },
  { id: 'restless_jar', name: 'Restless Jar', stars: 540, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #1f4742 0%, #0d211f 100%)', image: 'https://nft.fragment.com/gift/restlessjar-1.medium.jpg' },
  { id: 'sakura_flower', name: 'Sakura Flower', stars: 560, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #592643 0%, #29101f 100%)', image: 'https://nft.fragment.com/gift/sakuraflower-1.medium.jpg' },
  { id: 'santa_hat', name: 'Santa Hat', stars: 580, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #591c22 0%, #290b0e 100%)', image: 'https://nft.fragment.com/gift/santahat-1.medium.jpg' },
  { id: 'spring_basket', name: 'Spring Basket', stars: 600, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #274a29 0%, #102112 100%)', image: 'https://nft.fragment.com/gift/springbasket-1.medium.jpg' },
  { id: 'spy_agaric', name: 'Spy Agaric', stars: 615, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #4f201d 0%, #240d0b 100%)', image: 'https://nft.fragment.com/gift/spyagaric-1.medium.jpg' },
  { id: 'magic_potion', name: 'Magic Potion', stars: 630, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #37226b 0%, #160d30 100%)', image: 'https://nft.fragment.com/gift/magicpotion-1.medium.jpg' },
  { id: 'vice_cream', name: 'Vice Cream', stars: 650, rarity: 'rare', nft: true, bg: 'linear-gradient(135deg, #451e54 0%, #1e0c26 100%)', image: 'https://nft.fragment.com/gift/vicecream-1.medium.jpg' },

  // --- EPIC (750–2 200 ★) ---
  { id: 'berry_box', name: 'Berry Box', stars: 750, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #4f1c3a 0%, #240b19 100%)', image: 'https://nft.fragment.com/gift/berrybox-1.medium.jpg' },
  { id: 'bling_binky', name: 'Bling Binky', stars: 790, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #4f4117 0%, #241d09 100%)', image: 'https://nft.fragment.com/gift/blingbinky-1.medium.jpg' },
  { id: 'crystal_ball', name: 'Crystal Ball', stars: 840, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #2b2763 0%, #12102e 100%)', image: 'https://nft.fragment.com/gift/crystalball-1.medium.jpg' },
  { id: 'cupid_charm', name: 'Cupid Charm', stars: 880, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #59203a 0%, #290d1a 100%)', image: 'https://nft.fragment.com/gift/cupidcharm-1.medium.jpg' },
  { id: 'eternal_rose', name: 'Eternal Rose', stars: 920, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #571928 0%, #290a12 100%)', image: 'https://nft.fragment.com/gift/eternalrose-1.medium.jpg' },
  { id: 'evil_eye', name: 'Evil Eye', stars: 960, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #163b5e 0%, #091b2e 100%)', image: 'https://nft.fragment.com/gift/evileye-1.medium.jpg' },
  { id: 'flying_broom', name: 'Flying Broom', stars: 1000, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #3c2259 0%, #1a0e29 100%)', image: 'https://nft.fragment.com/gift/flyingbroom-1.medium.jpg' },
  { id: 'hex_pot', name: 'Hex Pot', stars: 1050, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #294524 0%, #11210f 100%)', image: 'https://nft.fragment.com/gift/hexpot-1.medium.jpg' },
  { id: 'sleigh_bell', name: 'Sleigh Bell', stars: 1100, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #456835 0%, #1e3116 100%)', image: 'https://nft.fragment.com/gift/sleighbell-1.medium.jpg' },
  { id: 'jelly_bunny', name: 'Jelly Bunny', stars: 1140, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #4a2357 0%, #210e29 100%)', image: 'https://nft.fragment.com/gift/jellybunny-1.medium.jpg' },
  { id: 'pretty_posy', name: 'Pretty Posy', stars: 1180, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #2b6b64 0%, #12332f 100%)', image: 'https://nft.fragment.com/gift/prettyposy-1.medium.jpg' },
  { id: 'kissed_frog', name: 'Kissed Frog', stars: 1220, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #1d4f32 0%, #0b2416 100%)', image: 'https://nft.fragment.com/gift/kissedfrog-1.medium.jpg' },
  { id: 'love_potion', name: 'Love Potion', stars: 1280, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #5c1e42 0%, #290b1d 100%)', image: 'https://nft.fragment.com/gift/lovepotion-1.medium.jpg' },
  { id: 'lucky_locket', name: 'Lucky Locket', stars: 1320, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #4a3f16 0%, #211c08 100%)', image: 'https://nft.fragment.com/gift/luckylocket-1.medium.jpg' },
  { id: 'mad_pumpkin', name: 'Mad Pumpkin', stars: 1360, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #5c3012 0%, #291407 100%)', image: 'https://nft.fragment.com/gift/madpumpkin-1.medium.jpg' },
  { id: 'signet_ring', name: 'Signet Ring', stars: 1400, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #1e3b5c 0%, #0d1b2b 100%)', image: 'https://nft.fragment.com/gift/signetring-1.medium.jpg' },
  { id: 'snow_globe', name: 'Snow Globe', stars: 1450, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #19445e 0%, #0a1f2e 100%)', image: 'https://nft.fragment.com/gift/snowglobe-1.medium.jpg' },
  { id: 'record_player', name: 'Record Player', stars: 1500, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #2e2a45 0%, #141221 100%)', image: 'https://nft.fragment.com/gift/recordplayer-1.medium.jpg' },
  { id: 'scared_cat', name: 'Scared Cat', stars: 1550, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #693b1a 0%, #2e1809 100%)', image: 'https://nft.fragment.com/gift/scaredcat-1.medium.jpg' },
  { id: 'sharp_tongue', name: 'Sharp Tongue', stars: 1620, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #5e1d2e 0%, #2b0c14 100%)', image: 'https://nft.fragment.com/gift/sharptongue-1.medium.jpg' },
  { id: 'skull_flower', name: 'Skull Flower', stars: 1680, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #3c224f 0%, #1a0d24 100%)', image: 'https://nft.fragment.com/gift/skullflower-1.medium.jpg' },
  { id: 'swag_bag', name: 'Swag Bag', stars: 1750, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #473914 0%, #211a08 100%)', image: 'https://nft.fragment.com/gift/swagbag-1.medium.jpg' },
  { id: 'timeless_book', name: 'Timeless Book', stars: 1820, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #362c4d 0%, #171224 100%)', image: 'https://nft.fragment.com/gift/timelessbook-1.medium.jpg' },
  { id: 'top_hat', name: 'Top Hat', stars: 1880, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #272d3d 0%, #10131c 100%)', image: 'https://nft.fragment.com/gift/tophat-1.medium.jpg' },
  { id: 'toy_bear', name: 'Toy Bear', stars: 1940, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #4f321e 0%, #24160c 100%)', image: 'https://nft.fragment.com/gift/toybear-1.medium.jpg' },
  { id: 'trapped_heart', name: 'Trapped Heart', stars: 2000, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #5c192b 0%, #2b0a13 100%)', image: 'https://nft.fragment.com/gift/trappedheart-1.medium.jpg' },
  { id: 'valentine_box', name: 'Valentine Box', stars: 2050, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #5e203e 0%, #2b0d1b 100%)', image: 'https://nft.fragment.com/gift/valentinebox-1.medium.jpg' },
  { id: 'witch_hat', name: 'Witch Hat', stars: 2100, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #331d52 0%, #160b26 100%)', image: 'https://nft.fragment.com/gift/witchhat-1.medium.jpg' },
  { id: 'snoop_cigar', name: 'Snoop Cigar', stars: 2150, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #2c3539 0%, #13181b 100%)', image: 'https://nft.fragment.com/gift/snoopcigar-1.medium.jpg' },
  { id: 'voodoo_doll', name: 'Voodoo Doll', stars: 2200, rarity: 'epic', nft: true, bg: 'linear-gradient(135deg, #4d2e73 0%, #211236 100%)', image: 'https://nft.fragment.com/gift/voodoodoll-1.medium.jpg' },

  // --- LEGENDARY (2 500–5 800 ★) ---
  { id: 'artisan_brick', name: 'Artisan Brick', stars: 2500, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #592d19 0%, #29130a 100%)', image: 'https://nft.fragment.com/gift/artisanbrick-1.medium.jpg' },
  { id: 'bonded_ring', name: 'Bonded Ring', stars: 2650, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1d4059 0%, #0b1c29 100%)', image: 'https://nft.fragment.com/gift/bondedring-1.medium.jpg' },
  { id: 'diamond_ring', name: 'Diamond Ring', stars: 2800, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #164b6b 0%, #082030 100%)', image: 'https://nft.fragment.com/gift/diamondring-1.medium.jpg' },
  { id: 'electric_skull', name: 'Electric Skull', stars: 2950, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #28245e 0%, #100e2b 100%)', image: 'https://nft.fragment.com/gift/electricskull-1.medium.jpg' },
  { id: 'gem_signet', name: 'Gem Signet', stars: 3100, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1b4f4a 0%, #0a2422 100%)', image: 'https://nft.fragment.com/gift/gemsignet-1.medium.jpg' },
  { id: 'genie_lamp', name: 'Genie Lamp', stars: 3250, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #594414 0%, #291e07 100%)', image: 'https://nft.fragment.com/gift/genielamp-1.medium.jpg' },
  { id: 'ionic_dryer', name: 'Ionic Dryer', stars: 3350, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1c3f5e 0%, #0a1b2b 100%)', image: 'https://nft.fragment.com/gift/ionicdryer-1.medium.jpg' },
  { id: 'victory_medal', name: 'Victory Medal', stars: 3450, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #5e4714 0%, #2b2007 100%)', image: 'https://nft.fragment.com/gift/victorymedal-1.medium.jpg' },
  { id: 'mighty_arm', name: 'Mighty Arm', stars: 3550, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #5e221e 0%, #2b0e0c 100%)', image: 'https://nft.fragment.com/gift/mightyarm-1.medium.jpg' },
  { id: 'snoop_dogg', name: 'Snoop Dogg', stars: 3650, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #2d3847 0%, #12171f 100%)', image: 'https://nft.fragment.com/gift/snoopdogg-1.medium.jpg' },
  { id: 'khabibs_papakha', name: "Khabib's Papakha", stars: 3750, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #4f3d28 0%, #241b11 100%)', image: 'https://nft.fragment.com/gift/khabibspapakha-1.medium.jpg' },
  { id: 'ufc_strike', name: 'UFC Strike', stars: 3800, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #631c24 0%, #2e0b0f 100%)', image: 'https://nft.fragment.com/gift/ufcstrike-1.medium.jpg' },
  { id: 'liberty_figure', name: 'Liberty Figure', stars: 3900, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1b4f41 0%, #0a241d 100%)', image: 'https://nft.fragment.com/gift/libertyfigure-1.medium.jpg' },
  { id: 'stellar_rocket', name: 'Stellar Rocket', stars: 4050, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1b3863 0%, #0b182e 100%)', image: 'https://nft.fragment.com/gift/stellarrocket-1.medium.jpg' },
  { id: 'light_sword', name: 'Light Sword', stars: 4200, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #16486b 0%, #082033 100%)', image: 'https://nft.fragment.com/gift/lightsword-1.medium.jpg' },
  { id: 'algorithm_cup', name: 'Algorithm Cup', stars: 4350, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1f3c66 0%, #0d1a30 100%)', image: 'https://nft.fragment.com/gift/algorithmcup-1.medium.jpg' },
  { id: 'durovs_glasses', name: "Durov's Glasses", stars: 4500, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1a355e 0%, #0a172b 100%)', image: 'https://nft.fragment.com/gift/durovsglasses-1.medium.jpg' },
  { id: 'resistance_dog', name: 'Resistance Dog', stars: 4600, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #27324f 0%, #101524 100%)', image: 'https://nft.fragment.com/gift/resistancedog-1.medium.jpg' },
  { id: 'mini_oscar', name: 'Mini Oscar', stars: 4700, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #6b5214 0%, #2b2006 100%)', image: 'https://nft.fragment.com/gift/minioscar-1.medium.jpg' },
  { id: 'myth_mask', name: 'Myth Mask', stars: 4800, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #3c225e 0%, #190d2b 100%)', image: 'https://nft.fragment.com/gift/mythmask-1.medium.jpg' },
  { id: 'nail_bracelet', name: 'Nail Bracelet', stars: 4900, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #4f3e22 0%, #241b0e 100%)', image: 'https://nft.fragment.com/gift/nailbracelet-1.medium.jpg' },
  { id: 'neko_helmet', name: 'Neko Helmet', stars: 5000, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #452459 0%, #1e0e29 100%)', image: 'https://nft.fragment.com/gift/nekohelmet-1.medium.jpg' },
  { id: 'rare_bird', name: 'Rare Bird', stars: 5100, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1b4a5e 0%, #0a202b 100%)', image: 'https://nft.fragment.com/gift/rarebird-1.medium.jpg' },
  { id: 'sky_stilettos', name: 'Sky Stilettos', stars: 5200, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #1b4269 0%, #0a1c30 100%)', image: 'https://nft.fragment.com/gift/skystilettos-1.medium.jpg' },
  { id: 'surge_board', name: 'Surge Board', stars: 5250, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #164f5e 0%, #08242b 100%)', image: 'https://nft.fragment.com/gift/surgeboard-1.medium.jpg' },
  { id: 'vintage_cigar', name: 'Vintage Cigar', stars: 5300, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #4a311e 0%, #21150c 100%)', image: 'https://nft.fragment.com/gift/vintagecigar-1.medium.jpg' },
  { id: 'westside_sign', name: 'Westside Sign', stars: 5350, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #3b3052 0%, #191324 100%)', image: 'https://nft.fragment.com/gift/westsidesign-1.medium.jpg' },
  { id: 'heroic_helmet', name: 'Heroic Helmet', stars: 5400, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #59261b 0%, #29100a 100%)', image: 'https://nft.fragment.com/gift/heroichelmet-1.medium.jpg' },
  { id: 'loot_bag', name: 'Loot Bag', stars: 5480, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #3c1f63 0%, #180b29 100%)', image: 'https://nft.fragment.com/gift/lootbag-1.medium.jpg' },
  { id: 'low_rider', name: 'Low Rider', stars: 5580, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #2b546b 0%, #112430 100%)', image: 'https://nft.fragment.com/gift/lowrider-1.medium.jpg' },
  { id: 'ion_gem', name: 'Ion Gem', stars: 5680, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #16496b 0%, #091f2e 100%)', image: 'https://nft.fragment.com/gift/iongem-1.medium.jpg' },
  { id: 'swiss_watch', name: 'Swiss Watch', stars: 5800, rarity: 'legendary', nft: true, bg: 'linear-gradient(135deg, #245c5a 0%, #0e2827 100%)', image: 'https://nft.fragment.com/gift/swisswatch-1.medium.jpg' },

  // --- MYTHIC (6 800–12 000 ★) ---
  { id: 'astral_shard', name: 'Astral Shard', stars: 6800, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #4b1f75 0%, #1d0a30 100%)', image: 'https://nft.fragment.com/gift/astralshard-1.medium.jpg' },
  { id: 'precious_peach', name: 'Precious Peach', stars: 7800, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #752742 0%, #300d1a 100%)', image: 'https://nft.fragment.com/gift/preciouspeach-1.medium.jpg' },
  { id: 'durovs_cap', name: "Durov's Cap", stars: 9000, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #1a3f6e 0%, #0a192e 100%)', image: 'https://nft.fragment.com/gift/durovscap-1.medium.jpg' },
  { id: 'heart_locket', name: 'Heart Locket', stars: 10500, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #7a182d 0%, #330811 100%)', image: 'https://nft.fragment.com/gift/heartlocket-1.medium.jpg' },
  { id: 'plush_pepe', name: 'Plush Pepe', stars: 12000, rarity: 'mythic', nft: true, bg: 'linear-gradient(135deg, #1f5c2e 0%, #0b2612 100%)', image: 'https://nft.fragment.com/gift/plushpepe-1.medium.jpg' }
];

export const CASES = [
  // Бесплатные (3) — строго сбалансированы (15–260 ★, без дорогих NFT)
  {
    id: 'free',
    name: 'ПОДАРОК ДНЯ',
    price: 0,
    category: 'free',
    tags: ['free'],
    color: '#FFB800',
    image: 'assets/case_free.jpg',
    cooldownMs: 3600000,
    drops: ['tg_heart', 'tg_bear', 'stars_15', 'tg_gift_box', 'tg_rose', 'bday_candle', 'lol_pop', 'tg_cake', 'tg_bouquet', 'clover_pin', 'cookie_heart', 'ice_cream', 'tg_trophy', 'star_notepad']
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
    drops: ['tg_bear', 'tg_rose', 'bday_candle', 'lol_pop', 'tg_rocket', 'desk_calendar', 'mood_pack', 'party_sparkler', 'pool_float', 'tg_diamond', 'tama_gadget', 'big_year', 'bow_tie', 'chill_flame']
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
    drops: ['tg_heart', 'tg_gift_box', 'candy_cane', 'ginger_cookie', 'tg_champagne', 'jingle_bells', 'snow_mittens', 'spiced_wine', 'winter_wreath', 'xmas_stocking', 'eternal_candle', 'faith_amulet']
  },

  // Платные (6) — потолок макс. приза ~4.5–5.2× от цены кейса
  {
    id: 'lucky',
    name: 'УДАЧЛИВЫЙ КЕЙС',
    price: 50,
    category: 'paid',
    tags: ['newyear'],
    color: '#22C55E',
    image: 'assets/case_lucky.jpg',
    drops: ['tg_heart', 'tg_bear', 'tg_gift_box', 'tg_rose', 'stars_35', 'bday_candle', 'lol_pop', 'candy_cane', 'tg_cake', 'tg_champagne', 'homemade_cake', 'instant_ramen', 'tg_ring', 'whip_cupcake', 'bunny_muffin', 'eternal_candle']
  },
  {
    id: 'neon',
    name: 'НЕОН БОКС',
    price: 120,
    category: 'paid',
    tags: ['tg'],
    color: '#6366F1',
    image: 'assets/case_neon.jpg',
    drops: ['tg_rocket', 'tg_champagne', 'stars_75', 'tg_trophy', 'tg_ring', 'tg_diamond', 'jester_hat', 'lunar_snake', 'stars_180', 'chill_flame', 'hypno_lollipop', 'input_key', 'perfume_bottle', 'santa_hat']
  },
  {
    id: 'cyber_pepe',
    name: 'CYBER PEPE',
    price: 250,
    category: 'paid',
    tags: ['tg'],
    color: '#3B82F6',
    image: 'assets/case_cyber_pepe.jpg',
    drops: ['tg_trophy', 'tg_diamond', 'stars_180', 'easter_egg', 'fine_pen', 'fresh_socks', 'stars_350', 'happy_brownie', 'money_pot', 'jolly_chimp', 'moon_pendant', 'magic_potion', 'crystal_ball', 'evil_eye', 'pretty_posy']
  },
  {
    id: 'dark_black',
    name: 'DARK BLACK',
    price: 450,
    category: 'paid',
    tags: ['newyear'],
    color: '#A855F7',
    image: 'assets/case_dark_black.jpg',
    drops: ['stars_180', 'holiday_drink', 'stars_350', 'jack_in_the_box', 'restless_jar', 'spy_agaric', 'vice_cream', 'stars_650', 'flying_broom', 'hex_pot', 'mad_pumpkin', 'scared_cat', 'skull_flower', 'witch_hat']
  },
  {
    id: 'ton_whale',
    name: 'TON WHALE',
    price: 700,
    category: 'paid',
    tags: ['tg'],
    color: '#0098EA',
    image: 'assets/case_ton_whale.jpg',
    drops: ['stars_350', 'lush_bouquet', 'mousse_cake', 'sakura_flower', 'stars_650', 'berry_box', 'bling_binky', 'eternal_rose', 'sleigh_bell', 'signet_ring', 'snow_globe', 'record_player', 'bonded_ring', 'diamond_ring', 'ionic_dryer']
  },
  {
    id: 'millionaire',
    name: 'MILLIONAIRE',
    price: 1500,
    category: 'paid',
    tags: ['collections'],
    color: '#FFB800',
    image: 'assets/case_millionaire.jpg',
    drops: ['stars_650', 'stars_1100', 'lucky_locket', 'swag_bag', 'top_hat', 'trapped_heart', 'artisan_brick', 'gem_signet', 'genie_lamp', 'mini_oscar', 'nail_bracelet', 'loot_bag', 'swiss_watch', 'astral_shard']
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
    drops: ['stars_350', 'happy_brownie', 'money_pot', 'stars_650', 'cupid_charm', 'sharp_tongue', 'toy_bear', 'snoop_cigar', 'electric_skull', 'victory_medal', 'mighty_arm', 'snoop_dogg', 'khabibs_papakha', 'ufc_strike']
  },
  {
    id: 'tg_og',
    name: 'TELEGRAM OG',
    price: 950,
    category: 'collections',
    tags: ['collections', 'tg'],
    color: '#3B82F6',
    image: 'assets/case_tg_og.jpg',
    drops: ['stars_350', 'spring_basket', 'stars_650', 'jelly_bunny', 'kissed_frog', 'love_potion', 'timeless_book', 'valentine_box', 'voodoo_doll', 'liberty_figure', 'stellar_rocket', 'light_sword', 'algorithm_cup', 'durovs_glasses', 'resistance_dog']
  },
  {
    id: 'mythic_nft',
    name: 'MYTHIC NFT',
    price: 2000,
    category: 'collections',
    tags: ['collections', 'newyear'],
    color: '#8B5CF6',
    image: 'assets/case_mythic_nft.jpg',
    drops: ['stars_650', 'stars_1100', 'myth_mask', 'neko_helmet', 'rare_bird', 'sky_stilettos', 'surge_board', 'vintage_cigar', 'westside_sign', 'heroic_helmet', 'low_rider', 'ion_gem', 'astral_shard', 'precious_peach', 'durovs_cap', 'heart_locket', 'plush_pepe']
  }
];

export const LIVE_DROPS_INIT = [
  { user: 'Uwant...', giftId: 'swiss_watch', label: 'Swiss Watch', stars: 5800, rarity: 'legendary', color: '#6366F1' },
  { user: 'Legend', giftId: 'ufc_strike', label: 'UFC Strike', stars: 3800, rarity: 'legendary', color: '#EF4444' },
  { user: 'Egor', giftId: 'happy_brownie', label: 'Brownie', stars: 390, rarity: 'rare', color: '#3B82F6' },
  { user: 'awzent', giftId: 'voodoo_doll', label: 'Voodoo Doll', stars: 2200, rarity: 'epic', color: '#F59E0B' },
  { user: 'trust', giftId: 'snoop_cigar', label: 'Cigar', stars: 2150, rarity: 'epic', color: '#10B981' },
  { user: 'Alonex', giftId: 'magic_potion', label: 'Potion', stars: 630, rarity: 'rare', color: '#8B5CF6' },
  { user: 'Артём', giftId: 'plush_pepe', label: 'Plush Pepe', stars: 12000, rarity: 'mythic', color: '#06B6D4' },
  { user: 'gmon', giftId: 'durovs_cap', label: "Durov's Cap", stars: 9000, rarity: 'mythic', color: '#EC4899' }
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
