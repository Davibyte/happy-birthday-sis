// Lightweight pixel-art cake renderer (no frameworks) - ES module
// Renders a chocolate pixel-art cake with a red candle and centered flame.

const PIXEL = 8; // pixel block size in canvas pixels (adjust for resolution)

// Create and attach canvas when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('root') || document.body;

  const container = document.createElement('div');
  container.className = 'container';

  const h1 = document.createElement('h1');
  h1.textContent = 'Happy Birthday Queen!';
  container.appendChild(h1);

  const lead = document.createElement('p');
  lead.className = 'lead';
  lead.textContent = 'Candle will go off after 3 seconds.';
  container.appendChild(lead);

  const wrap = document.createElement('div');
  wrap.className = 'cake-wrap';

  const canvas = document.createElement('canvas');
  canvas.className = 'cake-canvas';

  // Grid dimensions chosen for nice pixel-art proportions
  const gridW = 40;
  const gridH = 30;
  canvas.width = gridW * PIXEL;
  canvas.height = gridH * PIXEL;
  canvas.style.width = Math.min(520, gridW * PIXEL) + 'px';
  canvas.style.height = 'auto';

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  wrap.appendChild(canvas);
  container.appendChild(wrap);

  const message = document.createElement('div');
  message.className = 'message';
  message.textContent = 'Blow the candle!';
  container.appendChild(message);

  const controls = document.createElement('div');
  controls.className = 'controls';
  const btn = document.createElement('button');
  btn.className = 'btn';
  btn.textContent = 'Blow / Relight';
  controls.appendChild(btn);
  container.appendChild(controls);

  root.appendChild(container);

  // Colors (chocolate browns)
  const colors = {
    bg: '#0b0b0b',
    cakeDark: '#4b2b1b',
    cakeMed: '#6d3f28',
    cakeLight: '#a16b4d',
    icing: '#d9c0a0',
    candle: '#c71b1b', // red candle
    wick: '#221814',
    flameInner: '#fff4c7',
    flameMid: '#ffd36a',
    flameOuter: '#ff7a3a'
  };

  // Clear canvas
  function clear() {
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // drawBlock helper (grid coordinates)
  function drawBlock(gx, gy, color) {
    ctx.fillStyle = color;
    ctx.fillRect(gx * PIXEL, gy * PIXEL, PIXEL, PIXEL);
  }

  // Pixel-art 3D cake using block faces (top, front, right)
  function drawCake() {
    // logical grid size
    const gridW = Math.floor(canvas.width / PIXEL);
    const gridH = Math.floor(canvas.height / PIXEL);
    clear();

    // three-tier cake: bottom -> middle -> top
    const tiers = [
      {w: 24, h: 6}, // bottom
      {w: 18, h: 5}, // middle
      {w: 12, h: 4}  // top
    ];

    const cx = Math.floor(gridW / 2);
    // base (bottom) bottom row
    const baseY = Math.floor(gridH * 0.78);

    let currentBottom = baseY;
    // draw from bottom tier upward
    for (let t = 0; t < tiers.length; t++) {
      const w = tiers[t].w;
      const h = tiers[t].h;
      const left = cx - Math.floor(w / 2);
      const topY = currentBottom - h + 1;

      // draw body rows
      for (let y = topY; y <= currentBottom; y++) {
        for (let x = 0; x < w; x++) {
          const gx = left + x;
          // shading: top rows lighter
          const rel = y - topY;
          const shade = (rel === 0) ? colors.cakeLight : ((x + y) % 2 ? colors.cakeMed : colors.cakeDark);
          drawBlock(gx, y, shade);
        }
      }

      // icing on this tier (just above top row)
      const icingRow = topY - 1;
      for (let x = 0; x < w; x++) {
        const gx = left + x;
        if ((x * 2 + t) % 5 === 0) drawBlock(gx, icingRow + 1, colors.icing);
        drawBlock(gx, icingRow, colors.icing);
      }

      // move up for next tier (stack centered)
      currentBottom = topY - 2; // leave one pixel gap between tiers for visual separation
    }
  }

  // Candle position (pixel-art candle centered on cake top)
  function drawCandle(lit = true, flameOpacity = 1) {
    const gridW = Math.floor(canvas.width / PIXEL);
    const gridH = Math.floor(canvas.height / PIXEL);
    const cx = Math.floor(gridW / 2);

    // compute top tier position (must match drawCake logic)
    const tiers = [ {w:24,h:6}, {w:18,h:5}, {w:12,h:4} ];
    let currentBottom = Math.floor(gridH * 0.78);
    let leftTop = 0, topTop = 0, wTop = 0;
    for (let t = 0; t < tiers.length; t++) {
      const w = tiers[t].w;
      const h = tiers[t].h;
      const left = cx - Math.floor(w / 2);
      const topY = currentBottom - h + 1;
      // save top tier info on last iteration
      if (t === tiers.length - 1) {
        leftTop = left;
        topTop = topY;
        wTop = w;
      }
      currentBottom = topY - 2;
    }

    // candle position in grid coords: center of top tier
    const candleGX = leftTop + Math.floor(wTop / 2);
    const candleGY = topTop - 1; // just above icing

    // candle body (3x5 blocks)
    for (let bx = -1; bx <= 1; bx++) {
      for (let by = 0; by < 5; by++) {
        drawBlock(candleGX + bx, candleGY - by, colors.candle);
      }
    }

    // wick (single block)
    drawBlock(candleGX, candleGY - 5, colors.wick);

    if (lit) {
      // Taller, narrow flame: about 5-6 blocks high, max width 3
      // base (wider)
      drawBlock(candleGX - 1, candleGY - 4, colors.flameOuter);
      drawBlock(candleGX,     candleGY - 4, colors.flameOuter);
      drawBlock(candleGX + 1, candleGY - 4, colors.flameOuter);

      // lower mid
      drawBlock(candleGX - 1, candleGY - 5, colors.flameOuter);
      drawBlock(candleGX,     candleGY - 5, colors.flameMid);
      drawBlock(candleGX + 1, candleGY - 5, colors.flameOuter);

      // upper mid (narrower)
      drawBlock(candleGX,     candleGY - 6, colors.flameMid);
      drawBlock(candleGX,     candleGY - 7, colors.flameInner);

      // tip (single block)
      drawBlock(candleGX,     candleGY - 8, colors.flameInner);
      // small extra tip for a more natural curve
      drawBlock(candleGX,     candleGY - 9, colors.flameInner);
    }
  }

  // Smoke particles when blown
  let smokeParticles = [];
  // Confetti particles when blown
  let confettiParticles = [];
  // Audio context for tiny sound effects (created on first use)
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      audioCtx = new C();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // Play a short kawaii / 'Happy Birthday'-like melody when blown
  function playBlowSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Simple short melody (happy-birthday-like) - notes: G G A G C B
    const notes = [
      { f: 392.0, d: 0.22 },
      { f: 392.0, d: 0.22 },
      { f: 440.0, d: 0.36 },
      { f: 392.0, d: 0.36 },
      { f: 523.25, d: 0.36 },
      { f: 494.0, d: 0.6 }
    ];

    // Schedule notes using AudioContext time for tight timing
    let t = now + 0.02;
    notes.forEach((note) => {
      // main voice
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(note.f, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + note.d - 0.02);

      o.connect(g);
      g.connect(ctx.destination);

      o.start(t);
      o.stop(t + note.d);

      // small shimmer / overtone for kawaii texture
      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(note.f * 2.01, t);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + note.d - 0.02);
      o2.connect(g2);
      g2.connect(ctx.destination);
      o2.start(t);
      o2.stop(t + note.d);

      // advance time slightly less than full duration to overlap notes for a legato feel
      t += note.d * 0.95;
    });

    // quick breath/noise at the start to make the 'blow' feel real
    try {
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * 0.06)); // ~60ms
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.06, now + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      noise.connect(ng);
      ng.connect(ctx.destination);
      noise.start(now + 0.01);
      noise.stop(now + 0.12);
    } catch (e) {
      // if noise creation fails, ignore and continue
    }
  }
  function spawnSmoke() {
    // spawn 6 particles at flame location (pixels)
    const gridW = Math.floor(canvas.width / PIXEL);
    const gridH = Math.floor(canvas.height / PIXEL);
    const cx = Math.floor(gridW / 2);
    const tiers = [ {w:24,h:6}, {w:18,h:5}, {w:12,h:4} ];
    let currentBottom = Math.floor(gridH * 0.78);
    let leftTop = 0, topTop = 0, wTop = 0;
    for (let t = 0; t < tiers.length; t++) {
      const w = tiers[t].w;
      const h = tiers[t].h;
      const left = cx - Math.floor(w / 2);
      const topY = currentBottom - h + 1;
      if (t === tiers.length - 1) { leftTop = left; topTop = topY; wTop = w; }
      currentBottom = topY - 2;
    }
    const candleGX = leftTop + Math.floor(wTop / 2);
    const flamePixelX = candleGX * PIXEL + PIXEL / 2;
    const flamePixelY = (topTop - 8) * PIXEL;
    for (let i = 0; i < 6; i++) {
      smokeParticles.push({
        x: flamePixelX + (Math.random() - 0.5) * 12,
        y: flamePixelY + (Math.random() - 0.5) * 6,
        life: 0,
        speed: 20 + Math.random() * 20
      });
    }
  }

  // spawn a confetti burst at flame location
  function spawnConfetti() {
    // legacy confetti at flame (kept small) - not used by default
    const gridW = Math.floor(canvas.width / PIXEL);
    const cx = Math.floor(gridW / 2);
    const fx = cx * PIXEL;
    const fy = PIXEL * 8;
    for (let i = 0; i < 12; i++) {
      confettiParticles.push({
        x: fx + (Math.random() - 0.5) * 12,
        y: fy + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 120,
        vy: - (40 + Math.random() * 120),
        size: 3 + Math.floor(Math.random() * 3),
        color: '#ffffff',
        life: 0,
        ttl: 1200 + Math.random() * 600
      });
    }
  }

  // spawn white confetti coming from the side(s) of the page
  function spawnConfettiFromSide() {
    const startLeft = Math.random() < 0.5; // left or right
    const startX = startLeft ? -10 : canvas.width + 10;
    // vertical spawn range (upper half)
    const minY = Math.floor(canvas.height * 0.1);
    const maxY = Math.floor(canvas.height * 0.6);
    for (let i = 0; i < 60; i++) {
      const y = minY + Math.random() * (maxY - minY);
      const speedX = 100 + Math.random() * 220; // px/s horizontal toward center
      confettiParticles.push({
        x: startX,
        y: y + (Math.random() - 0.5) * 20,
        vx: startLeft ? speedX : -speedX,
        vy: -40 + Math.random() * -80, // slightly upward initially
        size: 3 + Math.floor(Math.random() * 3),
        color: '#ffffff',
        life: 0,
        ttl: 2000 + Math.random() * 1000
      });
    }
  }

  function updateSmoke(dt) {
    // dt in ms
    smokeParticles.forEach(p => {
      p.y -= (p.speed * dt) / 1000; // move up
      p.x += (Math.random() - 0.5) * 0.2 * (dt / 16);
      p.life += dt;
    });
    // remove old
    smokeParticles = smokeParticles.filter(p => p.life < 1200);
    // draw
    smokeParticles.forEach(p => {
      const alpha = 1 - p.life / 1200;
      ctx.globalAlpha = alpha * 0.6;
      ctx.fillStyle = 'rgba(200,200,200,0.9)';
      const sx = Math.round(p.x);
      const sy = Math.round(p.y);
      ctx.beginPath();
      ctx.ellipse(sx, sy, 6, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  function updateConfetti(dt) {
    // dt in ms
    const gravity = 600; // px/s^2
    confettiParticles.forEach(p => {
      p.vy += gravity * (dt / 1000);
      p.x += p.vx * (dt / 1000);
      p.y += p.vy * (dt / 1000);
      p.life += dt;
    });
    confettiParticles = confettiParticles.filter(p => p.life < p.ttl);
    // draw
    confettiParticles.forEach(p => {
      const alpha = 1 - p.life / p.ttl;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - p.size/2), Math.round(p.y - p.size/2), p.size, p.size);
      ctx.globalAlpha = 1;
    });
  }

  // Render loop variables
  let last = performance.now();
  let flameOn = true;
  let flameOpacity = 1;

  function render(now) {
    const dt = now - last;
    last = now;

    drawCake();
    if (flameOn) {
      // small flicker modulation
      flameOpacity = 0.85 + 0.15 * Math.sin(now / 80);
      drawCandle(true, flameOpacity);
    } else {
      drawCandle(false, 0);
    }

    // draw smoke (pixel or pixel-ish)
    if (smokeParticles.length > 0) updateSmoke(dt);
    // draw confetti
    if (confettiParticles.length > 0) updateConfetti(dt);

    requestAnimationFrame(render);
  }

  // Accurate 3s timer using performance.now + requestAnimationFrame
  let activeTimer = null;
  function startAccurateTimer(duration = 3000) {
    if (activeTimer) cancelAnimationFrame(activeTimer.raf);
    const start = performance.now();
    const target = start + duration;

    function tick(now) {
      if (now >= target) {
        // blow the candle
        flameOn = false;
        message.innerHTML = 'Candle is off! Make a wish 🎉<div style="font-size:14px;margin-top:6px;color:#ffd9d0">from your lovely sis</div>';
        // play a cute blow sound
        try { playBlowSound(); } catch (e) { /* ignore audio errors */ }
        // spawn smoke shortly after the sound so visual follows the sound
        setTimeout(spawnSmoke, 120);
        // spawn confetti from the side
        setTimeout(spawnConfettiFromSide, 80);
        spawnConfetti();
      } else {
        activeTimer.raf = requestAnimationFrame(tick);
      }
    }
    activeTimer = { raf: requestAnimationFrame(tick) };
  }

  // Manual control
  btn.addEventListener('click', () => {
    if (flameOn) {
      // blow now
      flameOn = false;
      message.innerHTML = 'You blew it! Make a wish 🎉<div style="font-size:14px;margin-top:6px;color:#ffd9d0">from your lovely sis</div>';
      try { playBlowSound(); } catch (e) { }
      setTimeout(spawnSmoke, 120);
      setTimeout(spawnConfettiFromSide, 80);
      if (activeTimer) cancelAnimationFrame(activeTimer.raf);
    } else {
      // relight and restart timer
      flameOn = true;
      message.textContent = 'Blow the candle!';
      smokeParticles = [];
      startAccurateTimer(3000);
    }
  });

  // start render loop and timer
  requestAnimationFrame(render);
  startAccurateTimer(3000);
});
