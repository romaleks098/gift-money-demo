import { getGiftById } from './catalog.js';

export function tgStarSvg(size = 18, uid = '') {
  const sfx = uid || String(size);
  return `<svg class="tg-star-svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="tgsO_${sfx}" x1="18" y1="6" x2="48" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFE24D"/>
        <stop offset="52%" stop-color="#FFB319"/>
        <stop offset="100%" stop-color="#F27900"/>
      </linearGradient>
      <linearGradient id="tgsS_${sfx}" x1="16" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#FFD43B" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="M32 5.2c2.1 0 4.1 1.2 5 3.1l5.7 11.6c.8 1.5 2.2 2.6 3.9 2.8l12.8 1.9c2.1.3 3.9 1.8 4.6 3.8.7 2.1.1 4.3-1.5 5.8l-9.2 9c-1.2 1.2-1.8 2.9-1.5 4.6l2.2 12.7c.4 2.1-.5 4.3-2.3 5.6-1.8 1.3-4.1 1.4-6 .4L34.6 60.5c-1.6-.8-3.6-.8-5.2 0L18.3 66.5c-1.9 1-4.2.9-6-.4-1.8-1.3-2.7-3.5-2.3-5.6l2.2-12.7c.3-1.7-.3-3.4-1.5-4.6l-9.2-9c-1.6-1.5-2.2-3.7-1.5-5.8.7-2 2.5-3.5 4.6-3.8l12.8-1.9c1.7-.2 3.1-1.3 3.9-2.8L27 8.3c.9-1.9 2.9-3.1 5-3.1z" transform="translate(0 -2) scale(1 0.9)" fill="url(#tgsO_${sfx})" stroke="#DF7000" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M32 9.5c.8 0 1.6.5 2 1.2l4.7 9.5c.6 1.2 1.7 2.1 3.1 2.3l10.2 1.5c.2 0 .3.1.4.2L30.5 34.5 11.6 24.2c.1-.1.2-.2.4-.2l10.2-1.5c1.4-.2 2.5-1.1 3.1-2.3l4.7-9.5c.4-.7 1.2-1.2 2-1.2z" transform="translate(0 -1.5) scale(1 0.92)" fill="url(#tgsS_${sfx})"/>
  </svg>`;
}

