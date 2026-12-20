// Studio-recorded real SFX engine (Web Audio BufferSource with HTMLAudio fallback)
const SFX_FILES = {
  click: 'assets/sfx/click.mp3',
  tick: 'assets/sfx/tick.mp3',
  coin: 'assets/sfx/coin.mp3',
  win: 'assets/sfx/win.mp3',
  bigwin: 'assets/sfx/bigwin.mp3',
  lose: 'assets/sfx/lose.mp3',
  punch1: 'assets/sfx/punch1.mp3',
  punch2: 'assets/sfx/punch2.mp3',
  kick: 'assets/sfx/kick.mp3',
  block: 'assets/sfx/block.mp3',
  ko: 'assets/sfx/ko.mp3',
  bell: 'assets/sfx/bell.mp3',
  gem: 'assets/sfx/gem.mp3',
  bomb: 'assets/sfx/bomb.mp3',
  whoosh: 'assets/sfx/whoosh.mp3',
  crowd: 'assets/sfx/crowd.mp3'
};

// Default playback config per event (volume, optional maxDur + fadeOut, pitch jitter)
const EVENT_CONFIG = {
  click: { files: ['click'], vol: 0.28, maxDur: 0.14, rate: 1.08, jitter: 0.04 },
  tick: { files: ['tick'], vol: 0.22, maxDur: 0.075, rate: 1.28, jitter: 0.06 },
  coin: { files: ['coin'], vol: 0.42, maxDur: 0.9, rate: 1.0, jitter: 0.04 },
  win: { files: ['win'], vol: 0.45, maxDur: 1.8, rate: 1.0, jitter: 0.0 },
  bigwin: { files: ['bigwin'], vol: 0.52, maxDur: 2.4, rate: 1.0, jitter: 0.0 },
  lose: { files: ['lose'], vol: 0.36, maxDur: 1.5, rate: 1.0, jitter: 0.0 },
  punch: { files: ['punch1', 'punch2'], vol: 0.68, maxDur: 0.55, rate: 1.0, jitter: 0.09 },
  kick: { files: ['kick'], vol: 0.72, maxDur: 0.65, rate: 0.94, jitter: 0.07 },
  block: { files: ['block'], vol: 0.56, maxDur: 0.35, rate: 0.92, jitter: 0.08 },
  ko: { files: ['ko'], vol: 0.85, maxDur: 1.2, rate: 0.92, jitter: 0.03 },
  bell: { files: ['bell'], vol: 0.5, maxDur: 1.8, rate: 0.88, jitter: 0.0 },
  gem: { files: ['gem'], vol: 0.42, maxDur: 0.95, rate: 1.05, jitter: 0.05 },
  bomb: { files: ['bomb'], vol: 0.52, maxDur: 1.4, rate: 1.0, jitter: 0.04 },
  crash: { files: ['bomb'], vol: 0.5, maxDur: 1.3, rate: 0.96, jitter: 0.03 },
  pop: { files: ['block'], vol: 0.45, maxDur: 0.25, rate: 1.25, jitter: 0.08 },
  plane: { files: ['whoosh'], vol: 0.34, maxDur: 1.1, rate: 1.08, jitter: 0.04 },
  whoosh: { files: ['whoosh'], vol: 0.32, maxDur: 0.55, rate: 1.22, jitter: 0.08 },
  pump: { files: ['whoosh'], vol: 0.3, maxDur: 0.3, rate: 1.35, jitter: 0.06 },
  zap: { files: ['punch2'], vol: 0.45, maxDur: 0.35, rate: 1.35, jitter: 0.08 },
  dig: { files: ['block'], vol: 0.4, maxDur: 0.3, rate: 0.85, jitter: 0.06 },
  crowd: { files: ['crowd'], vol: 0.28, maxDur: 2.8, fadeOut: 1.1, rate: 1.0, jitter: 0.0 }
};

let ctx = null;
let enabled = true;
let preloadStarted = false;
const bufferCache = new Map(); // key -> AudioBuffer
const loadingSet = new Set();

function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

async function fetchDecodeBuffer(key) {
  if (bufferCache.has(key) || loadingSet.has(key)) return;
  const url = SFX_FILES[key];
  if (!url) return;
  const ac = getCtx();
  if (!ac) return;
  loadingSet.add(key);
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const arr = await res.arrayBuffer();
    const buf = await ac.decodeAudioData(arr);
    bufferCache.set(key, buf);
  } catch {
    // Fallback will handle playback if decode fails
  } finally {
    loadingSet.delete(key);
  }
}

function preloadAll() {
  if (preloadStarted) return;
  preloadStarted = true;
  Object.keys(SFX_FILES).forEach((k) => {
    fetchDecodeBuffer(k);
  });
}

// Unlock Web Audio cleanly on first user interaction (required on iOS / Telegram WebApp)
if (typeof window !== 'undefined') {
  const unlock = () => {
    if (!enabled) return;
    getCtx();
    preloadAll();
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('touchstart', unlock, true);
  window.addEventListener('keydown', unlock, true);
}

export function setSoundEnabled(flag) {
  enabled = Boolean(flag);
  if (enabled) preloadAll();
}

export function isSoundEnabled() {
  return enabled;
}

function playBuffer(key, cfg) {
  const ac = getCtx();
  const buf = bufferCache.get(key);
  if (!ac || !buf) return false;
  try {
    const src = ac.createBufferSource();
    src.buffer = buf;
    const jitter = cfg.jitter ? (Math.random() * 2 - 1) * cfg.jitter : 0;
    src.playbackRate.value = Math.max(0.5, (cfg.rate || 1) + jitter);

    const gain = ac.createGain();
    const now = ac.currentTime;
    const vol = Math.min(1, Math.max(0.01, cfg.vol ?? 0.5));
    gain.gain.setValueAtTime(vol, now);

    const playDur = Math.min(buf.duration / src.playbackRate.value, cfg.maxDur || buf.duration);
    const fadeLen = Math.min(cfg.fadeOut || 0.08, playDur * 0.45);
    const fadeStart = now + Math.max(0.01, playDur - fadeLen);
    gain.gain.setValueAtTime(vol, fadeStart);
    gain.gain.linearRampToValueAtTime(0.0001, now + playDur);

    src.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + playDur + 0.02);
    return true;
  } catch {
    return false;
  }
}

function playHtmlFallback(key, cfg) {
  const url = SFX_FILES[key];
  if (!url) return;
  try {
    const el = new Audio(url);
    el.volume = Math.min(1, Math.max(0.05, cfg.vol ?? 0.45));
    el.playbackRate = Math.max(0.5, cfg.rate || 1);
    el.play().catch(() => {});
  } catch {
    // ignore autoplay errors
  }
}

export function playSound(name, opts = null) {
  if (!enabled) return;
  preloadAll();
  const baseCfg = EVENT_CONFIG[name] || EVENT_CONFIG.click;
  const cfg = opts ? { ...baseCfg, ...opts } : baseCfg;
  const key = cfg.files[Math.floor(Math.random() * cfg.files.length)];

  if (!playBuffer(key, cfg)) {
    fetchDecodeBuffer(key);
    playHtmlFallback(key, cfg);
  }
}
