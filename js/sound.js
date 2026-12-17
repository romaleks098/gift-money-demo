let ctx = null;
let enabled = true;

function getCtx() {
  if (!enabled) return null;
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

export function setSoundEnabled(flag) {
  enabled = Boolean(flag);
}

export function isSoundEnabled() {
  return enabled;
}

function tone({
  type = 'sine',
  freq = 440,
  freqEnd = null,
  dur = 0.09,
  gain = 0.08,
  delay = 0
}) {
  const ac = getCtx();
  if (!ac) return;
  try {
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + Math.min(0.012, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {
    // Ignore Web Audio errors
  }
}

function noiseBurst(dur = 0.14, gain = 0.09, lpFreq = 900, delay = 0) {
  const ac = getCtx();
  if (!ac) return;
  try {
    const now = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lpFreq, now);

    const g = ac.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(ac.destination);
    src.start(now);
  } catch {
    // Ignore Web Audio errors
  }
}

export function playSound(name) {
  if (!enabled) return;
  switch (name) {
    case 'click':
      tone({ type: 'triangle', freq: 620, freqEnd: 420, dur: 0.045, gain: 0.05 });
      break;
    case 'tick':
      tone({ type: 'square', freq: 920, freqEnd: 650, dur: 0.026, gain: 0.032 });
      break;
    case 'coin':
      tone({ type: 'sine', freq: 980, freqEnd: 1480, dur: 0.09, gain: 0.07 });
      tone({ type: 'sine', freq: 1480, freqEnd: 1760, dur: 0.1, gain: 0.06, delay: 0.045 });
      break;
    case 'win':
      tone({ type: 'triangle', freq: 523, dur: 0.12, gain: 0.075, delay: 0 });
      tone({ type: 'triangle', freq: 659, dur: 0.12, gain: 0.075, delay: 0.08 });
      tone({ type: 'triangle', freq: 784, dur: 0.22, gain: 0.085, delay: 0.16 });
      break;
    case 'bigwin':
      tone({ type: 'triangle', freq: 523, dur: 0.11, gain: 0.08, delay: 0 });
      tone({ type: 'triangle', freq: 659, dur: 0.11, gain: 0.08, delay: 0.07 });
      tone({ type: 'triangle', freq: 784, dur: 0.12, gain: 0.08, delay: 0.14 });
      tone({ type: 'sine', freq: 1046, dur: 0.32, gain: 0.1, delay: 0.21 });
      break;
    case 'lose':
      tone({ type: 'sawtooth', freq: 240, freqEnd: 110, dur: 0.24, gain: 0.065 });
      break;
    case 'punch':
      noiseBurst(0.09, 0.12, 700);
      tone({ type: 'sine', freq: 165, freqEnd: 55, dur: 0.11, gain: 0.12 });
      break;
    case 'ko':
      noiseBurst(0.24, 0.16, 1100);
      tone({ type: 'sawtooth', freq: 190, freqEnd: 42, dur: 0.3, gain: 0.14 });
      tone({ type: 'sine', freq: 880, freqEnd: 660, dur: 0.45, gain: 0.05, delay: 0.08 });
      break;
    case 'bell':
      tone({ type: 'sine', freq: 1120, dur: 0.36, gain: 0.08 });
      tone({ type: 'sine', freq: 1680, dur: 0.28, gain: 0.045 });
      break;
    case 'gem':
      tone({ type: 'sine', freq: 880, freqEnd: 1320, dur: 0.11, gain: 0.075 });
      tone({ type: 'triangle', freq: 1760, dur: 0.12, gain: 0.04, delay: 0.04 });
      break;
    case 'bomb':
    case 'crash':
    case 'pop':
      noiseBurst(0.28, 0.15, 680);
      tone({ type: 'sawtooth', freq: 140, freqEnd: 40, dur: 0.28, gain: 0.12 });
      break;
    case 'plane':
      tone({ type: 'sine', freq: 220, freqEnd: 520, dur: 0.22, gain: 0.055 });
      break;
    case 'pump':
      tone({ type: 'triangle', freq: 310, freqEnd: 560, dur: 0.1, gain: 0.075 });
      break;
    case 'zap':
      tone({ type: 'sawtooth', freq: 950, freqEnd: 290, dur: 0.12, gain: 0.07 });
      tone({ type: 'square', freq: 1340, freqEnd: 480, dur: 0.08, gain: 0.04, delay: 0.03 });
      break;
    case 'dig':
      noiseBurst(0.08, 0.08, 520);
      tone({ type: 'triangle', freq: 210, freqEnd: 120, dur: 0.09, gain: 0.06 });
      break;
    default:
      tone({ type: 'sine', freq: 520, dur: 0.05, gain: 0.04 });
  }
}