export const UI_ICONS = {
  star: tgStarSvg(16, 'ui'),
  ton: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M12 3L4 9.5 12 21l8-11.5L12 3z" fill="#0098EA" stroke="#7DD3FC" stroke-width="1.4" stroke-linejoin="round"/><path d="M4 9.5h16M12 3v18" stroke="rgba(255,255,255,0.45)" stroke-width="1.1"/></svg>`,
  bolt: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M13 2L4.5 13.5H11l-1 8.5 9.5-12H13V2z" fill="#A3FF12" stroke="#D9FF80" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  rocket: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M14.5 3.5c3.5 0 6 2.5 6 6-2 3.5-5.5 6.5-9.5 8.5l-4.5-4.5c2-4 5-7.5 8-10z" fill="#A3FF12" stroke="#fff" stroke-width="1.3"/><circle cx="15" cy="9" r="2" fill="#050507"/><path d="M6.5 13.5L3 17l4 4 3.5-3.5" fill="#9333EA"/></svg>`,
  diamond: `<svg class="svg-ico-lg" viewBox="0 0 32 32" fill="none"><path d="M9 6h14l5 7-12 14L4 13l5-7z" fill="url(#diamG)" stroke="#A3FF12" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 13h24M9 6l3 7 4 14 4-14 3-7" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/><defs><linearGradient id="diamG" x1="4" y1="6" x2="28" y2="27"><stop stop-color="#38BDF8"/><stop offset="1" stop-color="#A3FF12"/></linearGradient></defs></svg>`,
  bomb: `<svg class="svg-ico-lg" viewBox="0 0 32 32" fill="none"><circle cx="14" cy="18" r="9" fill="#1F2430" stroke="#FF3B4E" stroke-width="2"/><path d="M19 11l3-3M22 6l2-2M25 9l2-1M21 5l-1-2" stroke="#FFB800" stroke-width="2" stroke-linecap="round"/><circle cx="11" cy="15" r="2" fill="rgba(255,255,255,0.25)"/></svg>`,
  pickaxe: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M4 20L15 9M9 5c3.5-1.5 7.5 0 10 4-3-1-6-.5-8 1.5L9 5z" stroke="#A3FF12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  plane: `<svg class="svg-ico-lg" viewBox="0 0 36 36" fill="none"><path d="M32 10L6 18l8 3 4 9 3-7 7 3 4-16z" fill="#A3FF12" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
  planeCrash: `<svg class="svg-ico-lg" viewBox="0 0 36 36" fill="none"><path d="M18 4l3.5 7.5L30 10l-4.5 7 6.5 5-8 2-2 8-5-6.5-7 3.5 2.5-8L5 16l8-2.5L18 4z" fill="#FF3B4E" stroke="#FFB800" stroke-width="1.4"/></svg>`,
  tombstone: `<svg class="svg-ico-lg" viewBox="0 0 36 36" fill="none"><path d="M8 29V15a10 10 0 0120 0v14H8z" fill="#181B26" stroke="#475569" stroke-width="1.8"/><rect x="5" y="28" width="26" height="4" rx="2" fill="#0F111A"/><path d="M18 12v8M14 16h8" stroke="#64748B" stroke-width="2" stroke-linecap="round"/></svg>`,
  skull: `<svg class="svg-ico-lg" viewBox="0 0 36 36" fill="none"><path d="M18 6c-6.5 0-11 4.4-11 10 0 3.4 1.6 6.2 4 8v4h14v-4c2.4-1.8 4-4.6 4-8 0-5.6-4.5-10-11-10z" fill="#2A1218" stroke="#FF3B4E" stroke-width="2"/><circle cx="13.5" cy="16.5" r="2.3" fill="#FF3B4E"/><circle cx="22.5" cy="16.5" r="2.3" fill="#FF3B4E"/><path d="M15 24v4M18 24v4M21 24v4" stroke="#FF3B4E" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  tractor: `<svg style="width:68px;height:68px" viewBox="0 0 64 64" fill="none"><rect x="16" y="20" width="20" height="18" rx="4" fill="#A3FF12" stroke="#fff" stroke-width="2"/><rect x="20" y="23" width="12" height="9" rx="2" fill="#090D07"/><path d="M36 28h14a4 4 0 014 4v8H36V28z" fill="#84CC16" stroke="#fff" stroke-width="2"/><rect x="44" y="18" width="4" height="10" rx="2" fill="#E2E8F0"/><circle cx="22" cy="44" r="10" fill="#13161F" stroke="#A3FF12" stroke-width="3"/><circle cx="22" cy="44" r="4" fill="#A3FF12"/><circle cx="48" cy="46" r="7" fill="#13161F" stroke="#A3FF12" stroke-width="2.5"/><circle cx="48" cy="46" r="2.5" fill="#A3FF12"/></svg>`,
  candyBomb: `<svg style="width:74px;height:74px" viewBox="0 0 72 72" fill="none"><defs><linearGradient id="cbG" x1="12" y1="18" x2="58" y2="64"><stop stop-color="#FF3B4E"/><stop offset="0.35" stop-color="#FFB800"/><stop offset="0.7" stop-color="#22C55E"/><stop offset="1" stop-color="#9333EA"/></linearGradient></defs><path d="M44 18c4-6 10-8 14-4" stroke="#FF3B4E" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="14" r="4" fill="#FFB800"/><circle cx="34" cy="40" r="22" fill="url(#cbG)" stroke="#fff" stroke-width="2.2"/><ellipse cx="26" cy="31" rx="6" ry="3.5" transform="rotate(-30 26 31)" fill="rgba(255,255,255,0.45)"/></svg>`,
  trophy: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M7 4h10v6a5 5 0 01-10 0V4z" fill="#FFB800" stroke="#FFE066" stroke-width="1.4"/><path d="M12 15v4M8 20h8" stroke="#FFB800" stroke-width="2" stroke-linecap="round"/></svg>`,
  gift: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><rect x="3" y="8" width="18" height="4" rx="1" fill="#A3FF12"/><path d="M5 12h14v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8z" fill="#182012" stroke="#A3FF12" stroke-width="1.6"/><path d="M12 8v13" stroke="#A3FF12" stroke-width="1.8"/></svg>`,
  clock: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#8A93A6" stroke-width="1.8"/><path d="M12 7v5l3 2" stroke="#A3FF12" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  users: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8" r="3.5" stroke="#A3FF12" stroke-width="1.7"/><path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5" stroke="#A3FF12" stroke-width="1.7" stroke-linecap="round"/><circle cx="17" cy="9" r="2.5" stroke="#8A93A6" stroke-width="1.5"/><path d="M17 14c2.5 0 4.5 1.3 4.5 4" stroke="#8A93A6" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  megaphone: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M4 10v4l11 4V6L4 10z" fill="#1E293B" stroke="#38BDF8" stroke-width="1.6" stroke-linejoin="round"/><path d="M18 9c1.5 1.5 1.5 4.5 0 6" stroke="#A3FF12" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  chat: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M4 5h16v11H8l-4 4V5z" fill="#1E293B" stroke="#A3FF12" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  gamepad: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><rect x="2" y="6" width="20" height="12" rx="6" stroke="#A3FF12" stroke-width="1.8"/><path d="M7 12h4M9 10v4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.5" cy="11" r="1.2" fill="#A3FF12"/><circle cx="17.5" cy="13.5" r="1.2" fill="#A3FF12"/></svg>`,
  ticket: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none"><path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4V8z" fill="#1A1F12" stroke="#A3FF12" stroke-width="1.6"/></svg>`
};

export const GIFT_SVGS = {
  bday_candle: `<svg viewBox="0 0 64 64" fill="none"><rect x="24" y="24" width="16" height="32" rx="4" fill="#F43F5E" stroke="#FDA4AF" stroke-width="2"/><path d="M24 34l16-6M24 44l16-6" stroke="#fff" stroke-width="3"/><path d="M32 8c4 5 5 10 0 13-5-3-4-8 0-13z" fill="#FFB800" stroke="#FEF08A" stroke-width="1.5"/></svg>`,
  lol_pop: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 38v20" stroke="#E2E8F0" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="24" r="17" fill="#EC4899" stroke="#F9A8D4" stroke-width="2"/><path d="M32 13a11 11 0 0111 11 7 7 0 01-7 7 4 4 0 01-4-4" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  homemade_cake: `<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="28" width="40" height="24" rx="6" fill="#D97706" stroke="#FCD34D" stroke-width="2"/><path d="M12 34c5 4 10-3 15 1s10-4 15 0 6 2 10-1v-6H12v6z" fill="#F8FAFC"/><circle cx="32" cy="20" r="6" fill="#EF4444" stroke="#FCA5A5" stroke-width="1.5"/><path d="M32 14l3-4" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  star_notepad: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="10" width="36" height="44" rx="7" fill="#1E293B" stroke="#38BDF8" stroke-width="2.2"/><path d="M22 10v44" stroke="#0EA5E9" stroke-width="2"/><path d="M36 24l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8 2.5-5z" fill="#FFB800" stroke="#FEF08A" stroke-width="1.2"/></svg>`,
  spy_agaric: `<svg viewBox="0 0 64 64" fill="none"><rect x="25" y="34" width="14" height="20" rx="6" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2"/><path d="M10 36c0-13 10-22 22-22s22 9 22 22H10z" fill="#EF4444" stroke="#FCA5A5" stroke-width="2"/><circle cx="23" cy="26" r="3.5" fill="#fff"/><circle cx="36" cy="21" r="3" fill="#fff"/><circle cx="43" cy="29" r="2.5" fill="#fff"/><rect x="22" y="40" width="20" height="6" rx="3" fill="#0F172A"/></svg>`,
  magic_potion: `<svg viewBox="0 0 64 64" fill="none"><rect x="26" y="10" width="12" height="8" rx="2" fill="#B45309"/><path d="M26 18h12l12 22a14 14 0 01-12 16H26a14 14 0 01-12-16l12-22z" fill="#7E22CE" stroke="#E9D5FF" stroke-width="2"/><circle cx="28" cy="40" r="3" fill="#A3FF12"/><circle cx="37" cy="46" r="2.5" fill="#38BDF8"/></svg>`,
  perfume_bottle: `<svg viewBox="0 0 64 64" fill="none"><rect x="25" y="10" width="14" height="9" rx="2" fill="#FFB800"/><rect x="16" y="21" width="32" height="33" rx="9" fill="#0F172A" stroke="#F472B6" stroke-width="2.2"/><rect x="22" y="28" width="20" height="18" rx="4" fill="#EC4899" fill-opacity="0.35" stroke="#F9A8D4" stroke-width="1.5"/></svg>`,
  signet_ring: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="38" r="16" stroke="#FFB800" stroke-width="5.5"/><path d="M23 18l9-8 9 8-9 10-9-10z" fill="#38BDF8" stroke="#E0F2FE" stroke-width="1.8"/></svg>`,
  vintage_cigar: `<svg viewBox="0 0 64 64" fill="none"><rect x="10" y="30" width="42" height="12" rx="5" transform="rotate(-18 32 36)" fill="#78350F" stroke="#D97706" stroke-width="2"/><circle cx="49" cy="29" r="5" fill="#EF4444"/><path d="M51 20c3-4-2-7 2-11" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  scared_cat: `<svg viewBox="0 0 64 64" fill="none"><path d="M16 20l6 10h20l6-10 4 28H12l4-28z" fill="#F97316" stroke="#FDBA74" stroke-width="2" stroke-linejoin="round"/><circle cx="25" cy="34" r="4.5" fill="#fff"/><circle cx="39" cy="34" r="4.5" fill="#fff"/><circle cx="25" cy="34" r="1.8" fill="#111"/><circle cx="39" cy="34" r="1.8" fill="#111"/><ellipse cx="32" cy="43" rx="3.5" ry="4.5" fill="#1E293B"/></svg>`,
  mini_oscar: `<svg viewBox="0 0 64 64" fill="none"><rect x="20" y="48" width="24" height="8" rx="3" fill="#1E293B" stroke="#FFB800" stroke-width="1.8"/><path d="M27 48l2-22h6l2 22H27z" fill="#FFB800"/><circle cx="32" cy="18" r="7" fill="#FDE047" stroke="#FFB800" stroke-width="2"/></svg>`,
  loot_bag: `<svg viewBox="0 0 64 64" fill="none"><path d="M24 22v-4a8 8 0 0116 0v4" stroke="#FFB800" stroke-width="4"/><rect x="13" y="22" width="38" height="31" rx="9" fill="#4C1D95" stroke="#C084FC" stroke-width="2.2"/><circle cx="32" cy="38" r="6" fill="#FFB800"/></svg>`,
  swiss_watch: `<svg viewBox="0 0 64 64" fill="none"><rect x="23" y="7" width="18" height="50" rx="5" fill="#B45309"/><circle cx="32" cy="32" r="16" fill="#064E3B" stroke="#FFB800" stroke-width="4"/><path d="M32 23v9l6 3" stroke="#FEF08A" stroke-width="2.8" stroke-linecap="round"/></svg>`,
  ion_gem: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 8l18 14-6 28H20l-6-28L32 8z" fill="#0EA5E9" stroke="#BAE6FD" stroke-width="2.2"/><path d="M32 8v42M14 22h36" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/></svg>`,
  astral_shard: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 6l14 18-4 28-10 6-10-6-4-28L32 6z" fill="#9333EA" stroke="#E9D5FF" stroke-width="2.2"/><path d="M32 6v52M18 24l14 8 14-8" stroke="#A3FF12" stroke-width="1.6"/></svg>`,
  precious_peach: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 22c-10-6-20 2-20 14 0 11 10 19 20 21 10-2 20-10 20-21 0-12-10-20-20-14z" fill="#FB7185" stroke="#FDE047" stroke-width="2.2"/><path d="M32 18c2-6 8-9 12-6-3 5-7 7-12 6z" fill="#22C55E"/></svg>`,
  durovs_cap: `<svg viewBox="0 0 64 64" fill="none"><path d="M11 37c0-12 9-19 21-19s21 7 21 19H11z" fill="#0F172A" stroke="#38BDF8" stroke-width="2.4"/><path d="M32 37h24c0 5-6 8-14 8H22" fill="#1E293B" stroke="#38BDF8" stroke-width="2.2"/><circle cx="32" cy="28" r="4.5" fill="#A3FF12"/></svg>`,
  heart_locket: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 54S10 40 10 24a12 12 0 0122-6.5A12 12 0 0154 24c0 16-22 30-22 30z" fill="#E11D48" stroke="#FFB800" stroke-width="2.6"/><circle cx="32" cy="30" r="6" fill="#FFB800"/></svg>`,
  plush_pepe: `<svg viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="37" rx="21" ry="15" fill="#22C55E" stroke="#A3FF12" stroke-width="2.2"/><circle cx="24" cy="23" r="6.5" fill="#fff"/><circle cx="40" cy="23" r="6.5" fill="#fff"/><circle cx="24" cy="23" r="2.8" fill="#111"/><circle cx="40" cy="23" r="2.8" fill="#111"/><path d="M21 42c5 3.5 17 3.5 22 0" stroke="#EF4444" stroke-width="3.8" stroke-linecap="round"/></svg>`
};

