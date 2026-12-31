'use strict';
// Skok w nadprzestrzeń po kliknięciu GRAJ (jak w Nebuli): gwiazdy wylatują z przycisku, rozciągają się
// w smugi, na końcu fioletowy błysk – potem launcher wraca do ekranu ładowania (z mini-grą).

(() => {
  let busy = false;
  window.voidWarp = (ox, oy) => {
    if (busy || !document.body.classList.contains('anim') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    busy = true;
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none';
    document.body.appendChild(cv);
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const cx = W / 2, cy = H / 2;
    const cols = ['#ffffff', '#f0abfc', '#c4b5fd', '#a78bfa', '#e879f9'];
    const stars = Array.from({ length: 260 }, () => {
      const a = Math.random() * Math.PI * 2;
      return { a, d: Math.random() * 40, v: 40 + Math.random() * 160, c: cols[(Math.random() * cols.length) | 0], w: Math.random() < .2 ? 2 : 1 };
    });
    const T = 1700, t0 = performance.now();
    let last = t0;
    const frame = now => {
      const t = now - t0, k = Math.min(1, t / T), dt = (now - last) / 1000; last = now;
      // środek wędruje od przycisku do środka okna, a prędkość rośnie (przyspieszenie skoku)
      const m = Math.min(1, t / 450), e = 1 - Math.pow(1 - m, 3);
      const px = ox + (cx - ox) * e, py = oy + (cy - oy) * e;
      const speed = 1 + Math.pow(Math.min(1, t / 1100), 2.2) * 28;
      g.clearRect(0, 0, W, H);
      const tint = Math.sin(Math.min(1, k * 1.15) * Math.PI) * .55;
      g.fillStyle = `rgba(10,4,22,${tint})`; g.fillRect(0, 0, W, H);
      g.lineCap = 'round';
      for (const s of stars) {
        const prev = s.d;
        s.d += s.v * speed * dt;
        if (s.d > Math.hypot(W, H)) s.d = Math.random() * 30;
        const len = Math.min(s.d, (s.d - prev) * 3 + 2);
        const ca = Math.cos(s.a), sa = Math.sin(s.a);
        g.strokeStyle = s.c; g.globalAlpha = Math.min(1, s.d / 120) * (1 - Math.max(0, k - .85) / .15);
        g.lineWidth = s.w * (1 + speed / 14);
        g.beginPath(); g.moveTo(px + ca * (s.d - len), py + sa * (s.d - len)); g.lineTo(px + ca * s.d, py + sa * s.d); g.stroke();
      }
      g.globalAlpha = 1;
      // błysk na końcu
      const f = (t - 1050) / 650;
      if (f > 0 && f < 1) {
        const a = Math.sin(f * Math.PI);
        const gr = g.createRadialGradient(px, py, 0, px, py, Math.max(W, H) * .8);
        gr.addColorStop(0, `rgba(255,255,255,${a * .9})`); gr.addColorStop(.35, `rgba(232,121,249,${a * .55})`); gr.addColorStop(1, `rgba(124,58,237,${a * .25})`);
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
      }
      if (t < T) requestAnimationFrame(frame);
      else { cv.remove(); busy = false; }
    };
    requestAnimationFrame(frame);
  };
})();
