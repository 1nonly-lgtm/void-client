'use strict';
// Mini-gra na czas uruchamiania gry: łapiesz spadające klejnoty koszykiem Void, omijasz TNT.
// Sterowanie: myszka nad planszą albo strzałki / A-D. Rekord zapisuje się w przeglądarce launchera.

(() => {
  const cv = document.getElementById('mgCanvas');
  if (!cv) return;
  const g = cv.getContext('2d');
  const W = cv.width, H = cv.height, PX = 3; // „piksel” bloków
  let raf = 0, last = 0, items = [], sparks = [], px = W / 2, score = 0, lives = 3, speed = 1, spawn = 0, over = false, keys = {}, shake = 0;
  let best = 0;
  try { best = Number(localStorage.getItem('voidMiniBest')) || 0; } catch { /* brak pamięci */ }
  const info = document.getElementById('mgInfo');

  // 8×8 bloki rysowane pikselami
  const BLOCKS = {
    gem: { pts: 5, pal: ['#0e7490', '#22d3ee', '#a5f3fc', '#ecfeff'], map: ['..1111..', '.122221.', '12233221', '12333321', '12233221', '.122221.', '..1221..', '...11...'] },
    gold: { pts: 2, pal: ['#92400e', '#f59e0b', '#fde68a', '#fffbeb'], map: ['........', '...11...', '..1221..', '.123321.', '.123221.', '..1221..', '...11...', '........'] },
    amethyst: { pts: 8, pal: ['#4c1d95', '#8b5cf6', '#c4b5fd', '#f5f3ff'], map: ['...1....', '..121.1.', '..123121', '.1233321', '.1233221', '12333221', '.122221.', '..1111..'] },
    tnt: { pts: -1, pal: ['#7f1d1d', '#dc2626', '#f5f5f4', '#1c1917'], map: ['....3...', '...3....', '11111111', '12121212', '22222222', '21212121', '11111111', '00000000'] }
  };
  function drawBlock(b, x, y, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const m = b.map.join('');
    for (let i = 0; i < 64; i++) {
      const c = m[i];
      if (!c || c === '.') continue;
      g.fillStyle = b.pal[Number(c)] || b.pal[0];
      g.fillRect((i % 8 - 4) * PX, (Math.floor(i / 8) - 4) * PX, PX, PX);
    }
    g.restore();
  }
  function basket(x) {
    const y = H - 14;
    g.fillStyle = '#4c1d95'; g.fillRect(x - 20, y, 40, 10);
    g.fillStyle = '#7c3aed'; g.fillRect(x - 22, y - 3, 44, 4);
    g.fillStyle = '#c4b5fd'; for (let i = -16; i <= 14; i += 6) g.fillRect(x + i, y + 3, 3, 3);
    g.fillStyle = 'rgba(167,139,250,.25)'; g.fillRect(x - 26, y + 10, 52, 2);
  }
  function heart(x, y, full) {
    g.fillStyle = full ? '#f43f5e' : 'rgba(255,255,255,.15)';
    [[1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [2, 3], [3, 3], [4, 3], [3, 4]].forEach(([a, b]) => g.fillRect(x + a * 2, y + b * 2, 2, 2));
  }
  function reset() { items = []; sparks = []; score = 0; lives = 3; speed = 1; spawn = 0; over = false; }
  function pick() {
    const r = Math.random();
    const t = r < .22 + Math.min(.15, speed * .03) ? 'tnt' : r < .55 ? 'gold' : r < .9 ? 'gem' : 'amethyst';
    items.push({ t, x: 16 + Math.random() * (W - 32), y: -12, v: 38 + Math.random() * 30, rot: 0, vr: (Math.random() - .5) * 3 });
  }
  function burst(x, y, col, n) { for (let i = 0; i < n; i++) sparks.push({ x, y, vx: (Math.random() - .5) * 120, vy: -Math.random() * 120, life: 1, col }); }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (keys.left) px -= 260 * dt;
    if (keys.right) px += 260 * dt;
    px = Math.max(22, Math.min(W - 22, px));
    if (!over) {
      speed += dt * .025;
      spawn -= dt;
      if (spawn <= 0) { pick(); spawn = Math.max(.35, 1.1 - speed * .12); }
      for (const it of items) {
        it.y += it.v * speed * dt; it.rot += it.vr * dt;
        if (!it.done && it.y > H - 24 && it.y < H - 6 && Math.abs(it.x - px) < 26) {
          it.done = true;
          const b = BLOCKS[it.t];
          if (b.pts < 0) { lives--; shake = .35; burst(it.x, it.y, '#fb923c', 18); window.voidSfx?.error(); if (lives <= 0) { over = true; if (score > best) { best = score; try { localStorage.setItem('voidMiniBest', String(best)); } catch { /* ignore */ } } } }
          else { score += b.pts; burst(it.x, it.y, b.pal[1], 8); window.voidSfx?.equip?.(true); }
        }
      }
      items = items.filter(it => !it.done && it.y < H + 20);
    }
    for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; s.life -= dt * 1.8; }
    sparks = sparks.filter(s => s.life > 0);
    shake = Math.max(0, shake - dt);

    g.save();
    if (shake) g.translate((Math.random() - .5) * 6 * shake / .35, 0);
    g.clearRect(-10, 0, W + 20, H);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, 'rgba(76,29,149,.18)'); bg.addColorStop(1, 'rgba(0,0,0,.25)');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (const it of items) drawBlock(BLOCKS[it.t], it.x, it.y, it.rot);
    for (const s of sparks) { g.globalAlpha = Math.max(0, s.life); g.fillStyle = s.col; g.fillRect(s.x, s.y, 3, 3); }
    g.globalAlpha = 1;
    basket(px);
    for (let i = 0; i < 3; i++) heart(8 + i * 16, 8, i < lives);
    g.fillStyle = '#ede9fe'; g.font = 'bold 13px "Segoe UI", system-ui, sans-serif'; g.textAlign = 'right';
    g.fillText(String(score), W - 36, 20);
    if (over) {
      g.fillStyle = 'rgba(10,5,20,.7)'; g.fillRect(0, 0, W, H);
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
      g.fillText(`Koniec! ${score} pkt`, W / 2, H / 2 - 4);
      g.font = '12px "Segoe UI", system-ui, sans-serif'; g.fillStyle = '#c4b5fd';
      g.fillText('Kliknij, żeby zagrać jeszcze raz', W / 2, H / 2 + 16);
    }
    g.restore();
    if (info) info.textContent = `Mini-gra na czas ładowania: łap klejnoty, omijaj TNT · rekord ${best}`;
  }

  cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * W; });
  cv.addEventListener('click', () => { if (over) reset(); });
  const kd = (e, v) => {
    if (!raf) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = v;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = v;
  };
  window.addEventListener('keydown', e => { if (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; kd(e, true); });
  window.addEventListener('keyup', e => kd(e, false));

  window.voidMini = {
    start() { if (raf) return; reset(); last = 0; raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; keys = {}; }
  };
})();