export const CASE_SVGS = {
  neon: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(163,255,18,0.3)"/>
    <rect x="20" y="34" width="56" height="46" rx="12" fill="#11160E" stroke="#A3FF12" stroke-width="2.6"/>
    <rect x="16" y="25" width="64" height="16" rx="7" fill="#192313" stroke="#A3FF12" stroke-width="2.6"/>
    <circle cx="48" cy="57" r="13" fill="#0D1408" stroke="#A3FF12" stroke-width="2"/>
    <path d="M50 47l-8 11h6l-2 9 8-11h-6l2-9z" fill="#A3FF12" stroke="#fff" stroke-width="1"/>
  </svg>`,
  ton_whale: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(0,152,234,0.32)"/>
    <rect x="18" y="34" width="60" height="46" rx="13" fill="#0B1B2A" stroke="#0098EA" stroke-width="2.5"/>
    <rect x="15" y="25" width="66" height="15" rx="7" fill="#102940" stroke="#38BDF8" stroke-width="2.4"/>
    <path d="M48 43l12 9-12 18-12-18 12-9z" fill="#0098EA" stroke="#BAE6FD" stroke-width="2"/>
  </svg>`,
  millionaire: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(255,184,0,0.32)"/>
    <rect x="18" y="34" width="60" height="46" rx="13" fill="#241908" stroke="#FFB800" stroke-width="2.6"/>
    <rect x="15" y="25" width="66" height="15" rx="7" fill="#3B290B" stroke="#FDE047" stroke-width="2.5"/>
    <path d="M34 22l5-9 9 6 9-6 5 9H34z" fill="#FFB800" stroke="#FEF08A" stroke-width="1.6"/>
    <circle cx="48" cy="57" r="11" fill="#FFB800" stroke="#FEF08A" stroke-width="2"/>
  </svg>`,
  free: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(255,184,0,0.28)"/>
    <rect x="20" y="34" width="56" height="46" rx="12" fill="#1E180C" stroke="#FFB800" stroke-width="2.4"/>
    <rect x="16" y="26" width="64" height="15" rx="7" fill="#2E2310" stroke="#FBBF24" stroke-width="2.4"/>
    <path d="M48 26v54" stroke="#FFB800" stroke-width="6"/>
    <path d="M48 47l3 6 6.5.9-4.7 4.6 1.1 6.5-5.9-3.1-5.9 3.1 1.1-6.5-4.7-4.6 6.5-.9 3-6z" fill="#FFE066"/>
  </svg>`,
  free_daily: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(34,197,94,0.28)"/>
    <rect x="20" y="34" width="56" height="46" rx="12" fill="#0F2116" stroke="#22C55E" stroke-width="2.4"/>
    <rect x="16" y="26" width="64" height="15" rx="7" fill="#163321" stroke="#4ADE80" stroke-width="2.4"/>
    <path d="M48 26v54" stroke="#22C55E" stroke-width="6"/>
  </svg>`,
  free_night: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(168,85,247,0.3)"/>
    <rect x="20" y="34" width="56" height="46" rx="12" fill="#1B1028" stroke="#A855F7" stroke-width="2.4"/>
    <rect x="16" y="26" width="64" height="15" rx="7" fill="#2A1740" stroke="#C084FC" stroke-width="2.4"/>
    <path d="M52 46a10 10 0 100 18 8 8 0 010-18z" fill="#FDE047"/>
  </svg>`,
  tg_og: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(59,130,246,0.32)"/>
    <rect x="18" y="34" width="60" height="46" rx="13" fill="#0F1C36" stroke="#3B82F6" stroke-width="2.5"/>
    <rect x="15" y="25" width="66" height="15" rx="7" fill="#16294F" stroke="#60A5FA" stroke-width="2.4"/>
    <path d="M60 44L34 54l8 3 4 9 3-6 6 3 5-19z" fill="#fff"/>
  </svg>`,
  mythic_nft: `<svg style="width:118px;height:118px" viewBox="0 0 96 96" fill="none">
    <ellipse cx="48" cy="84" rx="28" ry="6" fill="rgba(163,255,18,0.32)"/>
    <rect x="18" y="34" width="60" height="46" rx="13" fill="#111A0D" stroke="#A3FF12" stroke-width="2.6"/>
    <rect x="15" y="25" width="66" height="15" rx="7" fill="#1C2B14" stroke="#A3FF12" stroke-width="2.5"/>
    <path d="M48 42l12 14-12 14-12-14 12-14z" fill="#A3FF12" stroke="#fff" stroke-width="1.8"/>
  </svg>`
};

export function giftSvg(giftId, size = 56) {
  const g = getGiftById(giftId);
  if (g.isStars) {
    const cnt = g.stars >= 350 ? 3 : g.stars >= 75 ? 2 : 1;
    if (cnt === 1) {
      return `<span class="gift-svg-wrap gift-star-badge" style="width:${size}px;height:${size}px">${tgStarSvg(Math.round(size * 0.88), `p1_${g.id}_${size}`)}</span>`;
    }
    if (cnt === 2) {
      return `<span class="gift-svg-wrap gift-star-cluster" style="width:${size}px;height:${size}px">
        <span class="gsc-back">${tgStarSvg(Math.round(size * 0.62), `p2a_${g.id}_${size}`)}</span>
        <span class="gsc-front">${tgStarSvg(Math.round(size * 0.72), `p2b_${g.id}_${size}`)}</span>
      </span>`;
    }
    return `<span class="gift-svg-wrap gift-star-cluster triple" style="width:${size}px;height:${size}px">
      <span class="gsc-l">${tgStarSvg(Math.round(size * 0.52), `p3a_${g.id}_${size}`)}</span>
      <span class="gsc-r">${tgStarSvg(Math.round(size * 0.52), `p3b_${g.id}_${size}`)}</span>
      <span class="gsc-c">${tgStarSvg(Math.round(size * 0.68), `p3c_${g.id}_${size}`)}</span>
    </span>`;
  }
  const imgCls = g.isTgStarGift ? 'gift-real-img tg-star-gift-img' : 'gift-real-img';
  return `<span class="gift-svg-wrap" style="width:${size}px;height:${size}px"><img class="${imgCls}" src="${g.image}" alt="${g.name}" loading="lazy" /></span>`;
}

export const STORM_SVGS = {
  pepe: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stPepe" x1="16" y1="18" x2="48" y2="54"><stop stop-color="#4ADE80"/><stop offset="0.6" stop-color="#16A34A"/><stop offset="1" stop-color="#14532D"/></linearGradient>
      <linearGradient id="stHeart" x1="22" y1="30" x2="42" y2="48"><stop stop-color="#F472B6"/><stop offset="1" stop-color="#DB2777"/></linearGradient>
    </defs>
    <ellipse cx="32" cy="40" rx="22" ry="15" fill="url(#stPepe)" stroke="#86EFAC" stroke-width="1.8"/>
    <ellipse cx="23" cy="23" rx="8" ry="7.5" fill="#fff" stroke="#16A34A" stroke-width="2"/>
    <ellipse cx="41" cy="23" rx="8" ry="7.5" fill="#fff" stroke="#16A34A" stroke-width="2"/>
    <circle cx="24" cy="23" r="3.4" fill="#0F172A"/><circle cx="25.2" cy="21.5" r="1.1" fill="#fff"/>
    <circle cx="40" cy="23" r="3.4" fill="#0F172A"/><circle cx="41.2" cy="21.5" r="1.1" fill="#fff"/>
    <path d="M18 35c5 4 23 4 28 0" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
    <path d="M32 41c4-5 11-2 10 3s-10 10-10 10-9-5-10-10 6-8 10-3z" fill="url(#stHeart)" stroke="#FBCFE8" stroke-width="1.6"/>
  </svg>`,
  tg_cap: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stCap" x1="16" y1="14" x2="48" y2="46"><stop stop-color="#52525B"/><stop offset="0.55" stop-color="#27272A"/><stop offset="1" stop-color="#09090B"/></linearGradient>
    </defs>
    <path d="M11 40c0-15 10-23 22-23s21 8 21 23H11z" fill="url(#stCap)" stroke="#A1A1AA" stroke-width="1.6"/>
    <path d="M27 38h29c0 6-7 10-16 10H16c-5 0-7-4-5-8h16z" fill="#18181B" stroke="#71717A" stroke-width="1.6"/>
    <path d="M40 24l-14 6 4.5 1.8 2.2 5.2 2.4-4 4 2.3L40 24z" fill="#38BDF8" stroke="#E0F2FE" stroke-width="0.9"/>
  </svg>`,
  mushroom: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stMush" x1="12" y1="12" x2="52" y2="38"><stop stop-color="#FB7185"/><stop offset="0.45" stop-color="#EF4444"/><stop offset="1" stop-color="#991B1B"/></linearGradient>
      <linearGradient id="stStem" x1="24" y1="34" x2="40" y2="54"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#CBD5E1"/></linearGradient>
    </defs>
    <rect x="23" y="33" width="18" height="22" rx="8" fill="url(#stStem)" stroke="#94A3B8" stroke-width="1.6"/>
    <path d="M8 36c0-15 11-26 24-26s24 11 24 26c0 3-4 5-24 5S8 39 8 36z" fill="url(#stMush)" stroke="#FECACA" stroke-width="1.6"/>
    <circle cx="22" cy="24" r="4.5" fill="#FFFBEB"/>
    <circle cx="37" cy="18" r="3.8" fill="#FFFBEB"/>
    <circle cx="44" cy="29" r="3.2" fill="#FFFBEB"/>
    <circle cx="15" cy="31" r="2.2" fill="#FFFBEB"/>
  </svg>`,
  gingerbread: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stGb" x1="18" y1="10" x2="46" y2="56"><stop stop-color="#FBBF24"/><stop offset="0.55" stop-color="#D97706"/><stop offset="1" stop-color="#78350F"/></linearGradient>
    </defs>
    <circle cx="32" cy="18" r="10.5" fill="url(#stGb)" stroke="#FEF3C7" stroke-width="1.6"/>
    <path d="M12 31h40c3 0 4 6 0 7l-9 1.5 4 15.5c1 4-5 6-8 2l-7-9.5-7 9.5c-3 4-9 2-8-2l4-15.5-9-1.5c-4-1-3-7 0-7z" fill="url(#stGb)" stroke="#FEF3C7" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="28" cy="17" r="1.9" fill="#FFF"/><circle cx="36" cy="17" r="1.9" fill="#FFF"/>
    <path d="M27 28l10 4M37 28l-10 4" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="32" cy="37" r="2.4" fill="#22C55E" stroke="#BBF7D0" stroke-width="1"/>
    <circle cx="32" cy="44" r="2.4" fill="#EF4444" stroke="#FECACA" stroke-width="1"/>
  </svg>`,
  helmet: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stHelm" x1="16" y1="16" x2="48" y2="54"><stop stop-color="#FEF08A"/><stop offset="0.45" stop-color="#F59E0B"/><stop offset="1" stop-color="#92400E"/></linearGradient>
      <linearGradient id="stPlume" x1="20" y1="6" x2="48" y2="22"><stop stop-color="#F87171"/><stop offset="1" stop-color="#B91C1C"/></linearGradient>
    </defs>
    <path d="M19 14c8-7 21-5 27 6l-11 4c-4-5-9-5-16-10z" fill="url(#stPlume)" stroke="#FECACA" stroke-width="1.4"/>
    <path d="M15 33c0-11 7-18 17-18s17 7 17 19v18H36V36h-8v16H15V33z" fill="url(#stHelm)" stroke="#FEF9C3" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M20 27c4-4 10-6 18-6" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  clover: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stClv" x1="14" y1="12" x2="48" y2="48"><stop stop-color="#86EFAC"/><stop offset="0.5" stop-color="#22C55E"/><stop offset="1" stop-color="#14532D"/></linearGradient>
    </defs>
    <path d="M32 34l12 20" stroke="#FBBF24" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="24" cy="22" r="9.5" fill="url(#stClv)" stroke="#DCFCE7" stroke-width="1.6"/>
    <circle cx="40" cy="22" r="9.5" fill="url(#stClv)" stroke="#DCFCE7" stroke-width="1.6"/>
    <circle cx="24" cy="36" r="9.5" fill="url(#stClv)" stroke="#DCFCE7" stroke-width="1.6"/>
    <circle cx="40" cy="36" r="9.5" fill="url(#stClv)" stroke="#DCFCE7" stroke-width="1.6"/>
    <circle cx="32" cy="29" r="4" fill="#16A34A"/>
    <circle cx="21" cy="19" r="2.2" fill="rgba(255,255,255,0.55)"/>
  </svg>`,
  witch_hat: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stHat" x1="20" y1="8" x2="44" y2="46"><stop stop-color="#C084FC"/><stop offset="0.5" stop-color="#7C3AED"/><stop offset="1" stop-color="#3B0764"/></linearGradient>
    </defs>
    <ellipse cx="32" cy="44" rx="26" ry="7.5" fill="#581C87" stroke="#E9D5FF" stroke-width="1.6"/>
    <path d="M37 8l11 33H16l12-23 9-10z" fill="url(#stHat)" stroke="#E9D5FF" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M19 36h26l2 6H17l2-6z" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.2"/>
    <rect x="27" y="34" width="10" height="9" rx="2" fill="#FDE047" stroke="#92400E" stroke-width="1.6"/>
  </svg>`,
  crystal: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="stCry" x1="18" y1="8" x2="46" y2="56"><stop stop-color="#E0F2FE"/><stop offset="0.45" stop-color="#38BDF8"/><stop offset="1" stop-color="#0369A1"/></linearGradient>
    </defs>
    <path d="M13 26l10 7-3 22-10-7 3-22z" fill="#0284C7" stroke="#BAE6FD" stroke-width="1.4"/>
    <path d="M51 26l-10 7 3 22 10-7-3-22z" fill="#0EA5E9" stroke="#BAE6FD" stroke-width="1.4"/>
    <path d="M32 6l14 16-4.5 28L32 58l-9.5-8L18 22 32 6z" fill="url(#stCry)" stroke="#F0F9FF" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M32 6v52M18 22l14 9 14-9" stroke="rgba(255,255,255,0.65)" stroke-width="1.4"/>
  </svg>`,
  scatter: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="stScat" cx="50%" cy="40%" r="55%"><stop stop-color="#FEF08A"/><stop offset="0.55" stop-color="#F59E0B"/><stop offset="1" stop-color="#9333EA"/></radialGradient>
    </defs>
    <circle cx="32" cy="32" r="24" fill="url(#stScat)" stroke="#FFFBEB" stroke-width="2.2"/>
    <path d="M35 12L18 35h13l-4 17 20-25H34l1-15z" fill="#FFFFFF" stroke="#FEF08A" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`
};

export const CANDY_BOOM_SVGS = {
  banana: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="cbBan" x1="14" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFF566"/>
        <stop offset="52%" stop-color="#FFE119"/>
        <stop offset="100%" stop-color="#E5A200"/>
      </linearGradient>
    </defs>
    <path d="M44 10c2.2-.8 4.4.8 4 3.2l-1.3 5.5c2 12.2-3.4 25.5-15 32-9.2 5-19.5 4.2-24-.8-1.9-2.1-.6-5.2 2-6.2 7.5-2.8 14.8-8.2 19.3-16.2 2.4-4.2 3.8-8.8 4.4-13.2.4-2.5 2.4-4.2 4.8-3.8 2 .3 4-.1 5.8-.5z" fill="url(#cbBan)" stroke="#784200" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M41.5 14c-1 14-8.2 27-21.5 34.2-4 2.1-8 2.6-10.5 2.3" stroke="#FFF9A6" stroke-width="3.2" stroke-linecap="round" opacity="0.9"/>
    <path d="M43.2 11.2c1.6-.6 3.5.3 3.7 2.2.1 1.4-.7 3.2-1.9 3.6-1.4-.7-2.6-2.2-2.6-3.9 0-.8.2-1.5.8-1.9z" fill="#6E3B0A"/>
    <circle cx="8.2" cy="46.8" r="2.6" fill="#6E3B0A"/>
    <path d="M12.5 51.8c9.2 3.2 20.5 1.2 28.5-7 4.2-4.3 6.8-10.2 7.2-17.2" stroke="#B45309" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
  </svg>`,

  drop: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="cbDropO" x1="16" y1="8" x2="48" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#67F8FF"/>
        <stop offset="50%" stop-color="#06B6D4"/>
        <stop offset="100%" stop-color="#0369A1"/>
      </linearGradient>
      <linearGradient id="cbDropI" x1="22" y1="18" x2="42" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#E0FCFF"/>
        <stop offset="48%" stop-color="#22D3EE"/>
        <stop offset="100%" stop-color="#0284C7"/>
      </linearGradient>
    </defs>
    <path d="M32 7C24 19 13 29.5 13 40.5 13 51 21.5 58 32 58s19-7 19-17.5C51 29.5 40 19 32 7z" fill="url(#cbDropO)" stroke="#074B6E" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M32 16.5C26.5 25 20 32.5 20 40c0 6.8 5.4 11.5 12 11.5S44 46.8 44 40c0-7.5-6.5-15-12-23.5z" fill="url(#cbDropI)" stroke="#0E7490" stroke-width="1.6"/>
    <path d="M23.5 31c-2.8 4.2-4 8.5-2.8 13" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.88"/>
    <circle cx="29" cy="24" r="2.2" fill="#FFFFFF" opacity="0.9"/>
  </svg>`,

  diamond: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="cbDiaO" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFD056"/>
        <stop offset="45%" stop-color="#FF7A00"/>
        <stop offset="100%" stop-color="#C2410C"/>
      </linearGradient>
      <linearGradient id="cbDiaI" x1="20" y1="18" x2="44" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFE484"/>
        <stop offset="55%" stop-color="#F97316"/>
        <stop offset="100%" stop-color="#EA580C"/>
      </linearGradient>
    </defs>
    <rect x="13" y="13" width="38" height="38" rx="9" transform="rotate(45 32 32)" fill="url(#cbDiaO)" stroke="#7C2D12" stroke-width="2.8"/>
    <rect x="21" y="21" width="22" height="22" rx="4.5" transform="rotate(45 32 32)" fill="url(#cbDiaI)" stroke="#FDBA74" stroke-width="1.8"/>
    <path d="M21 26L31 16" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>
    <circle cx="38" cy="18" r="2" fill="#FFF7ED" opacity="0.9"/>
  </svg>`,

  grape: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="cbGrp" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#A855F7"/>
        <stop offset="55%" stop-color="#5B21B6"/>
        <stop offset="100%" stop-color="#2E1065"/>
      </radialGradient>
    </defs>
    <path d="M35 16c1.5-5 5-8 9-8" stroke="#4D2605" stroke-width="3" stroke-linecap="round"/>
    <path d="M34 15c-6-5-13-4-15 1 5 3.5 11 3 15-1z" fill="#22C55E" stroke="#14532D" stroke-width="2" stroke-linejoin="round"/>
    <path d="M36 16c4-6 11-5 13 0-4.5 3.2-10 2.8-13 0z" fill="#4ADE80" stroke="#14532D" stroke-width="1.8" stroke-linejoin="round"/>
    <g stroke="#1E1B4B" stroke-width="2.2">
      <circle cx="24" cy="24" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="35" cy="22" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="44" cy="26" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="19" cy="34" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="30" cy="33" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="41" cy="35" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="24" cy="44" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="35" cy="44" r="7.5" fill="url(#cbGrp)"/>
      <circle cx="29" cy="52" r="7" fill="url(#cbGrp)"/>
    </g>
    <g fill="#E9D5FF" opacity="0.88">
      <circle cx="21.5" cy="21" r="2.2"/><circle cx="32.5" cy="19" r="2.2"/><circle cx="41.5" cy="23" r="2"/>
      <circle cx="16.5" cy="31" r="2"/><circle cx="27.5" cy="30" r="2.2"/><circle cx="38.5" cy="32" r="2"/>
      <circle cx="21.5" cy="41" r="2"/><circle cx="32.5" cy="41" r="2"/><circle cx="26.5" cy="49.5" r="1.9"/>
    </g>
  </svg>`,

  flower: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="cbFlw" cx="42%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#FF99DC"/>
        <stop offset="52%" stop-color="#EC4899"/>
        <stop offset="100%" stop-color="#9D174D"/>
      </radialGradient>
    </defs>
    <g fill="url(#cbFlw)" stroke="#701A43" stroke-width="2.6" stroke-linejoin="round">
      <circle cx="32" cy="17" r="11"/>
      <circle cx="46" cy="27" r="11"/>
      <circle cx="41" cy="44" r="11"/>
      <circle cx="23" cy="44" r="11"/>
      <circle cx="18" cy="27" r="11"/>
    </g>
    <circle cx="32" cy="32" r="13" fill="url(#cbFlw)"/>
    <circle cx="32" cy="32" r="7.5" fill="#BE185D" stroke="#FBCFE8" stroke-width="2"/>
    <path d="M27 14.5c2-1.8 5.2-2.2 8-1" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.88"/>
    <path d="M14 25c0-3 2-5.5 5-6" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>
    <circle cx="29.5" cy="29.5" r="2.2" fill="#FFF0F9" opacity="0.9"/>
  </svg>`,

  apple: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="cbApp" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#FF6B6B"/>
        <stop offset="48%" stop-color="#EF233C"/>
        <stop offset="100%" stop-color="#880D1E"/>
      </radialGradient>
    </defs>
    <path d="M32 18c-.5-5 1.2-9 4.5-10.5" stroke="#5C3209" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M34 15c3.5-6.2 12-7.5 14.5-2.2-3.8 5-10.8 5.5-14.5 2.2z" fill="#22C55E" stroke="#14532D" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 19c-4.5-4.5-16.5-3.2-19 7.8C10.5 38 16.5 54 25 56c3.2.8 5.2-1.2 7-1.2s3.8 2 7 1.2c8.5-2 14.5-18 12-29.2C48.5 15.8 36.5 14.5 32 19z" fill="url(#cbApp)" stroke="#5E0B15" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M20 26.5c-2.5 3.6-3.2 8.2-2.2 12.6" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity="0.88"/>
    <circle cx="24" cy="22.5" r="2.2" fill="#FFFFFF" opacity="0.9"/>
  </svg>`,

  hex: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="cbHexO" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FFF066"/>
        <stop offset="48%" stop-color="#FACC15"/>
        <stop offset="100%" stop-color="#D97706"/>
      </linearGradient>
      <linearGradient id="cbHexI" x1="20" y1="16" x2="44" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FEF9C3"/>
        <stop offset="55%" stop-color="#FBBF24"/>
        <stop offset="100%" stop-color="#B45309"/>
      </linearGradient>
    </defs>
    <polygon points="32,7 54,19.5 54,44.5 32,57 10,44.5 10,19.5" fill="url(#cbHexO)" stroke="#78350F" stroke-width="2.8" stroke-linejoin="round"/>
    <polygon points="32,16.5 46,24.5 46,39.5 32,47.5 18,39.5 18,24.5" fill="url(#cbHexI)" stroke="#FDE68A" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M18 22L30 15" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.88"/>
    <circle cx="38" cy="17.5" r="1.9" fill="#FFFBEB"/>
  </svg>`,

  watermelon: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="cbWm" cx="35%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#86EFAC"/>
        <stop offset="45%" stop-color="#16A34A"/>
        <stop offset="100%" stop-color="#14532D"/>
      </radialGradient>
    </defs>
    <g transform="rotate(-24 32 32)">
      <ellipse cx="32" cy="32" rx="24" ry="18" fill="url(#cbWm)" stroke="#052E16" stroke-width="2.8"/>
      <path d="M16 19c4 8 4 18 0 26M26 14.5c4.5 11 4.5 24 0 35M36 14.5c4.5 11 4.5 24 0 35M46 18.5c3.5 8 3.5 19 0 27" stroke="#065F46" stroke-width="3.6" stroke-linecap="round" opacity="0.82"/>
      <path d="M15 24c6-5.5 16-7.5 26-5" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
      <circle cx="48" cy="24" r="2.2" fill="#DCFCE7" opacity="0.85"/>
    </g>
  </svg>`,

  plum: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="cbPlm" cx="34%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#F0ABFC"/>
        <stop offset="45%" stop-color="#A21CAF"/>
        <stop offset="100%" stop-color="#4A044E"/>
      </radialGradient>
    </defs>
    <path d="M32 16c-.5-4 1-7.5 3.5-8.5" stroke="#4D2605" stroke-width="3" stroke-linecap="round"/>
    <path d="M34 14c3.5-5 10.5-5.5 13-1-3.5 3.8-9.5 4.2-13 1z" fill="#22C55E" stroke="#14532D" stroke-width="1.8" stroke-linejoin="round"/>
    <ellipse cx="32" cy="36" rx="20" ry="20.5" fill="url(#cbPlm)" stroke="#3B0764" stroke-width="2.8"/>
    <path d="M32 17c-4 8-4 22 0 36" stroke="#701A75" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>
    <path d="M21 26c-3 4-3.8 9-2.4 13.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.86"/>
    <circle cx="25" cy="22" r="2.1" fill="#FDF4FF" opacity="0.9"/>
  </svg>`,

  lollipop: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="cbLol" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="48%" stop-color="#FF5CB8"/>
        <stop offset="100%" stop-color="#BE185D"/>
      </radialGradient>
    </defs>
    <rect x="29" y="34" width="6" height="25" rx="3" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2"/>
    <circle cx="32" cy="24" r="19" fill="url(#cbLol)" stroke="#701A43" stroke-width="2.8"/>
    <path d="M32 11a13 13 0 0 1 13 13 9.5 9.5 0 0 1-9.5 9.5A6.5 6.5 0 0 1 29 27a4 4 0 0 1 4-4 2 2 0 0 1 2 2" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M21 15a14 14 0 0 0-3 10" stroke="#FFF0F9" stroke-width="2.5" stroke-linecap="round" opacity="0.9"/>
  </svg>`,

  bomb: `<svg viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="cbBmb" x1="12" y1="16" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FF3B8D"/>
        <stop offset="30%" stop-color="#FFB800"/>
        <stop offset="65%" stop-color="#22C55E"/>
        <stop offset="100%" stop-color="#38BDF8"/>
      </linearGradient>
    </defs>
    <path d="M38 14c3-5 8-7 12-4" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
    <path d="M38 14c3-5 8-7 12-4" stroke="#FFFFFF" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round"/>
    <circle cx="51" cy="11" r="4.5" fill="#FDE047" stroke="#EA580C" stroke-width="1.4"/>
    <rect x="27" y="13" width="10" height="6" rx="2.5" fill="#F97316" stroke="#7C2D12" stroke-width="2"/>
    <circle cx="32" cy="36" r="20" fill="url(#cbBmb)" stroke="#581C87" stroke-width="2.8"/>
    <ellipse cx="24" cy="27" rx="6" ry="3.2" transform="rotate(-28 24 27)" fill="#FFFFFF" opacity="0.65"/>
  </svg>`
};

export const GAME_SPRITES = {
  rocket: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 80" width="140" height="80" fill="none">
    <defs>
      <linearGradient id="rkBody" x1="25" y1="18" x2="115" y2="62" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="45%" stop-color="#CBD5E1"/>
        <stop offset="100%" stop-color="#64748B"/>
      </linearGradient>
      <linearGradient id="rkNose" x1="85" y1="20" x2="132" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#818CF8"/>
        <stop offset="50%" stop-color="#6366F1"/>
        <stop offset="100%" stop-color="#4338CA"/>
      </linearGradient>
      <linearGradient id="rkFin" x1="20" y1="10" x2="55" y2="70" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#F43F5E"/>
        <stop offset="100%" stop-color="#9F1239"/>
      </linearGradient>
      <radialGradient id="rkGlass" cx="42%" cy="35%" r="60%">
        <stop offset="0%" stop-color="#BAE6FD"/>
        <stop offset="55%" stop-color="#0EA5E9"/>
        <stop offset="100%" stop-color="#0369A1"/>
      </radialGradient>
    </defs>
    <!-- Upper & Lower Swept Fins -->
    <path d="M24 27 L46 27 L34 8 C28 11 22 18 24 27 Z" fill="url(#rkFin)" stroke="#FDA4AF" stroke-width="1.2"/>
    <path d="M24 53 L46 53 L34 72 C28 69 22 62 24 53 Z" fill="url(#rkFin)" stroke="#FDA4AF" stroke-width="1.2"/>
    <!-- Metallic Booster Nozzle -->
    <path d="M12 31 L26 28 L26 52 L12 49 C10 44 10 36 12 31 Z" fill="#334155" stroke="#94A3B8" stroke-width="1.4"/>
    <ellipse cx="12" cy="40" rx="2.5" ry="7.5" fill="#0F172A"/>
    <!-- Main Fuselage -->
    <path d="M24 26 C44 17 82 17 104 25 L104 55 C82 63 44 63 24 54 Z" fill="url(#rkBody)" stroke="#E2E8F0" stroke-width="1.3"/>
    <!-- Specular Highlight Strip -->
    <path d="M30 27 C52 21 80 21 100 27 L100 32 C78 27 52 27 30 32 Z" fill="rgba(255,255,255,0.55)"/>
    <!-- Indigo Nose Cone -->
    <path d="M98 23 C114 27 126 34 134 40 C126 46 114 53 98 57 C103 46 103 34 98 23 Z" fill="url(#rkNose)" stroke="#A5B4FC" stroke-width="1.3"/>
    <!-- Center Stabilizer Fin -->
    <path d="M22 40 L48 37 L44 43 L22 40 Z" fill="#E11D48"/>
    <!-- Panel Seam & Collar Ring -->
    <path d="M46 21 C49 33 49 47 46 59" stroke="rgba(51,65,85,0.45)" stroke-width="1.6"/>
    <path d="M98 23 C102 34 102 46 98 57" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
    <!-- Porthole Window -->
    <circle cx="72" cy="40" r="11.5" fill="#1E293B" stroke="#FBBF24" stroke-width="2.4"/>
    <circle cx="72" cy="40" r="8.5" fill="url(#rkGlass)"/>
    <ellipse cx="69" cy="36.5" rx="3.5" ry="2" transform="rotate(-25 69 36.5)" fill="rgba(255,255,255,0.75)"/>
  </svg>`,

  biplane: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 90" width="150" height="90" fill="none">
    <defs>
      <linearGradient id="bpBody" x1="20" y1="30" x2="130" y2="65" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#FF5E6C"/>
        <stop offset="55%" stop-color="#DC2626"/>
        <stop offset="100%" stop-color="#991B1B"/>
      </linearGradient>
      <linearGradient id="bpWing" x1="45" y1="12" x2="95" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#F87171"/>
        <stop offset="100%" stop-color="#B91C1C"/>
      </linearGradient>
    </defs>
    <!-- Tail Fin & Rudder -->
    <path d="M16 44 L24 22 L38 25 L42 44 Z" fill="#DC2626" stroke="#FCA5A5" stroke-width="1.2"/>
    <path d="M27 32 L30 35 L34 34 L31 37 L32 41 L28 38 L24 40 L26 36 L23 33 Z" fill="#FDE047"/>
    <!-- Lower Landing Gear -->
    <path d="M84 58 L94 74 M102 57 L96 74" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
    <circle cx="95" cy="76" r="8" fill="#0F172A" stroke="#64748B" stroke-width="2.2"/>
    <circle cx="95" cy="76" r="3" fill="#CBD5E1"/>
    <!-- Fuselage -->
    <path d="M18 46 C42 36 96 34 128 40 C134 42 134 56 128 58 C96 62 44 58 18 51 Z" fill="url(#bpBody)" stroke="#FCA5A5" stroke-width="1.2"/>
    <!-- Racing Yellow Stripe -->
    <path d="M24 48 C56 45 96 44 126 46 L126 51 C96 50 56 51 24 51 Z" fill="#FBBF24"/>
    <!-- Cockpit & Pilot -->
    <circle cx="66" cy="34" r="6.5" fill="#1E293B" stroke="#E2E8F0" stroke-width="1.3"/>
    <ellipse cx="68" cy="33" rx="3.2" ry="2.2" fill="#38BDF8"/>
    <path d="M72 38 L82 29 L86 38 Z" fill="rgba(186,230,253,0.7)" stroke="#E0F2FE" stroke-width="1"/>
    <!-- Upper Wing & Struts -->
    <path d="M62 24 L68 42 M94 24 L98 42" stroke="#FDE047" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="46" y="14" width="66" height="11" rx="5.5" fill="url(#bpWing)" stroke="#FECACA" stroke-width="1.2"/>
    <!-- Lower Wing -->
    <rect x="56" y="50" width="52" height="9" rx="4.5" fill="#B91C1C" stroke="#FCA5A5" stroke-width="1.1"/>
    <!-- Nose Cowling & Hub -->
    <path d="M124 38 C132 39 136 44 136 49 C136 54 132 59 124 60 Z" fill="#FBBF24" stroke="#FEF08A" stroke-width="1.2"/>
    <circle cx="137" cy="49" r="4" fill="#E2E8F0"/>
  </svg>`,

  mansionDoor: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 40" width="26" height="28" fill="none">
    <path d="M6 37V17a12 12 0 0124 0v20H6z" fill="#2A1F3D" stroke="#818CF8" stroke-width="2"/>
    <path d="M10 35V17a8 8 0 0116 0v18" stroke="#4C3B6E" stroke-width="1.5"/>
    <circle cx="22" cy="24" r="2.3" fill="#FFB800"/>
    <path d="M6 19h5M6 28h5" stroke="#64748B" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`,

  mansionPumpkin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="26" height="26" fill="none">
    <path d="M17 6c0-2 2-3 4-2" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="18" cy="21" rx="13" ry="10.5" fill="#F97316" stroke="#FDBA74" stroke-width="1.6"/>
    <ellipse cx="18" cy="21" rx="6.5" ry="10.5" fill="#EA580C"/>
    <path d="M11 17l3 2.5-3.5 1.5L11 17zM25 17l-3 2.5 3.5 1.5L25 17z" fill="#FEF08A"/>
    <path d="M12 25c2.5 2 9.5 2 12 0" stroke="#FEF08A" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  mansionTreasure: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="26" height="26" fill="none">
    <rect x="5" y="15" width="26" height="15" rx="4" fill="#92400E" stroke="#FBBF24" stroke-width="1.8"/>
    <path d="M5 15c0-4 5-7 13-7s13 3 13 7H5z" fill="#B45309" stroke="#FDE047" stroke-width="1.6"/>
    <rect x="15" y="14" width="6" height="7" rx="1.5" fill="#FDE047"/>
    <circle cx="18" cy="11" r="3" fill="#22C55E" stroke="#A7F3D0" stroke-width="1"/>
  </svg>`
};

const spriteCache = new Map();
export function spriteToImage(svgStr) {
  if (spriteCache.has(svgStr)) return spriteCache.get(svgStr);
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  spriteCache.set(svgStr, img);
  return img;
}
