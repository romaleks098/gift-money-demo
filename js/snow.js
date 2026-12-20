const SNOW_KEY = 'gm_snow_enabled';

let snowCanvas = null;
let snowCtx = null;
let snowRaf = null;
let snowRunning = false;
let flakes = [];
let w = 0;
let h = 0;
let lastTs = 0;

export function isSnowEnabled() {
  try {
    const saved = localStorage.getItem(SNOW_KEY);
    if (saved === null) return true; // New Year default ON
    return saved === '1';
  } catch {
    return true;
  }
}

export function setSnowEnabled(on) {
  try {
    localStorage.setItem(SNOW_KEY, on ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  document.documentElement.classList.toggle('ny-snow-off', !on);
  if (on) {
    startSnow();
  } else {
    stopSnow();
  }
  const btn = document.getElementById('snow-toggle-btn');
  if (btn) {
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Выключить снег' : 'Включить снег';
  }
}

export function toggleSnow() {
  const next = !isSnowEnabled();
  setSnowEnabled(next);
  return next;
}

function makeFlake(randomY = false) {
  const depth = Math.random(); // 0 = far, 1 = close
  const r = 1.0 + depth * 2.8;
  return {
    x: Math.random() * (w || window.innerWidth),
    y: randomY ? Math.random() * (h || window.innerHeight) : -10 - Math.random() * 40,
    r,
    depth,
    vy: 20 + depth * 48 + Math.random() * 14,
    vx: (Math.random() - 0.5) * 14,
    swayAmp: 10 + depth * 22,
    swayFreq: 0.45 + Math.random() * 0.75,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.28 + depth * 0.55,
    sparkle: depth > 0.78 && Math.random() < 0.35
  };
}

function resizeCanvas() {
  if (!snowCanvas) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  w = window.innerWidth;
  h = window.innerHeight;
  snowCanvas.width = Math.round(w * dpr);
  snowCanvas.height = Math.round(h * dpr);
  snowCanvas.style.width = `${w}px`;
  snowCanvas.style.height = `${h}px`;
  if (snowCtx) {
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const targetCount = w < 640 ? 44 : w < 1200 ? 64 : 82;
  while (flakes.length < targetCount) flakes.push(makeFlake(true));
  if (flakes.length > targetCount) flakes.length = targetCount;
}

function drawFrame(now) {
  if (!snowRunning || !snowCtx || document.hidden) {
    if (snowRunning) {
      lastTs = now;
      snowRaf = requestAnimationFrame(drawFrame);
    }
    return;
  }

  // Keep Candy Boom slot extra bright & uncluttered
  const hideForSlot = document.body.classList.contains('candy-boom-open');
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
  lastTs = now;

  snowCtx.clearRect(0, 0, w, h);
  if (hideForSlot) {
    snowRaf = requestAnimationFrame(drawFrame);
    return;
  }

  const sec = now * 0.001;
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.vy * dt;
    f.x += (f.vx + Math.sin(sec * f.swayFreq + f.phase) * f.swayAmp) * dt;

    if (f.y > h + 12) {
      flakes[i] = makeFlake(false);
      continue;
    }
    if (f.x < -16) f.x = w + 12;
    else if (f.x > w + 16) f.x = -12;

    if (f.sparkle) {
      const tw = 0.55 + 0.45 * Math.sin(sec * 3.1 + f.phase);
      snowCtx.fillStyle = `rgba(224, 242, 254, ${(f.alpha * tw).toFixed(3)})`;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();

      // Tiny cross glint
      snowCtx.strokeStyle = `rgba(255, 255, 255, ${(f.alpha * tw * 0.65).toFixed(3)})`;
      snowCtx.lineWidth = 0.8;
      const g = f.r * 1.9;
      snowCtx.beginPath();
      snowCtx.moveTo(f.x - g, f.y);
      snowCtx.lineTo(f.x + g, f.y);
      snowCtx.moveTo(f.x, f.y - g);
      snowCtx.lineTo(f.x, f.y + g);
      snowCtx.stroke();
    } else {
      snowCtx.fillStyle = f.depth > 0.5
        ? `rgba(241, 245, 249, ${f.alpha.toFixed(3)})`
        : `rgba(186, 230, 253, ${f.alpha.toFixed(3)})`;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    }
  }

  snowRaf = requestAnimationFrame(drawFrame);
}

function startSnow() {
  if (!snowCanvas) {
    snowCanvas = document.getElementById('ny-snow-canvas');
    if (!snowCanvas) return;
    snowCtx = snowCanvas.getContext('2d');
  }
  snowCanvas.style.display = 'block';
  resizeCanvas();
  if (snowRunning) return;
  snowRunning = true;
  lastTs = performance.now();
  snowRaf = requestAnimationFrame(drawFrame);
}

function stopSnow() {
  snowRunning = false;
  if (snowRaf) {
    cancelAnimationFrame(snowRaf);
    snowRaf = null;
  }
  if (snowCtx && snowCanvas) {
    snowCtx.clearRect(0, 0, w, h);
    snowCanvas.style.display = 'none';
  }
}

export function initSnow() {
  const on = isSnowEnabled();
  document.documentElement.classList.add('ny-theme');
  document.documentElement.classList.toggle('ny-snow-off', !on);

  window.addEventListener('resize', () => {
    if (snowRunning) resizeCanvas();
  }, { passive: true });

  const btn = document.getElementById('snow-toggle-btn');
  if (btn) {
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.title = on ? 'Выключить снег' : 'Включить снег';
    btn.addEventListener('click', () => {
      toggleSnow();
    });
  }

  if (on) {
    startSnow();
  }
}
