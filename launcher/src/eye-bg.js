/* Tło launchera „Smocze Oko – Mgławica”: realistyczne oko smoka na łuskach, śledzi kursor, mruga i drga,
   w tęczówce wiruje mgławica z gwiazdami. Na innych zakładkach przygasa. Po GRAJ źrenica się rozszerza. */
{
const cv = document.getElementById('bgcv'), g = cv.getContext('2d');
const CFG = { skin: [40, 30, 80], glow: [130, 140, 255], rim: [180, 190, 255], sclera: ['#120a30', '#030108'],
  iris: [[0, 240, 240, 255], [.3, 150, 130, 255], [.6, 80, 50, 200], [.85, 30, 15, 90], [1, 8, 4, 30]] };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, o = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); f *= 2.03; a *= .5; } return s; };
let W = 1180, H = 720, CX = 700, CY = 300, EW = 210, R = 146, skin = null, iris = null, stars = [], dust = [];
const mouse = { x: 300, y: 500 }, gaze = { x: 0, y: 0 }; let sac = { x: 0, y: 0, next: 1 }, boost = 0, dimmed = 0;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const still = () => reduce || !document.body.classList.contains('anim');

function buildSkin() {
  const S = 2, w = Math.ceil(W / S), h = Math.ceil(H / S), hf = new Float32Array(w * h), tint = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x * S, Y = y * S, de = Math.hypot((X - CX) / 1.7, Y - CY), sc = 7 + Math.min(de, 600) * .011;
    const ux = X / (sc * S) + fbm(X * .006, Y * .006, 2) * 1.1, uy = Y / (sc * S * .82) + fbm(X * .006 + 9, Y * .006, 2) * 1.1;
    const ix = Math.floor(ux), iy = Math.floor(uy); let f1 = 9, f2 = 9, id = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = ix + i, gy = iy + j, px = gx + hash(gx, gy) * .9, py = gy + hash(gy + 7, gx - 3) * .9, d = (px - ux) ** 2 + (py - uy) ** 2; if (d < f1) { f2 = f1; f1 = d; id = hash(gx * 3 + 1, gy * 5 + 2); } else if (d < f2) f2 = d; }
    let hh = Math.min(1, (Math.sqrt(f2) - Math.sqrt(f1)) * 3.2); hh = Math.sqrt(hh) * (1 - .35 * Math.sqrt(f1));
    const ex = (X - CX) / (EW * 1.2), ey = (Y - CY) / (EW * .6), rr = Math.hypot(ex, ey);
    const ridge = Math.exp(-(((rr - 1.18) / .22) ** 2)) * (1.1 - .3 * Math.tanh(ey * 3));
    hf[y * w + x] = hh * .55 + ridge * 1.8 + fbm(X * .02, Y * .02, 3) * .25; tint[y * w + x] = id;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const sg = c.getContext('2d'), im = sg.createImageData(w, h), D = im.data;
  const L = [-.45, -.7, .55], ln = Math.hypot(...L); L.forEach((v, i) => L[i] = v / ln);
  const [br, bg, bb] = CFG.skin, [gr, gg, gb] = CFG.glow;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, dx = (hf[i + 1] - hf[i - 1]) * 2.4, dy = (hf[i + w] - hf[i - w]) * 2.4;
    let nx = -dx, ny = -dy, nz = 1; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), spec = Math.pow(Math.max(0, 2 * dif * nz - L[2]), 30) * .55;
    const X = x * S, Y = y * S, de = Math.hypot((X - CX) / 1.6, Y - CY), vig = Math.pow(Math.max(0, 1 - de / (W * .5)), 1.4);
    const glow = Math.exp(-Math.max(0, de - EW * .6) / 70) * (.4 + .6 * nz * .6), tt = .75 + tint[i] * .5, ao = .35 + .65 * Math.min(1, hf[i] * 1.6), k = (.1 + .9 * dif) * ao * tt * vig;
    D[i * 4] = Math.min(255, br * k + spec * 200 * vig + gr * glow * .55); D[i * 4 + 1] = Math.min(255, bg * k + spec * 180 * vig + gg * glow * .55); D[i * 4 + 2] = Math.min(255, bb * k + spec * 230 * vig + gb * glow * .55); D[i * 4 + 3] = 255;
  }
  sg.putImageData(im, 0, 0); skin = c;
}
function buildIris() {
  const N = R * 2, c = document.createElement('canvas'); c.width = c.height = N; const ig = c.getContext('2d'), id = ig.createImageData(N, N), Q = id.data;
  const ramp = t => { const st = CFG.iris; t = Math.max(0, Math.min(1, t)); for (let i = 1; i < st.length; i++) if (t <= st[i][0]) { const a = st[i - 1], b = st[i], k = (t - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; } return st[st.length - 1].slice(1); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - R, dy = y - R, r = Math.hypot(dx, dy) / R; if (r > 1) continue;
    const a = Math.atan2(dy, dx), ca = Math.cos(a), sa = Math.sin(a), af = 6 + r * 26;
    const fib = fbm(ca * af + r * 1.5, sa * af + r * 1.5, 4), fib2 = noise(ca * (20 + r * 70) + r * 4, sa * (20 + r * 70) - r * 4), crypt = fbm(ca * 8 + r * 6, sa * 8 + r * 6, 3);
    let [R0, G0, B0] = ramp(r * .95 + (fib - .5) * .35), lum = .55 + fib * .8 + (fib2 - .5) * .35;
    if (crypt < .36) lum *= .45 + crypt; lum += Math.exp(-(((r - .42) / .05) ** 2)) * .35; if (r > .86) lum *= Math.max(.08, 1 - (r - .86) / .14 * 1.1);
    const n1 = fbm(dx * .02 + 4, dy * .02, 5), n2 = fbm(dx * .03, dy * .03 + 8, 4);
    R0 = R0 * .5 + 255 * n1 * n1 * .9; G0 = G0 * .5 + 90 * n2; B0 = B0 * .6 + 255 * n2 * .8;
    const i = (y * N + x) * 4; Q[i] = Math.min(255, R0 * lum); Q[i + 1] = Math.min(255, G0 * lum); Q[i + 2] = Math.min(255, B0 * lum); Q[i + 3] = r > .985 ? (1 - r) / .015 * 255 : 255;
  }
  ig.putImageData(id, 0, 0); iris = c;
  stars = Array.from({ length: 46 }, (_, i) => { const r = Math.sqrt(hash(i, 3)) * .82 * R, a = hash(i, 9) * 6.283; return { x: Math.cos(a) * r, y: Math.sin(a) * r, p: hash(i, 5) * 6, s: hash(i, 7) > .8 ? 1.6 : .9 }; });
}
function resize() {
  W = innerWidth || 1180; H = innerHeight || 720;
  cv.width = W; cv.height = H;
  CX = W * .6; CY = H * .43; EW = Math.min(215, W * .18); R = Math.round(EW * .69);
  dust = Array.from({ length: 50 }, (_, i) => ({ x: hash(i, 1) * W, y: hash(i, 2) * H, v: 4 + hash(i, 4) * 12, r: .6 + hash(i, 6) * 1.6, p: hash(i, 8) * 6 }));
  buildSkin(); buildIris();
}
const lid = (cx, cy, w, up, dn) => { g.moveTo(cx - w, cy + 8); g.bezierCurveTo(cx - w * .5, cy - up * 1.3, cx + w * .42, cy - up * 1.32, cx + w, cy - 8); g.bezierCurveTo(cx + w * .5, cy + dn * 1.25, cx - w * .5, cy + dn * 1.25, cx - w, cy + 8); g.closePath(); };
let t = 0, last = performance.now();
function draw() {
  const now = performance.now(), dt = Math.min(50, now - last) / 1000; last = now;
  if (document.hidden) { if (!still()) requestAnimationFrame(draw); return; } // launcher w zasobniku – nic nie rysujemy
  if (!still()) t += dt;
  boost = Math.max(0, boost - dt * .3);
  const play = document.body.dataset.view === 'play' || !document.body.dataset.view;
  dimmed += ((play ? 0 : 1) - dimmed) * Math.min(1, dt * 5);
  const cx = CX, cy = CY, w = EW;
  const bp = t % 6.1, blink = still() ? 0 : bp < .28 ? Math.sin(bp / .28 * Math.PI) : 0;
  const up = EW * .6 * (1 - blink) + 3, dn = EW * .43 * (1 - blink * .55) + 2;
  if (!still() && t > sac.next) sac = { x: (Math.random() - .5) * 12, y: (Math.random() - .5) * 7, next: t + .6 + Math.random() * 1.8 };
  const tx = Math.max(-1, Math.min(1, (mouse.x - cx) / (W * .45))), ty = Math.max(-1, Math.min(1, (mouse.y - cy) / (H * .45)));
  gaze.x += (tx * EW * .25 + sac.x - gaze.x) * .2; gaze.y += (ty * EW * .12 + sac.y - gaze.y) * .2;
  const ix = cx + gaze.x, iy = cy + gaze.y;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  // gałka
  g.save(); g.beginPath(); lid(cx, cy, w, up, dn); g.clip();
  const sc = g.createRadialGradient(ix, iy, R * .8, cx, cy, w * 1.1); sc.addColorStop(0, CFG.sclera[0]); sc.addColorStop(1, CFG.sclera[1]); g.fillStyle = sc; g.fillRect(cx - w, cy - w, w * 2, w * 2);
  g.save(); g.translate(ix, iy); g.rotate(t * .025); g.drawImage(iris, -R, -R);
  for (const s of stars) { const a = .35 + .65 * Math.max(0, Math.sin(t * 2.2 + s.p)); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s); if (s.s > 1 && a > .8) { g.fillRect(s.x - 3, s.y - .4, 6, .8); g.fillRect(s.x - .4, s.y - 3, .8, 6); } }
  g.restore();
  const dome = g.createLinearGradient(ix - R * .7, iy - R * .7, ix + R * .7, iy + R * .7); dome.addColorStop(0, 'rgba(255,255,255,.1)'); dome.addColorStop(.5, 'rgba(0,0,0,0)'); dome.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = dome; g.beginPath(); g.arc(ix, iy, R, 0, 6.283); g.fill();
  const ph = R * .9, pw = R * .075 + boost * R * .42 + Math.sin(t * .8) * 1.2;
  g.save(); g.translate(ix, iy); g.scale(pw / ph, 1); const soft = g.createRadialGradient(0, 0, ph * .75, 0, 0, ph * 1.12); soft.addColorStop(0, '#000'); soft.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = soft; g.beginPath(); g.arc(0, 0, ph * 1.12, 0, 6.283); g.fill(); g.restore();
  if (boost > .02) { g.globalCompositeOperation = 'lighter'; const b2 = g.createRadialGradient(ix, iy, R * .3, ix, iy, R); b2.addColorStop(0, 'rgba(130,140,255,0)'); b2.addColorStop(.7, `rgba(150,140,255,${boost * .4})`); b2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = b2; g.fillRect(ix - R, iy - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over'; }
  const sh = g.createLinearGradient(0, cy - up * 1.1, 0, cy + dn); sh.addColorStop(0, 'rgba(0,0,0,.92)'); sh.addColorStop(.32, 'rgba(0,0,0,.18)'); sh.addColorStop(.75, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(cx - w, cy - w, w * 2, w * 2);
  g.save(); g.beginPath(); lid(cx, cy, w, up, dn); g.shadowColor = '#000'; g.shadowBlur = 34; g.lineWidth = 26; g.strokeStyle = 'rgba(0,0,0,.8)'; g.stroke(); g.restore();
  g.save(); g.translate(cx - w * .28, cy - w * .25); g.rotate(-.18); const wn = g.createLinearGradient(0, -14, 0, 14); wn.addColorStop(0, 'rgba(255,255,255,.75)'); wn.addColorStop(1, 'rgba(255,255,255,.15)'); g.fillStyle = wn; g.shadowColor = 'rgba(255,255,255,.8)'; g.shadowBlur = 12; g.beginPath(); g.ellipse(0, 0, w * .17, w * .07, 0, 0, 6.283); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(cx + w * .23, cy + w * .16, 2.6, 0, 6.283); g.fill();
  const hz = g.createLinearGradient(0, cy + dn * .55, 0, cy + dn * 1.05); hz.addColorStop(0, 'rgba(255,255,255,0)'); hz.addColorStop(1, 'rgba(130,140,255,.22)'); g.fillStyle = hz; g.fillRect(cx - w, cy, w * 2, w);
  g.restore();
  // skóra z otworem
  g.save(); g.beginPath(); g.rect(0, 0, W, H); lid(cx, cy, w, up, dn); g.clip('evenodd'); g.drawImage(skin, 0, 0, W, H); g.restore();
  g.save(); g.beginPath(); lid(cx, cy, w, up, dn); g.strokeStyle = 'rgba(4,1,8,.85)'; g.lineWidth = 8; g.shadowColor = '#000'; g.shadowBlur = 12; g.stroke(); g.restore();
  g.save(); g.beginPath(); lid(cx, cy, w + 9, up + 8, dn + 6); g.strokeStyle = 'rgba(180,190,255,.10)'; g.lineWidth = 9; g.shadowColor = 'rgba(180,190,255,.25)'; g.shadowBlur = 14; g.stroke(); g.restore();
  // pył w powietrzu
  for (const d of dust) { const y = (d.y - t * d.v + H * 20) % H, x = d.x + Math.sin(t * .5 + d.p) * 10; g.fillStyle = `rgba(190,200,255,${.15 + .35 * Math.abs(Math.sin(t + d.p))})`; g.beginPath(); g.arc(x, y, d.r, 0, 6.283); g.fill(); }
  if (boost > .02) { g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(cx, cy, EW * .5, cx, cy, EW * 2); gl.addColorStop(0, `rgba(130,140,255,${boost * .3})`); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  // poza zakładką Graj oko przygasa za panelami
  if (dimmed > .01) { g.fillStyle = `rgba(4,2,10,${dimmed * .62})`; g.fillRect(0, 0, W, H); }
  if (!still()) requestAnimationFrame(draw);
}
resize();
addEventListener('resize', () => { resize(); if (still()) draw(); });
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; if (still()) draw(); });
document.addEventListener('DOMContentLoaded', () => {
  const pb = document.getElementById('playBtn'); if (pb) pb.addEventListener('click', () => { boost = 1; document.body.classList.add('eye-open'); setTimeout(() => document.body.classList.remove('eye-open'), 2600); });
  new MutationObserver(() => { if (still()) draw(); }).observe(document.body, { attributes: true, attributeFilter: ['data-view', 'class'] });
});
requestAnimationFrame(draw);
window.voidEye = { boost: () => { boost = 1; } };
}
