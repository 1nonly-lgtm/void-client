/* Kosmetyki Void Client – podgląd 3D (three.js r128). 1 jednostka = 1 piksel skina Minecrafta.
   Ładowany przez app.js po wczytaniu ustawień: window.__voidCosmoInit = { cosmetics, slots, onChange }. */
{
const INIT = window.__voidCosmoInit || {};
const T = THREE;
const PI = Math.PI;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const hsl = (h, s, l, a) => a === undefined ? `hsl(${h},${s}%,${l}%)` : `hsla(${h},${s}%,${l}%,${a})`;
const HSH = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

/* ---------------- peleryny: 10×16 pikseli, kolor zależny od czasu ---------------- */

/* ---------------- memiczne peleryny: pikselowy font 3×5 ---------------- */
const F35 = { G: '111100101101111', X: '101101010101101', D: '110101101101110', L: '100100100100111', O: '111101101101111', E: '111100110100111', Z: '111001010100111', A: '010101111101101', F: '111100110100100', K: '101101110101101', N: '110101101101101', B: '110101110101110', '4': '101101111001001', '0': '111101101101111', '9': '111101111001111', ':': '000010000010000', '(': '001010010010001', '?': '111001011000010', '!': '010010010000010' };
// czy piksel (x,y) leży na literze ch postawionej w (ox,oy)
const fpx = (ch, x, y, ox, oy) => { const b = F35[ch]; if (!b) return false; const cx = x - ox, cy = y - oy; return cx >= 0 && cx < 3 && cy >= 0 && cy < 5 && b[cy * 3 + cx] === '1'; };
const W3 = 2.0944;
const CAPES = [


 ['smocze_oko', 'Smocze Oko', (x, y, t) => {
   // mgławica w tle z mrugającymi gwiazdami
   const n = HSH(x, y, 41), tw = Math.sin(t * W3 * 2 + n * 20);
   let bg = hsl(250 + n * 40, 55, 7 + n * 7 + Math.max(0, Math.sin(x * .9 + y * .5 + t * W3)) * 5);
   if (n > .9 && tw > .3 && (y < 2 || y > 13)) bg = hsl(230, 80, 80);
   // V nad okiem (znak Void)
   if ((y === 2 && (x === 0 || x === 9)) || (y === 3 && (x === 1 || x === 8)) || (y === 4 && (x === 2 || x === 7)) || (y === 5 && (x === 3 || x === 6)) || (y === 6 && (x === 4 || x === 5))) return hsl(235, 90, 72 + Math.sin(t * W3) * 8);
   // oko: mrugnięcie raz na pętlę, źrenica rozgląda się lewo–środek–prawo
   const ph = t % 3, blink = ph > 2.35 && ph < 2.6;
   const EY = 10, rows = { 8: [2, 7], 9: [1, 8], 10: [0, 9], 11: [1, 8], 12: [2, 7] };
   if (blink) { if (y === EY) return hsl(245, 60, 62); return bg; }
   const r = rows[y];
   if (!r || x < r[0] || x > r[1]) return bg;
   if (x === r[0] || x === r[1] || y === 8 || y === 12) return hsl(245, 60, 62); // powieka
   const look = ph < .9 ? 0 : ph < 1.6 ? -1 : ph < 2.2 ? 1 : 0;
   const px = 4 + look, px2 = 5 + look;
   if (x === px && y >= 9 && y <= 11) return hsl(260, 60, 3); // pionowa źrenica
   if (x === px2 && y === 10) return hsl(260, 60, 6);
   if (x === 2 + look && y === 9) return hsl(0, 0, 96); // odblask
   const d = Math.hypot(x - 4.5 - look, (y - 10) * 1.6);
   return hsl(228 + d * 11 + HSH(x, y, 17) * 24, 85, 66 - d * 7 + Math.sin(t * W3 * 2 + x) * 4); // tęczówka z mgławicą
 }],
 // ── memiczne peleryny (pętla 3 s) ──
 ['gg', 'GG', (x, y, t) => { const by = 5 + Math.round(Math.sin(t * W3 * 2)); if (fpx('G', x, y, 1, by) || fpx('G', x, y, 6, by)) return hsl((t * 120 + x * 20) % 360, 90, 62); return hsl(265, 50, 10 + HSH(x, y, 3) * 4); }],
 ['xd', 'XD', (x, y, t) => { const sh = Math.round(Math.sin(t * W3 * 6)); if (fpx('X', x, y, 1 + sh, 3) || fpx('D', x, y, 6 + sh, 3)) return hsl(48, 100, 60); const tear = (x === 2 || x === 7) && y === 9 + Math.floor((t * 10 / 3 * 2) % 5); if (tear) return hsl(200, 90, 70); return hsl(45, 95, 30 + y); }],
 ['lol', 'LOL', (x, y, t) => { const off = Math.floor(t * 6) % 18; for (let k = 0; k < 4; k++) { const ch = 'LOL '[k]; if (fpx(ch, x, (y + off) % 18, 3, k * 6 - 2)) return hsl(320 + k * 10, 90, 62); } return hsl(280, 60, 12); }],
 ['ez', 'EZ', (x, y, t) => { if (fpx('E', x, y, 1, 4) || fpx('Z', x, y, 6, 4)) return hsl(140, 80, 55); const sp = HSH(x, y, 51); if (sp > .9 && Math.sin(t * W3 * 2 + sp * 30) > .5) return hsl(60, 100, 85); return hsl(150, 40, 10); }],
 ['afk', 'AFK', (x, y, t) => { if (fpx('A', x, y, 1, 0) || fpx('K', x, y, 1, 11)) return hsl(220, 25, 85); if (fpx('F', x, y, 1, 5 + 1)) return hsl(265, 70, 72); for (let i = 0; i < 3; i++) { const u = ((t / 3 + i / 3) % 1); const zx = 7 + Math.round(Math.sin(u * 6)), zy = Math.round(12 - u * 11); if (x === zx && y === zy) return hsl(200, 80, 75, 1); } return hsl(235, 40, 14); }],
 ['ladowanie', 'Ładowanie…', (x, y, t) => { const a = Math.atan2(y - 6, x - 4.5), r = Math.hypot(x - 4.5, y - 6); const head = ((t * W3 * 2) % (PI * 2)) - PI; let d = a - head; while (d < -PI) d += PI * 2; while (d > PI) d -= PI * 2; if (r > 2.2 && r < 3.6) return d < 0 && d > -2.5 ? hsl(270, 90, 70 + d * 10) : hsl(270, 20, 22); if (y === 12 && x > 0 && x < 9) return x - 1 < (((t % 3) / 3) * 8) ? hsl(140, 80, 55) : hsl(0, 0, 25); return hsl(260, 25, 9); }],
 ['blad404', 'Błąd 404', (x, y, t) => { const g = HSH(Math.floor(t * 8), y, 9) > .8 ? 1 : 0; if (fpx('4', x, y, 3 + g, 0) || fpx('0', x, y, 3 - g, 5) || fpx('4', x, y, 3 + g, 10)) return g ? hsl(180, 100, 60) : hsl(0, 85, 60); return HSH(x, Math.floor(y + t * 10), 2) > .97 ? hsl(0, 0, 60) : hsl(0, 0, 7); }],
 ['bsod', 'Niebieski ekran', (x, y, t) => { if (fpx(':', x, y, 1, 2) || fpx('(', x, y, 3, 2)) return hsl(0, 0, 100); if (y === 9 && x > 0 && x < 9 && x < 1 + (((t % 3) / 3) * 8 | 0)) return hsl(0, 0, 100); if (y === 12 || y === 14) return x % 3 === 0 ? hsl(210, 80, 75) : hsl(214, 90, 42); return hsl(214, 90, 42); }],
 ['lag', 'Lag', (x, y, t) => { const r = Math.hypot(x - 4.5, y - 10); const up = y <= 10; const lvl = r < 1.3 ? 0 : r > 2.2 && r < 3.2 ? 1 : r > 4.2 && r < 5.2 ? 2 : -1; if (up && lvl >= 0) { const on = lvl === 0 || (lvl === 1 && Math.sin(t * W3 * 2) > .6); return on ? hsl(0, 85, 58) : hsl(0, 0, 25); } if (y === 13 && (x === 2 || x === 4 || x === 6) && Math.sin(t * W3 * 3) > 0) return hsl(0, 85, 60); return hsl(230, 30, 10); }],
 ['stonks', 'Do góry', (x, y, t) => { const prog = ((t % 3) / 3) * 12; const line = k => 13 - k * 1.05 - (k % 3 === 1 ? 1.5 : 0); if (x <= prog && Math.abs(y - line(x)) < .8) return hsl(140, 85, 55); if (x === Math.min(9, Math.floor(prog)) && Math.abs(y - line(x) + 1) < .6) return hsl(140, 90, 75); if (y % 4 === 0 || x % 3 === 0) return hsl(220, 30, 16); return hsl(220, 35, 10); }],
 ['kotek', 'Mrugający kotek', (x, y, t) => { const blink = ((t * 2) % 3) < .25; const face = (x >= 1 && x <= 8 && y >= 4 && y <= 11) || ((x === 1 || x === 2) && y === 3) || ((x === 7 || x === 8) && y === 3) || ((x === 1 || x === 8) && y === 2); if (!face) return hsl(330, 60, 70 + HSH(x, y, 2) * 6); if ((x === 3 || x === 6) && (blink ? y === 7 : y >= 6 && y <= 7)) return hsl(0, 0, 10); if ((x === 4 || x === 5) && y === 9) return hsl(345, 80, 65); if (y === 8 && (x === 0 || x === 9)) return hsl(0, 0, 90); return hsl(28, 85, 60); }],
 ['kaczka', 'Gumowa kaczuszka', (x, y, t) => { const by = Math.round(Math.sin(t * W3 * 2) * .8); const wv = 11 + Math.sin(x * 1.2 + t * W3 * 2) * .7; if (y > wv) return hsl(200, 80, 50 + (y - wv) * 3); const yy = y - by; const body = Math.hypot((x - 4.5) / 3.6, (yy - 9) / 2.2) < 1, head = Math.hypot(x - 6, yy - 5.5) < 2.1; if (head && x === 7 && yy === 5) return hsl(0, 0, 10); if (x >= 8 && x <= 9 && yy === 6) return hsl(25, 100, 55); if (body || head) return hsl(52, 100, 58); return hsl(195, 70, 80); }],
 ['banan', 'Tańczący banan', (x, y, t) => { const sw = Math.sin(t * W3 * 3) * 1.6; const cx = 4.5 + sw * (1 - y / 16) - Math.sin((y - 2) / 12 * PI) * 2; if (y >= 2 && y <= 13 && Math.abs(x - cx) < 1.4 - Math.abs(y - 7.5) / 12) return y === 2 ? hsl(30, 60, 25) : hsl(52, 95, 60 - (x < cx ? 10 : 0)); return hsl((t * 120 + y * 10) % 360, 60, 22); }],
 ['ping', 'Ping 999', (x, y, t) => { const fl = Math.sin(t * W3 * 4) > 0; if (fpx('9', x, y, 0, 1) || fpx('9', x, y, 3 + 1, 1) || fpx('9', x, y, 7, 1)) return fl ? hsl(0, 90, 60) : hsl(0, 70, 40); if (y >= 9 && y <= 14) { const bar = [0, 1, 2, 3, 4].find(k => x >= 1 + k * 2 && x <= 1 + k * 2); if (bar !== undefined && 14 - y < bar + 1) return bar === 0 ? hsl(0, 90, 55) : hsl(0, 0, 25); } return hsl(0, 30, 10); }],
 ['noob', 'NOOB', (x, y, t) => { const c = Math.floor(t * 4) % 2 ? hsl(48, 100, 60) : hsl(0, 0, 100); if (fpx('N', x, y, 1, 1) || fpx('O', x, y, 6, 1) || fpx('O', x, y, 1, 9) || fpx('B', x, y, 6, 9)) return c; return hsl(200, 70, 35 + HSH(x, y, 4) * 6); }],
 ['pizza', 'Pizza', (x, y, t) => { const w = 9 - y * .55; if (y < 14 && Math.abs(x - 4.5) < w / 2 + .3) { if (y <= 1) return hsl(30, 70, 45); const pep = [[3, 4], [6, 5], [4, 8], [5, 11], [2, 6]].some(([a, b]) => a === x && b === y); if (pep) return hsl(0, 80, 45); const drip = (x === 3 || x === 6) && y > 10 + ((t * 2 + x) % 3); return drip ? hsl(48, 90, 80) : hsl(45, 95, 62); } const dy = (y - Math.floor((t * 16 / 3)) + 32) % 16; return (x === 3 && dy === 15) ? hsl(48, 90, 80) : hsl(10, 60, 14); }],
 // ── v3: nowe peleryny (animacja zapętla się co 3 s) ──
 ['nebula', 'Mgławica Void', (x, y, t) => { const w = 2.0944; const v = Math.sin(x * .55 + y * .25 + t * w) + Math.sin(y * .4 - t * w) + Math.sin((x - y) * .3 + t * w * 2); const s2 = HSH(x, y, 21); if (s2 > .93 && Math.sin(t * w * 2 + s2 * 30) > .3) return hsl(300, 80, 92); return hsl(285 + v * 18, 70, 18 + (v + 3) * 7); }],
 ['pulsar', 'Pulsar', (x, y, t) => { const r = Math.hypot(x - 4.5, y - 7.5); const v = Math.sin(r * 1.4 - t * 2.0944 * 2); return r < 1.2 ? hsl(190, 100, 90) : hsl(200 + v * 20, 90, v > .6 ? 65 : 12 + (v + 1) * 10); }],
 ['krolewska', 'Królewska', (x, y, t) => { const edge = x === 0 || x === 9 || y === 15; if (edge) return hsl(45, 95, 52 + Math.sin(t * 2.0944 * 2 + x + y) * 10); const crown = (y === 4 && x > 1 && x < 8) || (y === 3 && (x === 2 || x === 4 || x === 5 || x === 7)) || (y === 2 && (x === 2 || x === 7)); if (crown) return hsl(45, 100, 60); return hsl(350, 70, 24 + HSH(x, y, 5) * 6); }],
 ['cyberpunk', 'Cyberpunk', (x, y, t) => { if (y < 6) { const sun = Math.hypot(x - 4.5, y - 5) < 3.2 && (y % 2 === 0 || y < 3); return sun ? hsl(25 + y * 8, 100, 60) : hsl(285, 70, 12 + y * 2); } const yy = y - 6; const lineH = ((yy + t * 2) % 3) < .6; const lineV = Math.abs((x - 4.5) / (yy + 1)) % 1.2 < .25; return lineH || lineV ? hsl(310, 100, 62) : hsl(270, 80, 8); }],
 ['lawalampa', 'Lampa lawowa', (x, y, t) => { const w = 2.0944; let f = 0; [[3 + Math.sin(t * w) * 1.5, 4 + ((t / 3 * 16) % 16)], [6, 10 - Math.sin(t * w) * 4], [4.5 + Math.cos(t * w) * 2, 13 - ((t / 3 * 16) % 16)]].forEach(([bx, by]) => { const dy = Math.min(Math.abs(y - by), 16 - Math.abs(y - by)); f += 4 / ((x - bx) ** 2 + dy ** 2 + .5); }); return f > 1 ? hsl(330 - f * 8, 95, 55 + Math.min(20, f * 4)) : hsl(270, 60, 14); }],
 ['wydmy', 'Wydmy', (x, y, t) => { const d1 = 9 + Math.sin(x * .7 + 1) * 1.5, d2 = 12 + Math.sin(x * .5 + 3) * 1.2; if (y > d2) return hsl(28, 70, 40 + HSH(x, y, 3) * 6); if (y > d1) return hsl(35, 75, 55 + HSH(x, y, 4) * 6); if (Math.hypot(x - 7, y - 3) < 1.8) return hsl(45, 100, 75); const sand = HSH((x + Math.floor(t * 10 / 3)) % 10, y, 6) > .92; return sand ? hsl(35, 70, 70) : hsl(20 + y * 4, 85, 55 + y * 2); }],
 ['las', 'Las nocą', (x, y, t) => { const tree = (cx, h) => y > 15 - h && Math.abs(x - cx) < (y - (15 - h)) * .45 + .5; if (tree(2, 9) || tree(7, 11) || tree(5, 6)) return hsl(150, 40, 10 + HSH(x, y, 2) * 4); const fly = HSH(x, y, 33) > .95 && Math.sin(t * 2.0944 + x * 3 + y) > .4; if (fly) return hsl(60, 100, 70); return hsl(225, 50, 12 + (15 - y) * .8); }],
 ['sniezynki', 'Śnieżynki', (x, y, t) => { const yy = (y - t * 5.3333 + 32) % 16; const flake = HSH(x, Math.floor(yy), 9) > .86 || HSH(x, Math.floor((y - t * 5.3333 + 40) % 16), 10) > .93; return flake ? hsl(200, 40, 97) : hsl(210, 60, 30 + y * 2); }],
 ['tecza_pasy', 'Tęczowe pasy', (x, y, t) => hsl(((y + x * .3) * 22 - t * 120) % 360, 85, 58)],
 ['noc', 'Gwiaździsta noc', (x, y, t) => { const sw = Math.sin(x * .8 + y * .5 - t * 2.0944) * .5 + .5; if (Math.hypot(x - 6.5, y - 3.5) < 1.6) return hsl(55, 90, 80); const st = HSH(x, y, 17); if (st > .9) return hsl(50, 90, 70 + Math.sin(t * 2.0944 * 2 + st * 9) * 15); return hsl(222 + sw * 10, 60, 18 + sw * 16); }],
 ['kwiaty', 'Łąka kwiatów', (x, y, t) => { if (y < 6) return hsl(200, 70, 70 + y * 2); const fl = HSH(x, y, 41); const sway = Math.sin(t * 2.0944 + x) > 0; if (fl > .82) return hsl([330, 50, 280, 0][Math.floor(fl * 40) % 4], 85, sway ? 65 : 60); return hsl(110, 55, 32 + HSH(x, y, 42) * 10); }],
 ['arktyka', 'Arktyka', (x, y, t) => { const w = Math.sin(x * .6 + t * 2.0944) * 1.5; if (y < 5 + w * .3) return hsl(160 + Math.sin(x * .9 + t * 2.0944) * 30, 80, 55 - y * 5); if (y > 11 + Math.sin(x) * .5) return hsl(200, 30, 92 + HSH(x, y, 7) * 6); return hsl(215, 60, 20 + y); }],
 ['vapor', 'Vaporwave', (x, y, t) => { const band = Math.floor((y + t * 5.3333) % 16 / 2); return y < 8 ? hsl([300, 280, 260, 200, 180, 300, 320, 260][band % 8], 80, 65) : (x + y) % 2 === 0 ? hsl(300, 70, 30) : hsl(190, 80, 25); }],
 ['ognisko', 'Ognisko', (x, y, t) => { if (y > 13) return hsl(25, 50, 18 + HSH(x, y, 2) * 8); const n = HSH(x, Math.floor(y + t * 5.3333) % 16, 13); const h = (13 - y) - Math.abs(x - 4.5) * 1.2 + n * 3; return h > 6 ? hsl(48, 100, 62) : h > 3 ? hsl(28, 100, 54) : h > 0 ? hsl(8, 90, 44) : hsl(240, 30, 8 + HSH(x, y, 1) * 3); }],
 ['pustka', 'Pustka', (x, y, t) => { const dx = x - 4.5, dy = y - 7.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); const v = Math.sin(a * 3 + r * .9 - t * 2.2); return hsl(268, 70, Math.max(6, 10 + v * 14 + (r < 1.6 ? 40 : 0) - r * 1.2)); }],
 ['zorza', 'Zorza', (x, y, t) => { const w = Math.sin(x * .7 + t * 1.6) * 2 + Math.sin(x * .3 - t) * 1.5; const d = Math.abs(y - 6 - w); return d < 3 ? hsl(150 + d * 25 + Math.sin(t + x) * 20, 80, 55 - d * 12) : hsl(220, 50, 8 + y * .5); }],
 ['plomien', 'Płomień', (x, y, t) => { const n = HSH(x, Math.floor(y + t * 8), 3); const h = 15 - y + n * 6 + Math.sin(x + t * 5) * 1.5; return h > 9 ? hsl(48, 100, 60) : h > 5 ? hsl(25, 100, 52) : h > 1 ? hsl(5, 85, 38) : hsl(0, 40, 8); }],
 ['galaktyka', 'Galaktyka', (x, y, t) => { const s = HSH(x, y, 7); const tw = s > .86 ? (Math.sin(t * 3 + s * 40) * .5 + .5) : 0; return tw > .2 ? hsl(240, 60, 55 + tw * 40) : hsl(250 + Math.sin(x * .6 + y * .3) * 15, 60, 10 + Math.sin(x * .5 - y * .4 + t * .3) * 5); }],
 ['neon', 'Neon', (x, y, t) => { const e = x === 0 || x === 9 || y === 0 || y === 15; if (!e) return hsl(270, 40, 9); const p = y === 0 ? x : x === 9 ? 9 + y : y === 15 ? 24 + (9 - x) : 33 + (15 - y); const d = ((p - t * 14) % 50 + 50) % 50; return d < 8 ? hsl(300 - d * 6, 95, 65 - d * 4) : hsl(280, 60, 22); }],
 ['ender', 'Ender', (x, y, t) => HSH(x, Math.floor(y + t * 4), 11) > .9 ? hsl(285, 90, 70) : hsl(275, 45, 7 + HSH(x, y, 2) * 4)],
 ['tecza', 'Tęcza', (x, y, t) => hsl((y * 18 + x * 6 - t * 90) % 360, 85, 58)],
 ['glitch', 'Glitch', (x, y, t) => { const r = Math.floor(t * 6); const sh = HSH(0, y, r) > .8 ? Math.floor(HSH(1, y, r) * 4) - 2 : 0; const xx = x + sh; return (xx + y) % 4 === 0 ? hsl(185, 90, 55) : HSH(xx, y, r) > .92 ? hsl(330, 95, 60) : hsl(220, 30, 10); }],
 ['lawa', 'Lawa', (x, y, t) => { const v = Math.sin(x * .9 + t * 1.2) + Math.sin(y * .7 - t * 1.7) + Math.sin((x + y) * .5 + t); return v > 1.2 ? hsl(45, 100, 62) : v > .2 ? hsl(22, 100, 50) : v > -.8 ? hsl(8, 85, 32) : hsl(10, 30, 10); }],
 ['ocean', 'Ocean', (x, y, t) => { const w = Math.sin(x * .8 - t * 2 + y * .5) * .5 + .5; const foam = HSH(x, Math.floor(y - t * 3), 5) > .94; return foam ? hsl(190, 60, 85) : hsl(200 + w * 15, 80, 22 + w * 20 + y * .8); }],
 ['matrix', 'Matrix', (x, y, t) => { const sp = 4 + HSH(x, 0, 9) * 6; const head = (t * sp + HSH(x, 1, 9) * 16) % 22; const d = head - y; return d >= 0 && d < 1 ? hsl(120, 90, 80) : d > 0 && d < 7 ? hsl(130, 90, 45 - d * 5) : hsl(140, 40, 5); }],
 ['plazma', 'Plazma', (x, y, t) => { const v = Math.sin(x * .6 + t) + Math.sin(y * .4 + t * 1.3) + Math.sin(Math.hypot(x - 5, y - 8) * .8 - t * 2); return hsl(280 + v * 40, 90, 45 + v * 8); }],
 ['sniezyca', 'Śnieżyca', (x, y, t) => HSH(Math.floor(x + Math.sin(t + y) * .8), Math.floor(y - t * 5), 13) > .86 ? hsl(200, 40, 95) : hsl(210, 45, 26 + y * 1.4)],
 ['zloto', 'Złoto', (x, y, t) => { const s = ((x + y * .6 - t * 9) % 18 + 18) % 18; return s < 2 ? hsl(50, 100, 85) : hsl(42, 85, 40 + ((x * 3 + y * 5) % 7) * 2); }],
 ['krysztal', 'Kryształ', (x, y, t) => { const f = Math.abs(((x * 1.7 + y) % 6) - 3) + Math.abs(((y * 1.3 - x) % 5) - 2.5); return hsl(190 + f * 12 + Math.sin(t * 2 + x) * 10, 80, 30 + f * 6 + (HSH(x, y, Math.floor(t * 3)) > .95 ? 35 : 0)); }],
 ['sakura', 'Sakura', (x, y, t) => HSH(Math.floor(x - Math.sin(t * .8 + y * .3) * 1.2), Math.floor(y - t * 2.2), 17) > .88 ? hsl(340, 90, 85) : hsl(330 - y * 2, 55, 30 + y * 2)],
 ['mglawica', 'Mgławica', (x, y, t) => { const v = Math.sin(x * .5 + t * .4) + Math.sin(y * .35 - t * .3) + Math.sin((x - y) * .4 + t * .2); const st = HSH(x, y, 23) > .93 && Math.sin(t * 4 + x * y) > 0; return st ? hsl(200, 80, 90) : hsl(250 + v * 30, 75, Math.max(6, 14 + v * 9)); }],
 ['burza', 'Burza', (x, y, t) => { const k = Math.floor(t / 2.2), fl = (t % 2.2) < .14; const x0 = 4 + Math.round(Math.sin(y * 1.3 + k * 7) * 2); if (fl && Math.abs(x - x0) < 1) return hsl(210, 100, 95); return hsl(228, 25, 12 + (fl ? 22 : 0) + HSH(x >> 1, y >> 1, k) * 6); }],
 ['dzungla', 'Dżungla', (x, y, t) => { const sw = Math.round(Math.sin(t * 1.5 + y * .4) * .7); const h = HSH(x + sw, y, 31); return h > .55 ? hsl(105 + h * 40, 65, 22 + h * 20) : hsl(140, 50, 8 + h * 6); }],
 ['lod', 'Lód', (x, y, t) => { const crack = (x * 3 + y * 2) % 7 === 0 || (x * 2 - y + 40) % 9 === 0; const band = Math.abs(((x + y - t * 8) % 24 + 24) % 24 - 6) < 1.2; return band ? hsl(190, 100, 92) : hsl(195, 70, crack ? 78 : 48 + HSH(x, y, 4) * 10); }],
 ['krew', 'Krew', (x, y, t) => { const d = (t * 2.4 + HSH(x, 0, 41) * 16) % 22; return y < d - 1 ? hsl(355, 80, 24) : y < d ? hsl(355, 90, 45) : hsl(350, 20, 8 + HSH(x, y, 2) * 4); }],
 ['cyber', 'Cyber', (x, y, t) => { const tr = x % 3 === 1 || y % 4 === 2; if (!tr) return hsl(220, 40, 7); const p = ((x + y * 2 - t * 12) % 24 + 24) % 24; return p < 2 ? hsl(180, 100, 75) : hsl(190, 70, 24); }],
 ['ogniki', 'Ogniki', (x, y, t) => { let b = 0; for (let k = 0; k < 5; k++) { const fx = 4.5 + Math.sin(t * .7 + k * 2.1) * 4, fy = 8 + Math.sin(t * .5 + k * 1.3) * 7; const d = Math.hypot(x - fx, y - fy); b = Math.max(b, (1 - d / 1.6) * (Math.sin(t * 3 + k) * .4 + .6)); } return b > .2 ? hsl(58, 100, 50 + b * 30) : hsl(170, 45, 8 + y * .4); }],
 ['retro', 'Retro', (x, y, t) => { if (y < 9) { const d = Math.hypot(x - 4.5, y - 8); if (d < 4.6 && !(y > 5 && y % 2 === 0)) return hsl(30 + y * 4, 100, 60); return hsl(300 - y * 6, 70, 18 + y * 3); } const gy = ((y - 9) * 2 + t * 6) % 4 < 1, gx = (x * 2 - 9) % 4 === 0; return gy || gx ? hsl(310, 100, 60) : hsl(270, 60, 10); }],
 ['wodospad', 'Wodospad', (x, y, t) => { const sp = ((y - t * 14 + HSH(x, 0, 51) * 16) % 16 + 16) % 16; return sp < 2 ? hsl(195, 80, 92) : hsl(200 + x * 2, 75, 30 + sp * 1.6); }],
 ['portal', 'Portal', (x, y, t) => { const dx = x - 4.5, dy = y - 7.5, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy); const v = Math.sin(a * 2 - r * 1.2 + t * 4); const sp = HSH(x, y, Math.floor(t * 5)) > .93; return sp ? hsl(290, 100, 85) : hsl(275 + v * 15, 85, 22 + v * 14 + Math.max(0, 6 - r) * 3); }],
 ['ksiezyc', 'Księżycowa noc', (x, y, t) => { const d = Math.hypot(x - 6, y - 4); if (d < 2.6) return hsl(50, 30, d < 1.2 ? 95 : 82); const st = HSH(x, y, 61) > .88 && Math.sin(t * 3 + x * y) > 0; return st ? '#fff' : y > 12 ? hsl(250, 30, 8) : hsl(235, 55, 14 + y * .6); }],
 ['siatka', 'Neonowa siatka', (x, y, t) => { if (y < 6) return hsl(300 - y * 10, 80, 20 + y * 6); const gy = ((y - 6) * 2 - t * 5) % 4; return (gy < 1 && gy > -1) || x % 3 === 0 ? hsl(310, 100, 62) : hsl(265, 70, 9); }],
 ['kamuflaz', 'Kamuflaż', (x, y, t) => { const v = Math.sin(x * .9 + Math.sin(y * .5 + t * .4)) + Math.sin(y * .7 - t * .3 + x * .3); return v > .8 ? hsl(85, 30, 40) : v > 0 ? hsl(95, 35, 26) : v > -.8 ? hsl(35, 30, 28) : hsl(80, 20, 14); }],
 ['serca', 'Serduszka', (x, y, t) => { const yy = ((y + t * 3) % 8 + 8) % 8, xx = (x + Math.floor((y + t * 3) / 8) * 3) % 5; const H2 = [[0, 1, 0, 1, 0], [1, 1, 1, 1, 1], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]]; return yy < 4 && H2[Math.floor(yy)][xx] ? hsl(340, 90, 62) : hsl(330, 60, 85); }],
 ['pioruny', 'Pioruny', (x, y, t) => { const k = Math.floor(t * 2.5); const x0 = Math.floor(HSH(k, 0, 71) * 8) + 1 + (y % 4 < 2 ? 0 : 1) - (y > 8 ? 1 : 0); const on = (t * 2.5) % 1 < .35; return on && Math.abs(x - x0) < 1 ? hsl(55, 100, 70) : hsl(225, 60, 12 + (on ? 8 : 0)); }],
 ['szachownica', 'Szachownica', (x, y, t) => { const c = ((x >> 1) + (y >> 1)) % 2; const p = Math.sin(t * 3 - (x + y) * .4) * .5 + .5; return c ? hsl(270, 80, 20 + p * 35) : hsl(270, 30, 6); }],
 ['wulkan', 'Wulkan', (x, y, t) => { const cone = y > 6 && Math.abs(x - 4.5) < (y - 5) * .55; if (cone) return Math.abs(x - 4.5) < .9 && HSH(x, Math.floor(y - t * 6), 3) > .3 ? hsl(25, 100, 55) : hsl(15, 20, 14 + y); const lava = y < 7 && HSH(x, Math.floor(y + t * 5), 81) > .82; return lava ? hsl(35, 100, 60) : hsl(355, 50, 10 + (6 - Math.min(6, y)) * 2); }],
 ['oko', 'Oko', (x, y, t) => { const bl = (t % 4) < .15; const d = Math.hypot((x - 4.5) * 1.2, y - 7.5); if (bl) return Math.abs(y - 7.5) < .8 ? '#1f1033' : hsl(270, 40, 10); if (d < 1.4) return '#0a0a0a'; if (d < 3) return hsl(160 + Math.sin(t) * 20, 80, 45); if (d < 4.6) return hsl(0, 0, 92); return hsl(270, 40, 10 + HSH(x, y, 9) * 4); }],
 ['deszcz', 'Deszcz', (x, y, t) => { const d = ((y - t * 18 + HSH(x, 0, 91) * 16) % 16 + 16) % 16; return d < 1.5 ? hsl(205, 70, 80) : hsl(215, 30, 16 + Math.sin(x * .7 + t) * 3); }],
 ['zachod2', 'Zachód słońca', (x, y, t) => { if (y > 10) return hsl(270, 30, 10 + Math.sin(x + t * 2) * 3 * (HSH(x, y, 3) > .7)); const d = Math.hypot(x - 4.5, y - 9); if (d < 3.2) return hsl(45, 100, 70); return hsl(20 + y * 22 - t * 0, 85, 55 - y * 2.5); }],
 ['fajerwerki', 'Fajerwerki', (x, y, t) => { const W = 2 * PI / 3; let c = hsl(235, 50, 7 + y * .3); [[3, 4, 0, 330], [7, 9, .5, 190], [4, 12, .25, 50]].forEach(([cx, cy, o, h]) => { const u = ((t / 3 * 2 + o) % 1), r = u * 6, d = Math.hypot(x - cx, y - cy); if (Math.abs(d - r) < .75 && u > .08) c = hsl(h + d * 8, 95, 72 - u * 40); else if (d < .8 && u < .12) c = hsl(h, 100, 90); }); return c; }],
 ['kod', 'Cyfrowy deszcz', (x, y, t) => { const k = 1 + Math.floor(HSH(x, 3, 9) * 2), head = ((t / 3) * 20 * k + HSH(x, 1, 9) * 20) % 20, d = head - y; if (d >= 0 && d < 1) return hsl(120, 100, 82); if (d >= 1 && d < 7) return hsl(135, 90, Math.max(8, 48 - d * 6) + (HSH(x, y, Math.floor(t * 4)) > .7 ? 8 : 0)); return hsl(150, 60, 4 + HSH(x, y, 2) * 3); }],
 ['fale', 'Fale oceanu', (x, y, t) => { const W = 2 * PI / 3; const w = 5 + Math.sin(x * .8 + t * W) * 1.2 + Math.sin(x * .35 - t * W) * .6; if (y < w - .6) return hsl(200, 70, 72 - y * 3); if (y < w + .5) return hsl(190, 40, 95); const dd = y - w; return hsl(205 + Math.sin(x + y + t * W) * 6, 80, Math.max(14, 42 - dd * 2.4 + (HSH(x, y + Math.floor(t * 4), 4) > .92 ? 18 : 0))); }],
 ['magma', 'Magma', (x, y, t) => { const W = 2 * PI / 3; const v = Math.sin(x * 1.3 + y * .7) + Math.sin(y * 1.1 - x * .4 + 1.7) + Math.sin((x - y) * .6); const p = Math.sin(t * W + x * .5 + y * .3) * .5 + .5; if (Math.abs(v) < .45) return hsl(18 + p * 24, 100, 45 + p * 20 - Math.abs(v) * 20); return hsl(10, 18, 9 + HSH(x, y, 6) * 6); }],
 ['teczowa', 'Tęczowa fala', (x, y, t) => hsl((((x + y) * 18 - t / 3 * 360) % 360 + 360) % 360, 90, 58)],
 ['sztorm', 'Sztorm', (x, y, t) => { const W = 2 * PI / 3; const m = t % 3, flash = (m >= 1 && m < 1.25) || (m >= 2.5 && m < 2.75); const bx = 5 + Math.round(Math.sin(y * 1.7 + (m > 2 ? 2 : 0)) * 1.4); if (flash && y > 3 && x === bx) return hsl(55, 100, 90); const cl = Math.sin(x * .6 + y * .4 + t * W) * 6 + Math.sin(x * 1.3 - y * .9) * 3; return hsl(230, 12, Math.max(6, (flash ? 34 : 16) + cl - y * .6)); }],
 ['choinka', 'Choinka', (x, y, t) => { if (y === 1 && (x === 4 || x === 5)) return hsl(50, 100, 60 + (Math.floor(t * 4) % 2) * 20); if (y >= 14 && (x === 4 || x === 5)) return hsl(25, 50, 25); const hw = (y - 2) * .42; if (y >= 2 && y < 14 && Math.abs(x - 4.5) <= hw + .3) { if (HSH(x, y, 5) > .8) return hsl((HSH(x, y, 8) * 360 + Math.floor(t * 4) * 90) % 360, 95, 62); return hsl(130, 55, 20 + HSH(x, y, 3) * 10); } return hsl(230, 45, 7 + (HSH(x, y, 1) > .95 ? 40 : 0)); }],
 ['serce', 'Serce', (x, y, t) => { const W = 2 * PI / 3; const sc = 1 + .14 * Math.sin(t * W * 2); const X = (x - 4.5) / (3.8 * sc), Y = (8 - y) / (3.8 * sc); const f = Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y; if (f <= 0) return hsl(345, 85, 52 + (X < -.2 && Y > .3 ? 18 : 0)); return hsl(300, 40, 9 + Math.max(0, .6 - Math.abs(f)) * 10); }],
];

/* ---------------- tekstury pomocnicze ---------------- */
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const nearest = tex => { tex.magFilter = T.NearestFilter; tex.minFilter = T.NearestFilter; return tex; };
const noiseTex = (w, h, base, spread, deco) => {
  const c = canvas(w, h), g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { g.fillStyle = hsl(base[0], base[1], base[2] + (rnd() - .5) * spread); g.fillRect(x, y, 1, 1); }
  if (deco) deco(g, w, h);
  return nearest(new T.CanvasTexture(c));
};
const boxMats = (w, h, d, base, spread, front) => [
  [d, h], [d, h], [w, d], [w, d], [w, h], [w, h]
].map(([a, b], i) => new T.MeshLambertMaterial({ map: noiseTex(a, b, base, spread, i === 4 ? front : null) }));
const box = (w, h, d, mat) => new T.Mesh(new T.BoxGeometry(w, h, d), mat);

/* ---------------- postać ---------------- */
function makePlayer() {
  const root = new T.Group();
  const skin = [28, 45, 62], shirt = [205, 55, 42], pants = [235, 40, 28];
  const head = new T.Group(); head.position.set(0, 24, 0); root.add(head);
  const face = (g) => { g.fillStyle = '#fff'; g.fillRect(1, 4, 2, 1); g.fillRect(5, 4, 2, 1); g.fillStyle = '#3b2a8a'; g.fillRect(2, 4, 1, 1); g.fillRect(5, 4, 1, 1); g.fillStyle = '#8a5a3a'; g.fillRect(3, 6, 2, 1); g.fillStyle = '#4a2f1a'; g.fillRect(0, 0, 8, 2); g.fillRect(0, 2, 1, 1); g.fillRect(7, 2, 1, 1); };
  const hm = boxMats(8, 8, 8, skin, 6, face);
  const hair = noiseTex(8, 8, [25, 45, 18], 6); hm[2].map = hair; hm[5].map = hair;
  const hb = box(8, 8, 8, hm); hb.position.y = 4; head.add(hb);
  const body = box(8, 12, 4, boxMats(8, 12, 4, shirt, 7)); body.position.y = 18; root.add(body);
  const limb = (x, y, base, top) => { const g = new T.Group(); g.position.set(x, y, 0); const m = box(4, 12, 4, boxMats(4, 12, 4, base, 7)); m.position.y = -6; g.add(m); if (top) { const s = box(4.05, 3, 4.05, boxMats(4, 3, 4, skin, 6)); s.position.y = -10.5; g.add(s); } root.add(g); return g; };
  const armR = limb(-6, 24, shirt, true), armL = limb(6, 24, shirt, true);
  const legR = limb(-2, 12, pants), legL = limb(2, 12, pants);
  return { root, head, armR, armL, legR, legL };
}

/* postać ze skina gracza (PNG 64×64 albo stary 64×32) */
function skinUV(geo, u, v, w, h, d, H) {
  const R = (x, y, rw, rh) => [x / 64, 1 - y / H, (x + rw) / 64, 1 - (y + rh) / H];
  const faces = [R(u + d + w, v + d, d, h), R(u, v + d, d, h), R(u + d, v, w, d), R(u + d + w, v, w, d), R(u + d, v + d, w, h), R(u + 2 * d + w, v + d, w, h)];
  const uv = geo.attributes.uv;
  faces.forEach(([u0, v0, u1, v1], f) => {
    if (f === 3) { const t = v0; v0 = v1; v1 = t; } // spód jest odwrócony
    uv.setXY(f * 4, u0, v0); uv.setXY(f * 4 + 1, u1, v0); uv.setXY(f * 4 + 2, u0, v1); uv.setXY(f * 4 + 3, u1, v1);
  });
  uv.needsUpdate = true;
  return geo;
}
function makeSkinPlayer(img, slim) {
  const H = img.height === 32 ? 32 : 64, legacy = H === 32;
  const tex = nearest(new T.Texture(img)); tex.needsUpdate = true;
  const base = new T.MeshLambertMaterial({ map: tex, alphaTest: .5 });
  const over = new T.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: .1, side: T.DoubleSide });
  const part = (w, h, d, u, v, ou, ov, grow) => {
    const g = new T.Group();
    g.add(new T.Mesh(skinUV(new T.BoxGeometry(w, h, d), u, v, w, h, d, H), base));
    if (ou !== null && !legacy) g.add(new T.Mesh(skinUV(new T.BoxGeometry(w + grow, h + grow, d + grow), ou, ov, w, h, d, H), over));
    if (ou !== null && legacy && u === 0 && v === 0) g.add(new T.Mesh(skinUV(new T.BoxGeometry(w + grow, h + grow, d + grow), 32, 0, w, h, d, H), over));
    return g;
  };
  const root = new T.Group();
  const head = new T.Group(); head.position.set(0, 24, 0); root.add(head);
  const hb = part(8, 8, 8, 0, 0, 32, 0, 1); hb.position.y = 4; head.add(hb);
  const body = part(8, 12, 4, 16, 16, 16, 32, .5); body.position.y = 18; root.add(body);
  const aw = slim ? 3 : 4, ax = slim ? 5.5 : 6;
  const limb = (x, y, w, u, v, ou, ov) => { const g = new T.Group(); g.position.set(x, y, 0); const m = part(w, 12, 4, u, v, ou, ov, .5); m.position.y = -6; g.add(m); root.add(g); return g; };
  const armR = limb(-ax, 24, aw, 40, 16, 40, 32);
  const armL = legacy ? limb(ax, 24, aw, 40, 16, null, null) : limb(ax, 24, aw, 32, 48, 48, 48);
  const legR = limb(-2, 12, 4, 0, 16, 0, 32);
  const legL = legacy ? limb(2, 12, 4, 0, 16, null, null) : limb(2, 12, 4, 16, 48, 0, 48);
  return { root, head, armR, armL, legR, legL };
}

/* ---------------- peleryna z falowaniem ---------------- */
function makeCape() {
  const c = canvas(10, 16), g = c.getContext('2d'), tex = nearest(new T.CanvasTexture(c));
  const geo = new T.PlaneGeometry(10, 16, 1, 16); geo.translate(0, -8, 0);
  const mat = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide });
  const mesh = new T.Mesh(geo, mat);
  const pivot = new T.Group(); pivot.position.set(0, 24, -2.4); pivot.add(mesh);
  const base = geo.attributes.position.array.slice();
  return {
    obj: pivot, fn: null,
    update(t, walk) {
      if (!this.fn) return;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 10; x++) { g.fillStyle = this.fn(9 - x, y, t); g.fillRect(x, y, 1, 1); }
      tex.needsUpdate = true;
      pivot.rotation.x = .12 + walk * .55 + Math.sin(t * 1.7) * .05;
      const p = geo.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) { const yy = -base[i + 1] / 16; p[i + 2] = -Math.sin(t * 3.2 + yy * 5 + base[i] * .15) * (.5 + walk) * yy; }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

/* ---------------- skrzydła ---------------- */
function wingCanvas(kind) {
  const S = 128, c = canvas(S, S), g = c.getContext('2d');
  const root = [4, 44];
  const FEATH = { krwawe: [0, 80, 42, 340], mietowe: [160, 55, 78, 180], lawendowe: [270, 50, 80, 295], cytrynowe: [55, 95, 68, 40], turkusowe: [180, 75, 52, 200], grafitowe: [230, 8, 38, 250], koralowe: [12, 85, 68, 350], malinowe: [338, 80, 56, 315], bursztynowe: [35, 95, 55, 15], kosmiczne: [262, 70, 48, 200], anielskie: [220, 30, 96, 225], zlote: [44, 90, 70, 38], feniks: [28, 100, 60, 8], natury: [110, 55, 52, 85], sniezne: [200, 60, 95, 210], kruka: [250, 15, 30, 260], pawie: [175, 70, 45, 220], rozowe: [330, 85, 82, 300], zachodu: [22, 95, 64, 330], oceaniczne: [195, 80, 56, 225], nocne: [245, 35, 30, 275] };
  const MEMB = { demona: [355, 70, 22], smocze: [272, 60, 30], lodowe: [195, 80, 70], cienia: [265, 30, 6], energia: [190, 100, 60], nietoperza: [20, 30, 16] };
  if (FEATH[kind]) {
    const [h, sa, l, h2] = FEATH[kind];
    const layer = (n, len0, len1, w, lo, y0, ang0, ang1) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); const x = 6 + u * 104, y = y0 - u * 34 - Math.sin(u * PI) * 6; const len = len0 + (len1 - len0) * u, a = ang0 + (ang1 - ang0) * u;
      g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, hsl(h, sa, l - lo)); gr.addColorStop(1, hsl(h2, sa, l - lo - 18)); g.fillStyle = gr; g.strokeStyle = hsl(h2, sa * .6, Math.max(20, l - 35)); g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(-w * 1.1, len * .7, 0, len); g.quadraticCurveTo(w * 1.1, len * .7, w, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 2); g.lineTo(0, len - 4); g.stroke(); g.restore(); } };
    layer(11, 46, 74, 7, 8, 58, .35, -.15); layer(10, 30, 44, 7, 4, 48, .3, -.05); layer(9, 16, 24, 7, 0, 40, .2, 0);
    g.fillStyle = hsl(h, sa, Math.min(99, l + 4)); g.beginPath(); g.moveTo(2, 30); g.quadraticCurveTo(60, -4, 118, 4); g.quadraticCurveTo(70, 26, 4, 52); g.closePath(); g.fill();
    g.strokeStyle = hsl(h2, sa * .6, Math.max(20, l - 30)); g.lineWidth = 1.5; g.stroke();
  } else if (kind === 'motyle' || kind === 'wrozki') {
    const lobe = (cx, cy, rx, ry, h) => { const gr = g.createRadialGradient(cx, cy, 2, cx, cy, rx); if (kind === 'wrozki') { gr.addColorStop(0, hsl(h, 90, 92, .85)); gr.addColorStop(.6, hsl(h + 60, 80, 75, .5)); gr.addColorStop(1, hsl(h + 120, 70, 70, .25)); } else { gr.addColorStop(0, hsl(h, 95, 70)); gr.addColorStop(.7, hsl(h + 40, 90, 50)); gr.addColorStop(1, hsl(h + 70, 80, 25)); } g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, -.4, 0, PI * 2); g.fill(); g.strokeStyle = kind === 'wrozki' ? 'rgba(255,255,255,.9)' : '#1a1028'; g.lineWidth = kind === 'wrozki' ? 2 : 3; g.stroke(); };
    if (kind === 'wrozki') { lobe(62, 28, 56, 22, 180); lobe(50, 78, 40, 18, 290); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(6, 44); g.lineTo(40 + i * 14, 12 + i * 12); g.stroke(); } }
    else { lobe(60, 30, 54, 30, 280); lobe(46, 84, 34, 26, 190); g.fillStyle = '#fff'; [[80, 22], [96, 34], [52, 86]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 5, 0, PI * 2); g.fill(); }); }
  } else if (kind === 'mechaniczne') {
    for (let i = 0; i < 7; i++) { g.save(); g.translate(6, 44); g.rotate(-.55 + i * .2); const len = 70 + i * 6 - Math.abs(i - 3) * 8; const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, '#6b7280'); gr.addColorStop(.6, '#cbd5e1'); gr.addColorStop(1, '#94a3b8'); g.fillStyle = gr; g.fillRect(0, -6, len, 12); g.strokeStyle = '#1f2937'; g.lineWidth = 2; g.strokeRect(0, -6, len, 12); g.fillStyle = '#b45309'; for (let k = 14; k < len; k += 16) { g.beginPath(); g.arc(k, 0, 2.2, 0, PI * 2); g.fill(); } g.restore(); }
    g.fillStyle = '#b45309'; g.beginPath(); g.arc(8, 44, 9, 0, PI * 2); g.fill(); g.strokeStyle = '#78350f'; g.lineWidth = 3; g.stroke();
  } else if (kind === 'kosciane') {
    const tips = [[120, 10], [108, 70], [80, 108], [44, 118]];
    g.lineCap = 'round'; g.strokeStyle = '#e7e5e4'; g.lineWidth = 6; tips.forEach(([x, y]) => { g.beginPath(); g.moveTo(root[0], root[1]); g.lineTo(x, y); g.stroke(); });
    g.strokeStyle = '#a8a29e'; g.lineWidth = 2; tips.forEach(([x, y]) => { g.beginPath(); g.moveTo(root[0], root[1]); g.lineTo(x, y); g.stroke(); });
    g.fillStyle = '#f5f5f4'; tips.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, PI * 2); g.fill(); });
    g.strokeStyle = 'rgba(80,20,30,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(tips[0][0], tips[0][1]); for (let i = 1; i < 4; i++) g.quadraticCurveTo((tips[i - 1][0] + tips[i][0]) / 2 - 18, (tips[i - 1][1] + tips[i][1]) / 2 - 10, tips[i][0], tips[i][1]); g.stroke();
  } else {
    const tips = [[120, 10], [108, 70], [80, 108], [44, 118]];
    g.beginPath(); g.moveTo(root[0], root[1] - 22);
    g.lineTo(tips[0][0], tips[0][1]);
    for (let i = 1; i < tips.length; i++) { const [px, py] = tips[i - 1], [qx, qy] = tips[i]; g.quadraticCurveTo((px + qx) / 2 - 14, (py + qy) / 2 - 6, qx, qy); }
    g.quadraticCurveTo(20, 90, root[0], root[1] + 14); g.closePath();
    const col = MEMB[kind] || MEMB.smocze;
    if (kind === 'energia') { g.strokeStyle = hsl(190, 100, 65); g.lineWidth = 4; g.shadowColor = hsl(190, 100, 60); g.shadowBlur = 12; g.stroke(); g.fillStyle = hsl(200, 100, 60, .18); g.fill(); }
    else if (kind === 'lodowe') { const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, hsl(190, 90, 92, .95)); gr.addColorStop(1, hsl(205, 80, 60, .8)); g.fillStyle = gr; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; for (let i = 0; i < 18; i++) { const x = 10 + rnd() * 100, y = 10 + rnd() * 100; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 10); g.lineTo(x - 2, y + 14); g.stroke(); } }
    else if (kind === 'cienia') { const gr = g.createRadialGradient(4, 44, 4, 4, 44, 130); gr.addColorStop(0, '#0b0710'); gr.addColorStop(.75, '#1a0f2e'); gr.addColorStop(1, '#7c3aed'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#a855f7'; g.lineWidth = 2; g.shadowColor = '#a855f7'; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0; }
    else { const gr = g.createLinearGradient(0, 0, 128, 128); gr.addColorStop(0, hsl(col[0], col[1], col[2] + 18)); gr.addColorStop(1, hsl(col[0], col[1], col[2] - 10)); g.fillStyle = gr; g.fill(); }
    g.strokeStyle = kind === 'energia' ? hsl(180, 100, 80) : kind === 'demona' ? '#1a0606' : kind === 'lodowe' ? '#e0f2fe' : kind === 'cienia' ? '#4c1d95' : '#e9d5ff'; g.lineWidth = kind === 'energia' ? 2 : 3;
    tips.forEach(([x, y]) => { g.beginPath(); g.moveTo(root[0], root[1]); g.lineTo(x, y); g.stroke(); });
  }
  return c;
}
const ANIMW = { ogniste: 1, galaktyczne: 1, cyber: 1, teczowe: 1, plazmowe: 1, lawowe: 1, zorzowe: 1, glitch: 1, matrix: 1, burzowe: 1 };
function membranePath(g) {
  const tips = [[120, 10], [108, 70], [80, 108], [44, 118]];
  g.beginPath(); g.moveTo(4, 22); g.lineTo(tips[0][0], tips[0][1]);
  for (let i = 1; i < tips.length; i++) { const [px, py] = tips[i - 1], [qx, qy] = tips[i]; g.quadraticCurveTo((px + qx) / 2 - 14, (py + qy) / 2 - 6, qx, qy); }
  g.quadraticCurveTo(20, 90, 4, 58); g.closePath(); return tips;
}
function animWing(kind, c, t) {
  const g = c.getContext('2d'); g.clearRect(0, 0, 128, 128); g.save(); const tips = membranePath(g); g.clip();
  if (kind === 'ogniste') { for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = Math.sin(x * .08 + t * 3) + Math.sin(y * .1 - t * 5) + Math.sin((x + y) * .05 + t * 2); g.fillStyle = v > 1.2 ? '#fde047' : v > .3 ? '#fb923c' : v > -.6 ? '#dc2626' : '#450a0a'; g.fillRect(x, y, 4, 4); } }
  else if (kind === 'galaktyczne') { const gr = g.createRadialGradient(4, 44, 4, 30, 50, 140); gr.addColorStop(0, '#1e1b4b'); gr.addColorStop(.5, '#4c1d95'); gr.addColorStop(1, '#0c0a1d'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 60; i++) { const x = (HSH(i, 1, 3) * 128), y = HSH(i, 2, 3) * 128, b = Math.sin(t * 3 + i) * .5 + .5; g.fillStyle = `rgba(255,255,255,${b})`; g.fillRect(x, y, 2, 2); } }
  else if (kind === 'cyber') { g.fillStyle = 'rgba(6,20,30,.85)'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(34,211,238,.35)'; g.lineWidth = 1; for (let k = 0; k < 128; k += 12) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); } const p = (t * 60) % 160; g.fillStyle = '#67e8f9'; for (let k = 0; k < 128; k += 24) { g.fillRect(p - 20, k, 6, 2); g.fillRect(k, p - 40, 2, 6); } }
  else if (kind === 'plazmowe') { for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = Math.sin(x * .06 + t) + Math.sin(y * .05 + t * 1.3) + Math.sin(Math.hypot(x - 40, y - 60) * .08 - t * 2); g.fillStyle = hsl(280 + v * 40, 90, 45 + v * 8); g.fillRect(x, y, 4, 4); } }
  else if (kind === 'lawowe') { for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = Math.sin(x * .07 + t * .8) + Math.sin(y * .06 - t * 1.1) + Math.sin((x + y) * .04 + t * .6); g.fillStyle = v > 1.3 ? '#fef08a' : v > .5 ? '#f97316' : v > -.4 ? '#b91c1c' : '#1c0a0a'; g.fillRect(x, y, 4, 4); } }
  else if (kind === 'zorzowe') { g.fillStyle = '#04111c'; g.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 2) { const y0 = 40 + Math.sin(x * .05 + t * 1.4) * 18; const gr = g.createLinearGradient(0, y0 - 30, 0, y0 + 50); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, hsl(150 + Math.sin(x * .03 + t) * 40, 90, 55)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y0 - 30, 2, 80); } }
  else if (kind === 'glitch') { const r = Math.floor(t * 8); g.fillStyle = '#0b0b14'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 4) { const sh = HSH(0, y, r) > .8 ? (HSH(1, y, r) - .5) * 30 : 0; for (let x = 0; x < 128; x += 4) { const v = HSH(x >> 3, y >> 3, 7); if (v > .7) { g.fillStyle = v > .9 ? '#f0abfc' : '#22d3ee'; g.fillRect(x + sh, y, 4, 4); } } } }
  else if (kind === 'matrix') { g.fillStyle = '#020a04'; g.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 6) { const head = (t * (40 + HSH(x, 0, 4) * 50) + HSH(x, 1, 4) * 160) % 160; for (let y = 0; y < 128; y += 6) { const d = head - y; if (d < 0 || d > 60) continue; g.fillStyle = d < 6 ? '#bbf7d0' : hsl(140, 90, Math.max(10, 50 - d * .7)); g.fillRect(x + 1, y + 1, 4, 4); } } }
  else if (kind === 'burzowe') { for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = Math.sin(x * .06 + t * .9) + Math.sin(y * .08 - t * .7) + Math.sin((x + y) * .03 + t * .4); g.fillStyle = hsl(228, 14, 14 + v * 6); g.fillRect(x, y, 4, 4); } const m = t % 2.5; if (m < .2) { g.fillStyle = 'rgba(224,231,255,.35)'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fef9c3'; g.lineWidth = 3; g.shadowColor = '#fde047'; g.shadowBlur = 12; g.beginPath(); let x = 70, y = 10; g.moveTo(x, y); while (y < 118) { x += (HSH(y, 3, Math.floor(t / 2.5)) - .5) * 30; y += 14; g.lineTo(x, y); } g.stroke(); g.shadowBlur = 0; } }
  else { for (let y = 0; y < 128; y += 2) { g.fillStyle = hsl((y * 3 - t * 120) % 360, 90, 60); g.fillRect(0, y, 128, 2); } }
  g.restore();
  g.strokeStyle = kind === 'matrix' ? '#4ade80' : kind === 'burzowe' ? '#c7d2fe' : kind === 'cyber' || kind === 'glitch' ? '#22d3ee' : kind === 'ogniste' || kind === 'lawowe' ? '#fde047' : kind === 'teczowe' ? '#fff' : kind === 'zorzowe' ? '#6ee7b7' : '#c4b5fd'; g.lineWidth = 3; if (kind === 'cyber') { g.shadowColor = '#22d3ee'; g.shadowBlur = 10; }
  membranePath(g); g.stroke(); tips.forEach(([x, y]) => { g.beginPath(); g.moveTo(4, 44); g.lineTo(x, y); g.stroke(); }); g.shadowBlur = 0;
}
const W3D = { pikselowe: 'vox', diamentowe: 'vox', zlotepix: 'vox', snieznepix: 'vox', krysztalowe: 'cry', ametystowe: 'cry', szmaragdowe: 'cry', rubinowe: 'cry', ostrza: 'bla', ostrzalod: 'bla', szkielet: 'bone', zebatki: 'gear', kule: 'orb' };
const VOXPAL = { pikselowe: [0x7c3aed, 0x8b5cf6, 0xa78bfa, 0xc4b5fd, 0x6d28d9], diamentowe: [0x0891b2, 0x22d3ee, 0x67e8f9, 0xa5f3fc, 0x0e7490], zlotepix: [0xb45309, 0xf59e0b, 0xfcd34d, 0xfde68a, 0xd97706], snieznepix: [0xe0f2fe, 0xf8fafc, 0xbae6fd, 0xffffff, 0x7dd3fc] };
const CRYPAL = { krysztalowe: [0x67e8f9, 0x0e7490, 0xa5f3fc], ametystowe: [0xc084fc, 0x6b21a8, 0xe9d5ff], szmaragdowe: [0x34d399, 0x065f46, 0xa7f3d0], rubinowe: [0xbe123c, 0x4c0519, 0xfb7185] };
function makeVoxelWings(kind) {
  const grp = new T.Group(); grp.position.set(0, 21, -2.6);
  const type = W3D[kind], crystal = type === 'cry';
  const pal = VOXPAL[kind] || VOXPAL.pikselowe;
  const cc = CRYPAL[kind] || CRYPAL.krysztalowe;
  const spin = [];
  const wings = [1, -1].map(side => { const p = new T.Group(); p.scale.x = side; p.position.x = side * 1.2; grp.add(p);
    if (type === 'bone') {
      const bm = lam(0xf5f5f4), dm = lam(0xa8a29e);
      const arm = box(22, 1.6, 1.6, bm); arm.position.set(11, 11, 0); arm.rotation.z = .37; p.add(arm);
      [[21, 13, -1.25, 9], [16, 11, -1.6, 12], [10, 9, -1.75, 11], [5, 7, -1.9, 8]].forEach(([x, y, a, l]) => { const g2 = new T.Group(); g2.position.set(x, y + 2, 0); g2.rotation.z = a; const b = box(l, 1.1, 1.1, bm); b.position.x = l / 2; const j = box(1.8, 1.8, 1.8, dm); g2.add(b, j); p.add(g2); });
      const sh = new T.Shape(); sh.moveTo(1, 7); sh.lineTo(22, 15); sh.quadraticCurveTo(19, 8, 26, 5); sh.quadraticCurveTo(18, 3, 22, -3); sh.quadraticCurveTo(14, 0, 14, -6); sh.quadraticCurveTo(8, 0, 4, -2); sh.lineTo(1, 4);
      const memb = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: 0x7f1d1d, transparent: true, opacity: .45, side: T.DoubleSide })); memb.position.z = -.4; p.add(memb);
    } else if (type === 'gear') {
      const met = lam(0x9ca3af, 0x111111), cop = lam(0xb45309, 0x1c0a00);
      for (let i = 0; i < 5; i++) { const pl = box(16 - i * 1.5, 2.4, .8, met); pl.position.set(9 - i * .4, 8 - i * 3.4, 0); pl.rotation.z = .3 - i * .17; p.add(pl); }
      [[4, 6, 3], [10, 2, 2.2], [15, 7, 2.6]].forEach(([x, y, r]) => { const gr = new T.Group(); gr.position.set(x, y, .9); const c = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), cop); c.rotation.x = Math.PI / 2; gr.add(c); for (let k = 0; k < 8; k++) { const tth = box(1, 1, 1, cop); const a = k / 8 * Math.PI * 2; tth.position.set(Math.cos(a) * (r + .5), Math.sin(a) * (r + .5), 0); gr.add(tth); } p.add(gr); spin.push(gr); });
    } else if (type === 'orb') {
      const gm2 = new T.MeshBasicMaterial({ color: 0xa78bfa }); const gl2 = new T.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 14; i++) { const u = i / 13; const x = 2 + u * 22, y = 9 + Math.sin(u * Math.PI) * 4 - u * 4; const r = 1.6 - u * .6; const o = new T.Mesh(new T.SphereGeometry(r, 12, 10), gm2); o.position.set(x, y, 0); const gw = new T.Mesh(new T.SphereGeometry(r * 2, 12, 10), gl2); gw.position.copy(o.position); p.add(o, gw); spin.push(o);
        if (i % 2 === 0) for (let k = 1; k < 4; k++) { const d = new T.Mesh(new T.SphereGeometry(r * (1 - k * .2), 10, 8), gm2); d.position.set(x - k * .6, y - k * 3.2, 0); p.add(d); } }
    } else if (type === 'bla') {
      const lod = kind === 'ostrzalod';
      const bm = new T.MeshBasicMaterial({ color: lod ? 0xcffafe : 0xf0abfc }); const gm = new T.MeshBasicMaterial({ color: lod ? 0x22d3ee : 0xd946ef, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false });
      for (let i = 0; i < 6; i++) { const len = 12 + i * 2.6 - Math.max(0, i - 3) * 4; const a = .7 - i * .26; const b = new T.Group(); b.rotation.z = a; const blade = box(len, .9, .5, bm); blade.position.x = len / 2 + 1; const glw = box(len + 1, 2.4, 1.2, gm); glw.position.x = len / 2 + 1; b.add(blade, glw); p.add(b); }
    } else if (crystal) {
      const mat = new T.MeshLambertMaterial({ color: cc[0], emissive: cc[1], transparent: true, opacity: .85 });
      const glow = new T.MeshBasicMaterial({ color: cc[2], transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false });
      [[4, 6, 2.2], [9, 9, 2.8], [14, 11, 3], [19, 12, 2.6], [23, 11, 2], [7, 0, 2.4], [12, 2, 2.8], [17, 3, 2.2], [10, -6, 2], [15, -5, 1.8]].forEach(([x, y, r], i) => { const o = new T.Mesh(new T.OctahedronGeometry(r), mat); o.position.set(x, y, 0); o.scale.y = 1.8; o.rotation.z = -.5 + i * .07; p.add(o); const gl = new T.Mesh(new T.OctahedronGeometry(r * 1.35), glow); gl.position.copy(o.position); gl.scale.y = 1.8; gl.rotation.z = o.rotation.z; p.add(gl); });
    } else {
      const rows = [[1, 5, 9], [2, 4, 11], [3, 2, 13], [4, 0, 14], [5, -2, 13], [6, -4, 11], [7, -6, 8], [8, -8, 5]];
      rows.forEach(([r, y, len], i) => { for (let x = 0; x < len; x++) { if (HSH(x, i, 5) > .93) continue; const b = box(1.9, 1.9, 1.2, lam(pal[(x + i) % pal.length], x === len - 1 ? 0x2e1065 : 0)); b.position.set(1 + x * 2, y + x * .55, 0); p.add(b); } });
    }
    return p; });
  return { obj: grp, update(t) { const f = Math.sin(t * 2.2); wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (.5 + f * .3); w.rotation.z = (i ? -1 : 1) * .1; }); spin.forEach((o, i) => { if (type === 'gear') o.rotation.z = t * (i % 2 ? -1.5 : 1.5); else o.scale.setScalar(1 + Math.sin(t * 3 + i * .6) * .15); }); } };
}
// małe skrzydełka: te same wzory, ale o połowę mniejsze i machają szybciej
const MINIW = { m_natury: ['natury', .5], m_cyber: ['cyber', .5], m_teczowe: ['teczowe', .5], m_plazmowe: ['plazmowe', .5], m_lawowe: ['lawowe', .5], m_zorzowe: ['zorzowe', .5], m_glitch: ['glitch', .5], m_kosciane: ['kosciane', .5], m_mechaniczne: ['mechaniczne', .5], m_diamentowe: ['diamentowe', .5], m_ametystowe: ['ametystowe', .5], m_szmaragdowe: ['szmaragdowe', .5], m_rubinowe: ['rubinowe', .5], m_ostrza: ['ostrza', .5], m_szkielet: ['szkielet', .5], m_kule: ['kule', .55], m_krwawe: ['krwawe', .5], m_mietowe: ['mietowe', .5], m_lawendowe: ['lawendowe', .5], m_cytrynowe: ['cytrynowe', .5], m_turkusowe: ['turkusowe', .5], m_grafitowe: ['grafitowe', .5], m_koralowe: ['koralowe', .5], m_malinowe: ['malinowe', .5], m_bursztynowe: ['bursztynowe', .5], m_kosmiczne: ['kosmiczne', .5], m_nocne: ['nocne', .5], m_oceaniczne: ['oceaniczne', .5], m_zlote: ['zlote', .5], m_sniezne: ['sniezne', .5], m_pawie: ['pawie', .5], m_zachodu: ['zachodu', .5], m_matrix: ['matrix', .5], m_burzowe: ['burzowe', .5], m_anielskie: ['anielskie', .5], m_demona: ['demona', .48], m_nietoperza: ['nietoperza', .45], m_smocze: ['smocze', .5], m_feniks: ['feniks', .5], m_kruka: ['kruka', .48], m_rozowe: ['rozowe', .48], m_ogniste: ['ogniste', .48], m_galaktyczne: ['galaktyczne', .5], m_cienia: ['cienia', .5], m_lodowe: ['lodowe', .5], m_energia: ['energia', .5], m_motyle: ['motyle', .55, 1.1], m_wrozki: ['wrozki', .55, 1.1], m_krysztalowe: ['krysztalowe', .5], m_pikselowe: ['pikselowe', .5] };
function makeWings(kind) {
  const mini = MINIW[kind];
  if (mini) {
    const o = makeWings(mini[0]), sp = mini[2] || 1.7;
    o.obj.scale.setScalar(mini[1]); o.obj.position.y += 1; o.obj.position.z += .4;
    const up = o.update; o.update = t => up(t * sp);
    return o;
  }
  if (W3D[kind]) return makeVoxelWings(kind);
  const grp = new T.Group(); grp.position.set(0, 21, -2.6);
  const wc = ANIMW[kind] ? canvas(128, 128) : wingCanvas(kind); if (ANIMW[kind]) animWing(kind, wc, 0);
  const tex = new T.CanvasTexture(wc);
  const add = kind === 'energia';
  const solid = !['energia', 'motyle', 'wrozki', 'kosciane', 'lodowe', 'cyber', 'galaktyczne'].includes(kind);
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: add || kind === 'wrozki' || kind === 'lodowe' ? .02 : .3, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending, depthWrite: !add });
  const geo = new T.PlaneGeometry(26, 26); geo.translate(13 - 26 * 4 / 128, -(13 - 26 * 44 / 128), 0);
  const wings = [1, -1].map(side => { const p = new T.Group(); const m = new T.Mesh(geo, mat); p.add(m); p.scale.x = side; p.position.x = side * 1.2; grp.add(p);
    if (solid) { const back = new T.Mesh(geo, mat.clone()); back.material.color = new T.Color(.55, .55, .6); back.scale.set(.82, .82, 1); back.position.z = -.6; p.add(back); }
    return p; });
  return { obj: grp, update(t) { const f = Math.sin(t * (kind === 'motyle' || kind === 'wrozki' ? 6 : kind === 'mechaniczne' ? 1.6 : 2.4)); wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (.55 + f * .35); w.rotation.z = (i ? -1 : 1) * .12; }); if (kind === 'motyle' || kind === 'wrozki') mat.color.setHSL((t * .08) % 1, .6, .8); if (kind === 'feniks') mat.color.setHSL(.05 + Math.sin(t * 3) * .03, 1, .6 + Math.sin(t * 5) * .08); if (add) mat.opacity = .75 + Math.sin(t * 4) * .25; if (ANIMW[kind]) { animWing(kind, wc, t); tex.needsUpdate = true; } } };
}

/* ---------------- czapki ---------------- */
const lam = (c, e) => new T.MeshLambertMaterial({ color: c, emissive: e || 0x000000 });
const bas = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o !== undefined, opacity: o === undefined ? 1 : o });
function makeHat(kind) {
  const g = new T.Group(); g.position.set(0, 32, 0); let up = () => {};
  if (kind === 'korona') {
    const gold = lam(0xf5c542, 0x3a2600);
    [[0, 4.4, 9, .9], [0, -4.4, 9, .9], [4.4, 0, .9, 9], [-4.4, 0, .9, 9]].forEach(([x, z, w, d]) => { const b = box(w, 2, d, gold); b.position.set(x, 1, z); g.add(b); });
    [[4.4,4.4],[-4.4,4.4],[4.4,-4.4],[-4.4,-4.4],[0,4.4],[0,-4.4],[4.4,0],[-4.4,0]].forEach(([x,z],i)=>{ const sp = box(1.4, i<4?3.2:2.4, 1.4, gold); sp.position.set(x, i<4?3.4:3, z); g.add(sp); });
    [0xe11d48, 0x2563eb, 0x16a34a, 0xa855f7].forEach((c, i) => { const j = box(1.2, 1.2, .6, bas(c)); const a = i * PI / 2; j.position.set(Math.sin(a) * 4.9, 1, Math.cos(a) * 4.9); j.rotation.y = a; g.add(j); });
  } else if (kind === 'aureola') {
    const ring = new T.Mesh(new T.TorusGeometry(4.6, .55, 8, 40), bas(0xfde68a)); ring.rotation.x = PI / 2; g.add(ring);
    const glow = new T.Mesh(new T.TorusGeometry(4.6, 1.6, 8, 40), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: .25, blending: T.AdditiveBlending, depthWrite: false })); glow.rotation.x = PI / 2; g.add(glow);
    up = t => { g.position.y = 11 + Math.sin(t * 2) * .6; g.rotation.y = t * .6; };
  } else if (kind === 'sombrero') {
    const st = lam(0xd6a85c, 0x2a1a05), band = lam(0xdc2626), band2 = lam(0x16a34a);
    const brim = new T.Mesh(new T.CylinderGeometry(9, 9.5, .7, 28), st); brim.position.y = .4; g.add(brim);
    const top = new T.Mesh(new T.CylinderGeometry(2.6, 4, 5.5, 20), st); top.position.y = 3.4; g.add(top);
    const b1 = new T.Mesh(new T.CylinderGeometry(4.05, 4.05, .9, 20), band); b1.position.y = 1.4; g.add(b1);
    const b2 = new T.Mesh(new T.CylinderGeometry(3.85, 3.85, .5, 20), band2); b2.position.y = 2.2; g.add(b2);
    const rim = new T.Mesh(new T.TorusGeometry(9.2, .35, 6, 30), band); rim.rotation.x = PI / 2; rim.position.y = .5; g.add(rim);
  } else if (kind === 'beret') {
    const m = lam(0x7c3aed, 0x1e0b40);
    const b = new T.Mesh(new T.SphereGeometry(5.2, 18, 10, 0, PI * 2, 0, PI / 2), m); b.scale.set(1.05, .45, 1); b.position.set(.8, -.2, 0); b.rotation.z = -.18; g.add(b);
    const nub = box(.6, 1, .6, m); nub.position.set(1.2, 2.2, 0); g.add(nub);
    const band = new T.Mesh(new T.CylinderGeometry(4.5, 4.5, .6, 20), lam(0x4c1d95)); band.position.y = -.4; g.add(band);
  } else if (kind === 'rycerz') {
    g.position.y = 28;
    const st = lam(0x8b95a7, 0x111827), dk = lam(0x111827);
    [[0, 0, 4.4, 9.2, 8.4, .5], [0, 0, -4.4, 9.2, 8.4, .5], [4.4, 0, 0, .5, 8.4, 9.2], [-4.4, 0, 0, .5, 8.4, 9.2]].forEach(([x, y, z, w, h, d]) => { const b = box(w, h, d, st); b.position.set(x, y, z); g.add(b); });
    const top = box(9.2, .6, 9.2, st); top.position.y = 4.3; g.add(top);
    [-1.5, 0, 1.5].forEach(y => { const sl = box(6, .5, .3, dk); sl.position.set(0, y + .5, 4.7); g.add(sl); });
    const plume = []; for (let i = 0; i < 5; i++) { const pf = box(1, 1.2, 1.4, lam(0xdc2626, 0x450a0a)); pf.position.set(0, 5.2 + i * .9, -i * .9); g.add(pf); plume.push(pf); }
    up = t => plume.forEach((pf, i) => pf.position.x = Math.sin(t * Q4 * 2 + i * .7) * .15 * i);
  } else if (kind === 'krolik') {
    const w = lam(0xf8fafc), pink = lam(0xf9a8d4);
    [1, -1].forEach(s2 => { const e = new T.Group(); e.position.set(s2 * 2.2, 0, 0); g.add(e); const o = box(1.8, 7, 1, w); o.position.y = 3.5; e.add(o); const i2 = box(1, 5.6, .3, pink); i2.position.set(0, 3.6, .55); e.add(i2); e.rotation.z = s2 * -.12; e.userData.s = s2; });
    up = t => g.children.forEach((e, i) => { e.rotation.x = Math.sin(t * Q4 * 2 + i) * .12; });
  } else if (kind === 'kucharz') {
    const w = lam(0xffffff, 0x222222);
    const band = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 2.4, 20), w); band.position.y = 1.2; g.add(band);
    [[0, 5, 0, 4.2], [-2.4, 4.4, 1.2, 3], [2.4, 4.4, 1.2, 3], [0, 4.6, -2.2, 3.2], [0, 6.4, 0, 3]].forEach(([x, y, z, r]) => { const b = new T.Mesh(new T.SphereGeometry(r, 14, 10), w); b.position.set(x, y, z); g.add(b); });
  } else if (kind === 'gogle') {
    g.position.y = 28.3;
    const strap = new T.Mesh(new T.CylinderGeometry(4.55, 4.55, 1.2, 24, 1, true), lam(0x1e1b4b)); g.add(strap);
    const glassM = new T.MeshLambertMaterial({ color: 0xc084fc, emissive: 0x6d28d9, transparent: true, opacity: .85 });
    const frame = box(8.4, 2.6, .9, lam(0x111827)); frame.position.z = 4.5; g.add(frame);
    const gl = box(7.6, 2, .4, glassM); gl.position.z = 5; g.add(gl);
    const shine = box(1.2, .5, .1, bas(0xffffff, .8)); shine.position.set(-2.4, .5, 5.25); g.add(shine);
    up = t => { glassM.emissive.setHSL(.75 + Math.sin(t * Q4 * 2) * .05, .8, .35); shine.position.x = -3 + ((t / 2) % 1) * 6; };
  } else if (kind === 'kwiat') {
    const stem = box(.4, 2, .4, lam(0x16a34a)); stem.position.set(2, 1, 1); g.add(stem);
    const f = new T.Group(); f.position.set(2, 2.4, 1); g.add(f);
    for (let i = 0; i < 8; i++) { const pt = new T.Mesh(new T.SphereGeometry(1.1, 10, 8), lam(0xf472b6, 0x500724)); pt.scale.set(1, .35, .6); const a = i / 8 * PI * 2; pt.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3); pt.rotation.y = -a; f.add(pt); }
    const c = new T.Mesh(new T.SphereGeometry(.8, 10, 8), lam(0xfde047, 0x713f12)); c.position.y = .2; f.add(c);
    const lf = box(1.6, .2, .8, lam(0x22c55e)); lf.position.set(1, 1.2, 1); lf.rotation.z = .4; g.add(lf);
    up = t => { f.rotation.y = t * Q4; f.rotation.z = Math.sin(t * Q4 * 2) * .1; };
  } else if (kind === 'antenki') {
    const glow = [];
    [1, -1].forEach(s2 => { const a = new T.Mesh(new T.CylinderGeometry(.2, .25, 5, 6), lam(0x84cc16)); a.position.set(s2 * 2, 2.4, 0); a.rotation.z = -s2 * .3; g.add(a); const b = new T.Mesh(new T.SphereGeometry(.9, 10, 8), bas(0xbef264)); b.position.set(s2 * 2.8, 5, 0); g.add(b); const sp = new T.Sprite(new T.SpriteMaterial({ map: TEX.glow('rgba(190,242,100,1)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sp.position.copy(b.position); g.add(sp); glow.push([b, sp, s2]); });
    up = t => glow.forEach(([b, sp, s2], i) => { const k = .5 + .5 * Math.sin(t * Q4 * 4 + i * PI); sp.scale.setScalar(2.5 + k * 2); b.position.y = 5 + Math.sin(t * Q4 * 2 + i) * .3; sp.position.y = b.position.y; });
  } else if (kind === 'wizjer') {
    g.position.y = 28.5;
    const m = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .9 });
    const v = box(9.2, 1.6, .6, m); v.position.z = 4.5; g.add(v);
    const side = [1, -1].map(s2 => { const b = box(.6, 2.4, 3, lam(0x111827)); b.position.set(s2 * 4.6, 0, 3); g.add(b); return b; });
    const scan = box(1.4, 1.7, .2, bas(0xffffff, .9)); scan.position.z = 4.85; g.add(scan);
    up = t => { scan.position.x = Math.sin(t * Q4 * 2) * 3.6; m.color.setHSL(.52 + Math.sin(t * Q4) * .05, 1, .55); };
  } else if (kind === 'urodziny') {
    const cone = new T.Mesh(new T.ConeGeometry(2.6, 7, 20), new T.MeshLambertMaterial({ map: (() => { const c = canvas(32, 32), x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = ['#f472b6', '#facc15', '#60a5fa', '#a78bfa'][i % 4]; x.fillRect(0, i * 4, 32, 4); } x.fillStyle = '#fff'; for (let i = 0; i < 14; i++) x.fillRect(HSH(i, 1, 2) * 30, HSH(i, 2, 3) * 30, 2, 2); return nearest(new T.CanvasTexture(c)); })() }));
    cone.position.set(1, 3.5, 0); cone.rotation.z = -.15; g.add(cone);
    const pom = new T.Mesh(new T.SphereGeometry(1, 10, 8), lam(0xfef08a)); pom.position.set(1.9, 7.2, 0); g.add(pom);
    up = t => { pom.scale.setScalar(1 + Math.sin(t * Q4 * 4) * .08); };
  } else if (kind === 'rogi') {
    [1, -1].forEach(s => { let p = new T.Group(); p.position.set(s * 3, 0, 0); g.add(p); for (let i = 0; i < 4; i++) { const b = box(2.4 - i * .45, 2.2, 2.4 - i * .45, lam(i < 2 ? 0x7f1d1d : 0x1c0a0a)); b.position.y = 1.1; p.add(b); const n = new T.Group(); n.position.y = 2; n.rotation.z = -s * .35; n.rotation.x = -.15; p.add(n); p = n; } });
  } else if (kind === 'kot') {
    [1, -1].forEach(s => { const e = new T.Group(); e.position.set(s * 2.6, 0, .5); e.rotation.z = -s * .25; const o = box(2.6, 3, 1, lam(0x2b2b33)); o.position.y = 1.5; const i = box(1.4, 1.8, .2, lam(0xf9a8d4)); i.position.set(0, 1.3, .55); e.add(o, i); g.add(e); });
  } else if (kind === 'czarodziej') {
    const c = canvas(32, 32), x = c.getContext('2d'); x.fillStyle = '#3b1d8f'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#fde68a'; for (let i = 0; i < 14; i++) x.fillRect(rnd() * 32 | 0, rnd() * 32 | 0, 1, 1);
    const m = new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(c)) });
    const brim = new T.Mesh(new T.CylinderGeometry(7, 7, .6, 8), m); brim.position.y = .3; g.add(brim);
    const cone = new T.Mesh(new T.ConeGeometry(4.6, 11, 8), m); cone.position.set(0, 5.8, -.6); cone.rotation.x = -.18; g.add(cone);
    const band = new T.Mesh(new T.CylinderGeometry(4.7, 4.7, 1, 8), lam(0xfacc15)); band.position.y = 1.1; g.add(band);
  } else if (kind === 'sluchawki') {
    const band = new T.Mesh(new T.TorusGeometry(5, .6, 6, 24, PI), lam(0x18181b)); band.position.y = -4; g.add(band);
    const leds = [];
    [1, -1].forEach(s => { const cup = box(1.6, 4, 4, lam(0x27272a)); cup.position.set(s * 4.9, -4, 0); g.add(cup); const l = box(.4, 3, 3, bas(0xa855f7)); l.position.set(s * 5.8, -4, 0); g.add(l); leds.push(l); });
    up = t => leds.forEach(l => l.material.color.setHSL((t * .15) % 1, .9, .6));
  } else if (kind === 'cylinder') {
    const blk = lam(0x111114); const b = new T.Mesh(new T.CylinderGeometry(6.5, 6.5, .6, 24), blk); b.position.y = .3; g.add(b);
    const top = new T.Mesh(new T.CylinderGeometry(4.2, 4.2, 7, 24), blk); top.position.y = 4; g.add(top);
    const band = new T.Mesh(new T.CylinderGeometry(4.3, 4.3, 1.2, 24), lam(0xa855f7)); band.position.y = 1.4; g.add(band);
  } else if (kind === 'mikolaj') {
    const red = lam(0xdc2626), wht = lam(0xf8fafc);
    const brim = box(9.4, 1.8, 9.4, wht); brim.position.y = .9; g.add(brim);
    let p = g; [[8, 3], [6.4, 3], [4.8, 2.6], [3.2, 2.4]].forEach(([w, hh], i) => { const n = new T.Group(); n.position.y = i ? 2.4 : 1.8; n.rotation.x = i ? -.28 : 0; p.add(n); const b = box(w, hh, w, red); b.position.y = hh / 2; n.add(b); p = n; });
    const pom = box(2.2, 2.2, 2.2, wht); pom.position.y = 3; p.add(pom);
  } else if (kind === 'lis') {
    [1, -1].forEach(s => { const e = new T.Group(); e.position.set(s * 2.8, 0, .2); e.rotation.z = -s * .2; const o = box(2.8, 3.6, 1, lam(0xea580c)); o.position.y = 1.8; const tip = box(2.8, 1, 1.02, lam(0x1c1917)); tip.position.y = 3.3; const i = box(1.4, 2, .2, lam(0xfef3c7)); i.position.set(0, 1.4, .55); e.add(o, tip, i); g.add(e); });
  } else if (kind === 'okulary') {
    const fr = lam(0x0a0a0a); const sheen = bas(0x7dd3fc, .0);
    [-2, 2].forEach(x => { const l = box(3.2, 1.6, .5, fr); l.position.set(x, -3.6, 4.3); g.add(l); });
    const br = box(8.6, .6, .5, fr); br.position.set(0, -3.1, 4.3); g.add(br);
    [1, -1].forEach(s => { const arm = box(.4, .5, 8.2, fr); arm.position.set(s * 4.3, -3.1, .2); g.add(arm); });
    const sh = box(1, 1.2, .1, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 })); sh.position.set(-3, -3.6, 4.6); g.add(sh);
    up = t => { const u = (t * .6) % 1; sh.position.x = -3.4 + u * 7; sh.material.opacity = Math.sin(u * PI) * .8; };
  } else if (kind === 'wianek') {
    const cols = [0xf472b6, 0xfde047, 0xffffff, 0xa78bfa, 0xfb7185];
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, r = 4.8; const f = box(1.6, 1.6, 1.6, i % 2 ? lam(0x16a34a) : bas(cols[(i / 2 | 0) % cols.length])); f.position.set(Math.sin(a) * r, .4 + (i % 2) * .3, Math.cos(a) * r); f.rotation.y = a + .4; g.add(f); }
  } else if (kind === 'wiking') {
    const met = lam(0x9ca3af, 0x111111); const helm = box(9, 3.4, 9, met); helm.position.y = .2; g.add(helm);
    const top = box(6.4, 1.6, 6.4, met); top.position.y = 2.6; g.add(top);
    const band = box(9.2, .8, 9.2, lam(0xb45309)); band.position.y = -1.2; g.add(band);
    [1, -1].forEach(s => { let p = new T.Group(); p.position.set(s * 4.6, 0, 0); p.rotation.z = -s * 1.2; g.add(p); for (let i = 0; i < 4; i++) { const b = box(1.8 - i * .3, 2, 1.8 - i * .3, lam(0xf5f5f4)); b.position.y = 1; p.add(b); const n = new T.Group(); n.position.y = 1.9; n.rotation.z = s * .45; p.add(n); p = n; } });
  } else if (kind === 'dynia') {
    const c = canvas(9, 9), x = c.getContext('2d'); x.fillStyle = '#ea580c'; x.fillRect(0, 0, 9, 9); x.fillStyle = '#c2410c'; for (let i = 1; i < 9; i += 3) x.fillRect(i, 0, 1, 9);
    const side = new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(c)) });
    const fc = canvas(9, 9), fx = fc.getContext('2d'); fx.drawImage(c, 0, 0); fx.fillStyle = '#fde047'; fx.fillRect(1, 2, 2, 2); fx.fillRect(6, 2, 2, 2); fx.fillRect(1, 6, 7, 1); fx.fillRect(2, 5, 1, 1); fx.fillRect(4, 5, 1, 1); fx.fillRect(6, 5, 1, 1);
    const face = new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(fc)), emissive: 0x3b1300 });
    const pb = box(9.2, 9.2, 9.2, [side, side, side, side, face, side]); pb.position.y = -3.6; g.add(pb);
    const stem = box(1.4, 1.6, 1.4, lam(0x3f6212)); stem.position.y = 1.6; g.add(stem);
    up = t => { face.emissive.setHSL(.08, 1, .12 + Math.max(0, Math.sin(t * 9) * Math.sin(t * 2.3)) * .2); };
  } else if (kind === 'kowboj') {
    const br = lam(0x8b5a2b), dk = lam(0x5b3a1a);
    const brim = new T.Mesh(new T.CylinderGeometry(8, 8, .5, 16), br); brim.position.y = .25; brim.scale.z = .8; g.add(brim);
    [1, -1].forEach(s2 => { const e = box(3, .5, 8, br); e.position.set(s2 * 6.6, 1, 0); e.rotation.z = s2 * .45; g.add(e); });
    const crown = box(7, 3.6, 7.4, br); crown.position.y = 2.2; g.add(crown);
    const dent = box(2, .8, 5.6, dk); dent.position.y = 4.1; g.add(dent);
    const band = box(7.2, .9, 7.6, lam(0x1c1917)); band.position.y = .9; g.add(band);
  } else if (kind === 'daszek') {
    const cap = lam(0x7c3aed), dk = lam(0x4c1d95);
    const dome = box(9, 2.6, 9, cap); dome.position.y = .3; g.add(dome);
    const top = box(7.4, 1, 7.4, cap); top.position.y = 2.1; g.add(top);
    const visor = box(8, .5, 5, dk); visor.position.set(0, -.8, 6.4); visor.rotation.x = .12; g.add(visor);
    const logo = box(2.2, 2.2, .2, new T.MeshBasicMaterial({ color: 0xf0abfc })); logo.position.set(0, .6, 4.6); g.add(logo);
    const btn = box(1.2, .6, 1.2, dk); btn.position.y = 2.8; g.add(btn);
  } else if (kind === 'zimowa') {
    const knitTex = (base, rib, pat) => { const c = canvas(16, 8), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 16, 8); x.fillStyle = rib; for (let i = 1; i < 16; i += 2) x.fillRect(i, 0, 1, 8); if (pat) { x.fillStyle = '#f8fafc'; for (let i = 0; i < 16; i += 4) { x.fillRect(i + 1, 3, 2, 1); x.fillRect(i + 2, 2, 1, 3); } x.fillRect(0, 1, 16, 1); x.fillRect(0, 6, 16, 1); } return new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(c)) }); };
    const main = knitTex('#be123c', '#9f1239', false), band = knitTex('#be123c', '#9f1239', true), cuff = knitTex('#e11d48', '#be123c', false);
    const c1 = box(9.4, 2.4, 9.4, cuff); c1.position.y = -3; g.add(c1);
    const b1 = box(9, 2.6, 9, band); b1.position.y = -.6; g.add(b1);
    const b2 = box(8.4, 1.8, 8.4, main); b2.position.y = 1.5; g.add(b2);
    const b3 = box(6.6, 1.2, 6.6, main); b3.position.y = 2.9; g.add(b3);
    const b4 = box(4.2, .9, 4.2, main); b4.position.y = 3.9; g.add(b4);
    const pom = new T.Group(); pom.position.y = 4.2; g.add(pom); const pb = box(3, 3, 3, lam(0xf8fafc)); pb.position.y = 1.4; pom.add(pb);
    up = t => { pom.rotation.z = Math.sin(t * 3) * .18; pom.rotation.x = Math.cos(t * 2.3) * .12; };
  } else if (kind === 'astronauta') {
    const glass = new T.Mesh(new T.SphereGeometry(7.2, 20, 14), new T.MeshLambertMaterial({ color: 0x93c5fd, transparent: true, opacity: .22, emissive: 0x0c4a6e, depthWrite: false }));
    glass.position.y = -4; g.add(glass);
    const shine = new T.Mesh(new T.SphereGeometry(1.2, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); shine.position.set(-3.4, -.6, 5); shine.scale.set(1, 1.6, .4); g.add(shine);
    const ring = new T.Mesh(new T.TorusGeometry(5.4, 1.2, 8, 24), lam(0xe5e7eb)); ring.rotation.x = PI / 2; ring.position.y = -9.6; g.add(ring);
    const ant = box(.5, 3, .5, lam(0x9ca3af)); ant.position.set(3, 3.4, -1); g.add(ant);
    const tip = new T.Mesh(new T.SphereGeometry(.7, 8, 6), new T.MeshBasicMaterial({ color: 0xef4444 })); tip.position.set(3, 5.2, -1); g.add(tip);
    up = t => { tip.material.color.setHSL(0, .9, .35 + (Math.sin(t * 5) > 0 ? .25 : 0)); };
  } else if (kind === 'pirat') {
    const blk = lam(0x18181b), gold = lam(0xf5c542, 0x3a2600);
    const crown = box(8, 3, 8, blk); crown.position.y = 1.4; g.add(crown);
    [[0, 4.6, 0], [4.2, -2.4, 2.1], [-4.2, -2.4, -2.1]].forEach(([x, z, a]) => { const w = box(11, 2.6, 1, blk); w.position.set(x, 2.2, z); w.rotation.y = a; w.rotation.x = z > 0 ? -.35 : .35; g.add(w); const tr = box(11.2, .4, 1.1, gold); tr.position.set(x, 3.4, z); tr.rotation.y = a; tr.rotation.x = w.rotation.x; g.add(tr); });
    const sk = box(2, 2, .3, lam(0xf5f5f4)); sk.position.set(0, 2.2, 5.2); sk.rotation.x = -.35; g.add(sk);
    const ey = box(.5, .5, .1, blk); ey.position.set(-.45, 2.4, 5.4); ey.rotation.x = -.35; g.add(ey); const ey2 = ey.clone(); ey2.position.x = .45; g.add(ey2);
  } else if (kind === 'diadem') {
    const ring = new T.Mesh(new T.TorusGeometry(4.7, .35, 6, 32), lam(0xfde68a, 0x3a2600)); ring.rotation.x = PI / 2; ring.position.y = -1; g.add(ring);
    const gems = [];
    [0xf0abfc, 0x67e8f9, 0xfde047, 0x86efac, 0xfb7185].forEach((c, i) => { const gm = new T.Mesh(new T.OctahedronGeometry(.9), new T.MeshBasicMaterial({ color: c })); g.add(gm); const gl = new T.Mesh(new T.OctahedronGeometry(1.5), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false })); g.add(gl); gems.push([gm, gl, i]); });
    up = t => gems.forEach(([gm, gl, i]) => { const a = t * .9 + i / 5 * PI * 2; gm.position.set(Math.cos(a) * 6, 1.2 + Math.sin(t * 2 + i) * .8, Math.sin(a) * 6); gl.position.copy(gm.position); gm.rotation.y = t * 2; gl.rotation.y = t * 2; });
  }
  return { obj: g, update: up };
}

/* ---------------- zwierzaki ---------------- */
function faceTex(bg, eye, extra) { const c = canvas(8, 8), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 8, 8); x.fillStyle = eye; x.fillRect(1, 3, 2, 2); x.fillRect(5, 3, 2, 2); if (extra) extra(x); return nearest(new T.CanvasTexture(c)); }
function TEXF() { const c = canvas(32, 32), x = c.getContext('2d'); const gr = x.createRadialGradient(16, 10, 1, 16, 14, 16); gr.addColorStop(0, 'rgba(255,255,220,1)'); gr.addColorStop(.35, 'rgba(255,170,40,1)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); }
function makePet(kind) {
  const g = new T.Group(), body = new T.Group(); g.add(body); let up = () => {};
  if (kind === 'duch') {
    const m = new T.MeshLambertMaterial({ color: 0xf1f5f9, transparent: true, opacity: .82, emissive: 0x334155 });
    const fm = m.clone(); fm.map = faceTex('#f1f5f9', '#111', x => { x.fillRect(3, 6, 2, 1); });
    const b = box(5, 5, 5, [m, m, m, m, fm, m]); body.add(b);
    const tails = []; for (let i = 0; i < 4; i++) { const t = box(1.2, 1.6, 4, m); t.position.set(-1.9 + i * 1.25, -3, 0); body.add(t); tails.push(t); }
    up = t => tails.forEach((s, i) => s.position.y = -3 - Math.sin(t * 6 + i) * .4);
  } else if (kind === 'smok') {
    const pm = lam(0x6d28d9, 0x1e0a3c), dm = lam(0x2e1065);
    const b = box(3.4, 3, 6, pm); body.add(b);
    const h = box(3, 3, 3, [pm, pm, pm, pm, new T.MeshLambertMaterial({ map: faceTex('#6d28d9', '#fde047') }), pm]); h.position.set(0, 1.6, 4); body.add(h);
    const tl = box(1.6, 1.6, 4, dm); tl.position.set(0, -.4, -4.6); body.add(tl);
    const wm = new T.MeshBasicMaterial({ color: 0xc4b5fd, side: T.DoubleSide, transparent: true, opacity: .9 });
    const wings = [1, -1].map(s => { const p = new T.Group(); p.position.set(s * 1.7, 1.4, 0); const w = new T.Mesh(new T.PlaneGeometry(6, 4), wm); w.position.x = s * 3; w.rotation.x = -PI / 2; p.add(w); body.add(p); return p; });
    up = t => wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 7) * .7);
  } else if (kind === 'slime') {
    const outer = box(5.5, 5.5, 5.5, new T.MeshLambertMaterial({ color: 0x4ade80, transparent: true, opacity: .55 }));
    const core = box(2.6, 2.6, 2.6, new T.MeshLambertMaterial({ map: faceTex('#16a34a', '#052e16') })); core.position.z = .6;
    body.add(outer, core);
    up = t => { const b = Math.abs(Math.sin(t * 3)); body.position.y = b * 3; body.scale.set(1 + (1 - b) * .15, 1 - (1 - b) * .2, 1 + (1 - b) * .15); };
  } else if (kind === 'pszczola') {
    const c = canvas(8, 8), x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 3 === 2 ? '#1c1917' : '#facc15'; x.fillRect(0, i, 8, 1); }
    const sm = new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(c)) }); sm.map.rotation = PI / 2; sm.map.center.set(.5, .5);
    const b = box(4, 4, 5, [sm, sm, sm, sm, new T.MeshLambertMaterial({ map: faceTex('#facc15', '#1c1917') }), sm]); body.add(b);
    const stinger = box(.6, .6, 1.2, lam(0x1c1917)); stinger.position.z = -3; body.add(stinger);
    const wm = new T.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: .6, side: T.DoubleSide });
    const ws = [1, -1].map(s => { const w = new T.Mesh(new T.PlaneGeometry(3, 4), wm); w.position.set(s * 1.6, 2.2, -.5); w.rotation.x = -PI / 2; body.add(w); return w; });
    up = t => ws.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * Math.sin(t * 40) * .5);
  } else if (kind === 'aksolotl') {
    const pk = lam(0xf9a8d4, 0x3b0a24);
    const b = box(3, 2.4, 6, pk); body.add(b);
    const h = box(4, 3, 3, [pk, pk, pk, pk, new T.MeshLambertMaterial({ map: faceTex('#f9a8d4', '#1e1b4b', x => { x.fillStyle = '#be185d'; x.fillRect(3, 6, 2, 1); }) }), pk]); h.position.set(0, .4, 4.2); body.add(h);
    [-1, 1].forEach(s => [0, 1, 2].forEach(i => { const gl = box(.6, .6, 1.8, lam(0xdb2777)); gl.position.set(s * (2.3), 1.6 - i * 1, 3.6); gl.rotation.y = s * .6; body.add(gl); }));
    const tail = box(.6, 2.2, 4, lam(0xf472b6)); tail.position.set(0, 0, -4.8); body.add(tail);
    up = t => { tail.rotation.y = Math.sin(t * 4) * .5; };
  }
  else if (kind === 'kot' || kind === 'lisek') {
    const fox = kind === 'lisek', c1 = lam(fox ? 0xea580c : 0x9ca3af), c2 = lam(fox ? 0xfef3c7 : 0x6b7280);
    const b = box(3, 3, 6, c1); body.add(b);
    const h = box(3.6, 3, 3, [c1, c1, c1, c1, new T.MeshLambertMaterial({ map: faceTex(fox ? '#ea580c' : '#9ca3af', fox ? '#1c1917' : '#22c55e', x => { x.fillStyle = fox ? '#fef3c7' : '#f9a8d4'; x.fillRect(3, 6, 2, 2); }) }), c1]); h.position.set(0, 1.2, 4.2); body.add(h);
    [1, -1].forEach(s => { const e = box(1, 1.4, .6, c1); e.position.set(s * 1.2, 3.3, 4.2); body.add(e); });
    const tail = new T.Group(); tail.position.set(0, .8, -3); const tb = box(fox ? 2 : 1, fox ? 2 : 1, 4.4, c1); tb.position.z = -2.2; const tt = box(fox ? 2.05 : 1.05, fox ? 2.05 : 1.05, 1.2, c2); tt.position.z = -4; tail.add(tb, tt); body.add(tail);
    up = t => { tail.rotation.y = Math.sin(t * 3) * .5; tail.rotation.x = .3 + Math.sin(t * 1.5) * .15; h.rotation.y = Math.sin(t * .8) * .25; };
  } else if (kind === 'pingwin') {
    const bk = lam(0x1f2937), wt = lam(0xf8fafc);
    const c = canvas(6, 8), x = c.getContext('2d'); x.fillStyle = '#1f2937'; x.fillRect(0, 0, 6, 8); x.fillStyle = '#f8fafc'; x.fillRect(1, 2, 4, 6); x.fillStyle = '#111'; x.fillRect(1, 1, 1, 1); x.fillRect(4, 1, 1, 1);
    const front = new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(c)) });
    const b = box(4, 6, 3.4, [bk, bk, bk, wt, front, bk]); body.add(b);
    const beak = box(1.4, .8, 1.4, lam(0xf59e0b)); beak.position.set(0, 1.6, 2.2); body.add(beak);
    const fl = [1, -1].map(s => { const f = new T.Group(); f.position.set(s * 2.1, 1.6, 0); const m = box(.5, 3.4, 1.6, bk); m.position.y = -1.7; f.add(m); body.add(f); return f; });
    up = t => { fl.forEach((f, i) => f.rotation.z = (i ? -1 : 1) * (.2 + Math.max(0, Math.sin(t * 8)) * .6)); body.rotation.z = Math.sin(t * 4) * .12; };
  } else if (kind === 'sowa') {
    const br = lam(0x92400e), lt = lam(0xd6a76c);
    const c = canvas(8, 8), x = c.getContext('2d'); x.fillStyle = '#b45309'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#fde68a'; x.fillRect(0, 2, 4, 3); x.fillRect(4, 2, 4, 3); x.fillStyle = '#111'; x.fillRect(1, 3, 2, 1); x.fillRect(5, 3, 2, 1); x.fillStyle = '#f59e0b'; x.fillRect(3, 5, 2, 2);
    const head = box(4.4, 4, 4, [br, br, br, br, new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(c)) }), br]); head.position.y = 3.6; body.add(head);
    [1, -1].forEach(s => { const t_ = box(1, 1.2, 1, br); t_.position.set(s * 1.6, 2.4, 0); head.add(t_); });
    const b = box(4, 4.4, 3.4, [br, br, br, br, lt, br]); body.add(b);
    const ws = [1, -1].map(s => { const w = new T.Group(); w.position.set(s * 2.1, 1.6, 0); const m = box(.6, 4, 3, lam(0x78350f)); m.position.y = -2; w.add(m); body.add(w); return w; });
    up = t => { head.rotation.y = Math.sin(t * .9) * .9; ws.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.max(0, Math.sin(t * 5)) * .8); };
  } else if (kind === 'dron') {
    const gr = lam(0x374151), lt = bas(0x38bdf8);
    const b = box(4, 1.6, 4, gr); body.add(b); const eye = box(1.6, .8, .2, lt); eye.position.set(0, 0, 2.05); body.add(eye);
    const rot = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const arm = box(.5, .4, 3, gr); arm.position.set(sx * 2.3, .4, sz * 2.3); arm.rotation.y = sx * sz * PI / 4; body.add(arm); const r = new T.Group(); r.position.set(sx * 3.4, 1, sz * 3.4); const bl = box(4, .1, .6, new T.MeshBasicMaterial({ color: 0xe5e7eb, transparent: true, opacity: .7 })); r.add(bl); body.add(r); return r; });
    up = t => { rot.forEach((r, i) => r.rotation.y = t * 30 + i); eye.material.color.setHSL(.55 + Math.sin(t * 2) * .05, 1, .55 + Math.sin(t * 6) * .1); body.rotation.z = Math.sin(t * 1.4) * .08; };
  }
  else if (kind === 'krolik') {
    const w = lam(0xf5f5f4), pk = lam(0xf9a8d4);
    const b = box(3.4, 3.2, 4.4, w); body.add(b);
    const h = box(3, 3, 3, [w, w, w, w, new T.MeshLambertMaterial({ map: faceTex('#f5f5f4', '#1c1917', x => { x.fillStyle = '#f9a8d4'; x.fillRect(3, 5, 2, 1); }) }), w]); h.position.set(0, 1.8, 2.6); body.add(h);
    const ears = [1, -1].map(s => { const e = new T.Group(); e.position.set(s * .8, 3.2, 2.4); const o = box(.9, 3.4, .6, w); o.position.y = 1.7; const i = box(.5, 2.6, .1, pk); i.position.set(0, 1.7, .32); e.add(o, i); body.add(e); return e; });
    const tail = box(1.2, 1.2, 1.2, w); tail.position.set(0, .6, -2.6); body.add(tail);
    up = t => { const hop = Math.max(0, Math.sin(t * 5)); body.position.y = hop * 2.4; ears.forEach((e, i) => e.rotation.x = -.2 - hop * .5 + i * .1); };
  } else if (kind === 'nietoperz') {
    const dk = lam(0x292524);
    const b = box(2.6, 3, 2.4, [dk, dk, dk, dk, new T.MeshLambertMaterial({ map: faceTex('#292524', '#ef4444') }), dk]); body.add(b);
    [1, -1].forEach(s => { const e = box(.7, 1.2, .5, dk); e.position.set(s * .9, 2, 0); body.add(e); });
    const wm = new T.MeshLambertMaterial({ color: 0x1c1917, side: T.DoubleSide });
    const ws = [1, -1].map(s => { const p = new T.Group(); p.position.set(s * 1.3, .6, 0); const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(5, 1.5); sh.lineTo(4, -.5); sh.lineTo(3, .2); sh.lineTo(2, -1); sh.lineTo(1, -.2); sh.lineTo(0, -1.2); const m = new T.Mesh(new T.ShapeGeometry(sh), wm); m.scale.x = s; p.add(m); body.add(p); return p; });
    up = t => { ws.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * Math.sin(t * 14) * .8); body.position.y = Math.sin(t * 3) * 1.4; };
  } else if (kind === 'meduza') {
    const bell = new T.Mesh(new T.SphereGeometry(3, 16, 12, 0, PI * 2, 0, PI / 2), new T.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: .75 })); body.add(bell);
    const core = new T.Mesh(new T.SphereGeometry(1.4, 12, 10), new T.MeshBasicMaterial({ color: 0xf0abfc })); core.position.y = .6; body.add(core);
    const tm = new T.MeshBasicMaterial({ color: 0xe9d5ff, transparent: true, opacity: .7 });
    const ts = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const p = new T.Group(); p.position.set(Math.cos(a) * 2, 0, Math.sin(a) * 2); for (let k = 0; k < 4; k++) { const seg = box(.35, 1.4, .35, tm); seg.position.y = -.8 - k * 1.3; p.add(seg); } body.add(p); ts.push(p); }
    up = t => { const pulse = Math.sin(t * 3); bell.scale.set(1 + pulse * .08, 1 - pulse * .12, 1 + pulse * .08); body.position.y = Math.sin(t * 1.5) * 1.6; ts.forEach((p, i) => { p.rotation.x = Math.sin(t * 3 + i) * .25; p.rotation.z = Math.cos(t * 2.4 + i) * .25; }); };
  } else if (kind === 'kurczak') {
    const yl = lam(0xfde047);
    const b = box(3, 3, 3, [yl, yl, yl, yl, new T.MeshLambertMaterial({ map: faceTex('#fde047', '#1c1917') }), yl]); body.add(b);
    const bk = box(1, .7, .9, lam(0xf97316)); bk.position.set(0, -.2, 1.9); body.add(bk);
    const ws = [1, -1].map(s => { const w = box(.5, 1.6, 2, yl); w.position.set(s * 1.7, 0, 0); body.add(w); return w; });
    const legs = [1, -1].map(s => { const l = box(.4, 1.2, .4, lam(0xf97316)); l.position.set(s * .7, -2, 0); body.add(l); return l; });
    up = t => { ws.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.max(0, Math.sin(t * 10)) * .6); legs.forEach((l, i) => l.rotation.x = Math.sin(t * 8 + i * PI) * .4); body.position.y = Math.abs(Math.sin(t * 8)) * .4; };
  } else if (kind === 'zolw') {
    const sh = new T.Mesh(new T.SphereGeometry(3, 10, 6, 0, PI * 2, 0, PI / 2), lam(0x15803d)); sh.scale.y = .7; body.add(sh);
    const sk = lam(0x84cc16);
    const h = box(1.8, 1.6, 2, [sk, sk, sk, sk, new T.MeshLambertMaterial({ map: faceTex('#84cc16', '#14532d') }), sk]); h.position.set(0, .4, 3.4); body.add(h);
    const ls = [[1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]].map(([x, z]) => { const l = box(1.2, .8, 1.4, sk); l.position.set(x, -.3, z); body.add(l); return l; });
    up = t => { ls.forEach((l, i) => l.rotation.y = Math.sin(t * 3 + i * 1.6) * .5); h.rotation.y = Math.sin(t * .7) * .4; };
  } else if (kind === 'feniks') {
    const fm = new T.MeshBasicMaterial({ color: 0xf97316 });
    const b = box(2.2, 2.2, 4, fm); body.add(b);
    const h = box(2, 2, 2, [fm, fm, fm, fm, new T.MeshBasicMaterial({ map: faceTex('#f97316', '#fef08a') }), fm]); h.position.set(0, 1.2, 2.6); body.add(h);
    const crest = box(.5, 1.6, 1.6, new T.MeshBasicMaterial({ color: 0xfde047 })); crest.position.set(0, 2.6, 2.4); body.add(crest);
    const wm = new T.MeshBasicMaterial({ color: 0xfbbf24, side: T.DoubleSide, transparent: true, opacity: .9 });
    const ws = [1, -1].map(s => { const p = new T.Group(); p.position.set(s * 1.1, .8, 0); const w = new T.Mesh(new T.PlaneGeometry(6, 3), wm); w.position.x = s * 3; w.rotation.x = -PI / 2; p.add(w); body.add(p); return p; });
    const tx = TEX.glow('rgba(251,146,60,1)'); const em = []; for (let i = 0; i < 10; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(1.2); body.add(sp); em.push({ sp, ph: rnd() }); }
    up = t => { ws.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * 6) * .7); em.forEach(e => { const u = (t * .9 + e.ph) % 1; e.sp.position.set(Math.sin(e.ph * 20) * .8, -u * 3, -2 - u * 5); e.sp.material.opacity = 1 - u; }); };
  } else if (kind === 'ufo') {
    const disc = new T.Mesh(new T.CylinderGeometry(4, 4.6, 1, 20), lam(0x9ca3af, 0x111111)); body.add(disc);
    const dome = new T.Mesh(new T.SphereGeometry(2, 14, 10, 0, PI * 2, 0, PI / 2), new T.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: .6 })); dome.position.y = .5; body.add(dome);
    const lights = []; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const l = box(.6, .4, .6, new T.MeshBasicMaterial({ color: 0xfacc15 })); l.position.set(Math.cos(a) * 4.2, -.1, Math.sin(a) * 4.2); body.add(l); lights.push(l); }
    const beam = new T.Mesh(new T.ConeGeometry(3, 9, 16, 1, true), new T.MeshBasicMaterial({ color: 0x86efac, transparent: true, opacity: .18, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.y = -5; body.add(beam);
    up = t => { body.rotation.y = t * 1.5; lights.forEach((l, i) => l.material.color.setHSL(((t * .5 + i / 8) % 1), .9, .6)); beam.material.opacity = .12 + Math.sin(t * 4) * .06; };
  } else if (kind === 'voidbot') {
    const sh = lam(0x1e1b4b, 0x0b0820);
    const scr = canvas(8, 8), sx = scr.getContext('2d'); const st = nearest(new T.CanvasTexture(scr));
    const face = new T.MeshBasicMaterial({ map: st });
    const b = box(4, 3.4, 3.4, [sh, sh, sh, sh, face, sh]); body.add(b);
    const ant = box(.3, 1.6, .3, sh); ant.position.y = 2.4; body.add(ant); const tip = box(.7, .7, .7, new T.MeshBasicMaterial({ color: 0xa78bfa })); tip.position.y = 3.4; body.add(tip);
    up = t => { sx.fillStyle = '#0c0a1d'; sx.fillRect(0, 0, 8, 8); sx.fillStyle = '#a78bfa'; const bl = (t % 3) < .12; if (bl) { sx.fillRect(1, 4, 2, 1); sx.fillRect(5, 4, 2, 1); } else { sx.fillRect(1, 3, 2, 2); sx.fillRect(5, 3, 2, 2); } sx.fillRect(3, 6, 2, 1); st.needsUpdate = true; tip.material.color.setHSL(.72, .9, .5 + Math.sin(t * 5) * .2); body.rotation.z = Math.sin(t * 1.2) * .1; };
  } else if (kind === 'piesek') {
    const fur = lam(0xd6a25a), dk = lam(0x7c4a1e);
    const b = box(3, 3, 5, fur); body.add(b);
    const h = box(3.2, 3, 3, [fur, fur, fur, fur, new T.MeshLambertMaterial({ map: faceTex('#d6a25a', '#1c1917', x => { x.fillStyle = '#1c1917'; x.fillRect(3, 5, 2, 1); x.fillStyle = '#f9a8d4'; x.fillRect(3, 6, 2, 2); }) }), fur]); h.position.set(0, 1.8, 3.4); body.add(h);
    const ears = [1, -1].map(s2 => { const e = box(1, 2, 1.4, dk); e.position.set(s2 * 1.9, 1.6, 3.2); body.add(e); return e; });
    const legs = [[1, 1.6], [-1, 1.6], [1, -1.6], [-1, -1.6]].map(([x, z]) => { const l = box(1, 2, 1, fur); l.position.set(x, -2.2, z); body.add(l); return l; });
    const tail = new T.Group(); tail.position.set(0, 1, -2.6); body.add(tail); const tb = box(.8, .8, 2.4, dk); tb.position.z = -1.1; tb.rotation.x = .5; tail.add(tb);
    up = t => { tail.rotation.y = Math.sin(t * 14) * .7; ears.forEach((e, i) => e.rotation.z = (i ? -1 : 1) * Math.sin(t * 3) * .2); legs.forEach((l, i) => l.rotation.x = Math.sin(t * 8 + i * PI) * .3); };
  } else if (kind === 'rybka') {
    const bowl = new T.Mesh(new T.SphereGeometry(3.8, 18, 14), new T.MeshLambertMaterial({ color: 0xbae6fd, transparent: true, opacity: .28, depthWrite: false })); body.add(bowl);
    const water = new T.Mesh(new T.SphereGeometry(3.5, 18, 14, 0, PI * 2, PI * .35, PI * .65), new T.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: .35, depthWrite: false })); body.add(water);
    const fish = new T.Group(); body.add(fish);
    const fb = box(1.6, 1.2, 2.2, [lam(0xfb923c), lam(0xfb923c), lam(0xfdba74), lam(0xea580c), new T.MeshLambertMaterial({ map: faceTex('#fb923c', '#111') }), lam(0xfb923c)]); fish.add(fb);
    const fin = box(.2, 1.4, 1.2, lam(0xfde68a)); fin.position.z = -1.6; fish.add(fin);
    up = t => { const a = t * 1.6; fish.position.set(Math.cos(a) * 1.6, -.6 + Math.sin(t * 2.4) * .4, Math.sin(a) * 1.6); fish.rotation.y = -a; fin.rotation.y = Math.sin(t * 14) * .5; };
  } else if (kind === 'dino') {
    const gr = lam(0x22c55e), dk = lam(0x15803d);
    const b = box(3.4, 3.6, 4.4, gr); body.add(b);
    const h = box(3, 2.8, 3.6, [gr, gr, gr, gr, new T.MeshLambertMaterial({ map: faceTex('#22c55e', '#111', x => { x.fillStyle = '#fff'; x.fillRect(1, 6, 6, 1); }) }), gr]); h.position.set(0, 3, 2.4); body.add(h);
    const spikes = []; for (let i = 0; i < 4; i++) { const sp = box(.6, 1.2, .9, lam(0xfacc15)); sp.position.set(0, 2.2 - i * .3, 1 - i * 1.4); body.add(sp); spikes.push(sp); }
    const tail = new T.Group(); tail.position.set(0, -.4, -2.2); body.add(tail); const tb = box(1.8, 1.6, 3.6, dk); tb.position.z = -1.6; tail.add(tb);
    const arms = [1, -1].map(s2 => { const a = box(.7, 1.4, .7, dk); a.position.set(s2 * 1.6, .3, 2.2); body.add(a); return a; });
    up = t => { tail.rotation.y = Math.sin(t * 4) * .35; arms.forEach((a, i) => a.rotation.x = Math.sin(t * 6 + i) * .5); body.position.y = Math.abs(Math.sin(t * 4)) * .5; };
  } else if (kind === 'panda') {
    const w = lam(0xf8fafc), k = lam(0x111111);
    const fm = lam(0xf8fafc); fm.map = faceTex('#f8fafc', '#111', x => { x.fillStyle = '#111'; x.fillRect(0, 2, 3, 3); x.fillRect(5, 2, 3, 3); x.fillStyle = '#fff'; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = '#111'; x.fillRect(3, 5, 2, 1); });
    const head = box(5, 4.4, 4.4, [w, w, w, w, fm, w]); head.position.y = 1.6; body.add(head);
    [1, -1].forEach(s2 => { const e = box(1.4, 1.4, .8, k); e.position.set(s2 * 2, 4.2, 0); body.add(e); });
    const bd = box(4.4, 3.6, 3.6, w); bd.position.y = -2; body.add(bd);
    const arms = [1, -1].map(s2 => { const a = box(1.2, 2.6, 1.2, k); a.position.set(s2 * 2.7, -1.6, .6); body.add(a); return a; });
    up = t => arms.forEach((a, i) => a.rotation.x = Math.sin(t * Q4 * 2 + i * PI) * .5);
  } else if (kind === 'zabka') {
    const gr = lam(0x4ade80, 0x052e16), wht = lam(0xffffff), blk = bas(0x111111);
    const b = box(5, 3, 5, gr); body.add(b);
    [1, -1].forEach(s2 => { const e = box(1.6, 1.6, 1.6, wht); e.position.set(s2 * 1.5, 2, 1.4); body.add(e); const p2 = box(.8, .8, .2, blk); p2.position.set(s2 * 1.5, 2, 2.3); body.add(p2); });
    const mouth = box(3, .3, .2, lam(0x14532d)); mouth.position.set(0, -.4, 2.55); body.add(mouth);
    const legs = [1, -1].map(s2 => { const l = box(1.4, 1, 2.6, gr); l.position.set(s2 * 2.6, -1.4, -.6); body.add(l); return l; });
    up = t => { const j = Math.max(0, Math.sin(t * Q4 * 2)); body.position.y = j * 2; legs.forEach(l => l.rotation.x = -j * .6); };
  } else if (kind === 'grzybek') {
    const cap = lam(0xdc2626, 0x450a0a), dot = bas(0xffffff), stem = lam(0xfef3c7);
    const c = new T.Mesh(new T.SphereGeometry(3.4, 16, 10, 0, PI * 2, 0, PI / 2), cap); c.position.y = .8; body.add(c);
    for (let i = 0; i < 7; i++) { const d = new T.Mesh(new T.SphereGeometry(.55, 8, 6), dot); const a = i / 7 * PI * 2, r = i ? 2.4 : 0; d.position.set(Math.cos(a) * r, i ? 2.6 : 4.1, Math.sin(a) * r); body.add(d); }
    const fm = stem.clone(); fm.map = faceTex('#fef3c7', '#1c1917', x => { x.fillStyle = '#f472b6'; x.fillRect(0, 5, 2, 1); x.fillRect(6, 5, 2, 1); });
    const st = box(3, 3.4, 3, [stem, stem, stem, stem, fm, stem]); st.position.y = -1; body.add(st);
    up = t => { body.rotation.z = Math.sin(t * Q4 * 2) * .12; body.scale.y = 1 + Math.sin(t * Q4 * 4) * .04; };
  } else if (kind === 'kruk') {
    const blk = lam(0x1f1b2e, 0x0b0814), bk = lam(0x52525b);
    const fm = blk.clone(); fm.map = faceTex('#1f1b2e', '#a855f7');
    const b = box(3.6, 3.6, 4.4, [blk, blk, blk, blk, fm, blk]); body.add(b);
    const beak = new T.Mesh(new T.ConeGeometry(.7, 2, 6), bk); beak.rotation.x = PI / 2; beak.position.set(0, -.2, 3.1); body.add(beak);
    const wings = [1, -1].map(s2 => { const w = new T.Group(); w.position.set(s2 * 1.8, .8, 0); const f = box(4, .4, 3, blk); f.position.x = s2 * 2; w.add(f); body.add(w); w.userData.s = s2; return w; });
    const tail = box(2, .4, 2.4, blk); tail.position.set(0, -.6, -3); body.add(tail);
    up = t => wings.forEach(w => w.rotation.z = w.userData.s * Math.sin(t * Q4 * 6) * .6);
  } else if (kind === 'kometa') {
    const core = new T.Mesh(new T.IcosahedronGeometry(1.6, 0), lam(0xa5f3fc, 0x0e7490)); body.add(core);
    const tx = TEX.glow('rgba(103,232,249,1)'), tx2 = TEX.glow('rgba(232,121,249,1)');
    const halo = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.setScalar(6); body.add(halo);
    const tail = Array.from({ length: 14 }, (_, i) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: i % 3 ? tx : tx2, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); body.add(sp); return sp; });
    up = t => { core.rotation.set(t * Q4 * 2, t * Q4 * 3, 0); tail.forEach((sp, i) => { const u = ((t + i / 14 * 2) % 2) / 2; sp.position.set(-u * 9, Math.sin(u * 6 + t * Q4 * 2) * .6, -u * 3); sp.material.opacity = 1 - u; sp.scale.setScalar(3 * (1 - u) + .5); }); };
  } else if (kind === 'wieloryb') {
    const bl = lam(0x3b82f6, 0x0b1f4a), wh = lam(0xe0f2fe);
    const fm = bl.clone(); fm.map = faceTex('#3b82f6', '#0b1f4a', x => { x.fillStyle = '#e0f2fe'; x.fillRect(0, 6, 8, 2); });
    const b = box(4.4, 3.6, 6, [bl, bl, bl, wh, fm, bl]); body.add(b);
    const tail = new T.Group(); tail.position.z = -3.4; body.add(tail);
    const tf = box(4.6, .5, 2, bl); tf.position.z = -1; tail.add(tf);
    const spout = Array.from({ length: 6 }, (_, i) => { const d = new T.Mesh(new T.SphereGeometry(.35, 6, 5), new T.MeshLambertMaterial({ color: 0xbae6fd, transparent: true, opacity: .85 })); body.add(d); return d; });
    up = t => { tail.rotation.x = Math.sin(t * Q4 * 2) * .35; spout.forEach((d, i) => { const u = ((t * .5 + i / 6) % 1); d.position.set(Math.sin(i * 2.3) * u * 1.4, 2 + u * 4, Math.cos(i * 2.3) * u * 1.4); d.material.opacity = (1 - u) * .85; }); };
  } else if (kind === 'rakieta') {
    const wht = lam(0xf1f5f9), red = lam(0xdc2626);
    const tube = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 5, 12), wht); body.add(tube);
    const nose = new T.Mesh(new T.ConeGeometry(1.6, 2.6, 12), red); nose.position.y = 3.8; body.add(nose);
    const win = new T.Mesh(new T.CylinderGeometry(.7, .7, .3, 12), new T.MeshBasicMaterial({ color: 0x67e8f9 })); win.rotation.x = PI / 2; win.position.set(0, 1, 1.55); body.add(win);
    for (let i = 0; i < 3; i++) { const f = box(.3, 2, 1.6, red); const a = i / 3 * PI * 2; f.position.set(Math.cos(a) * 1.7, -2.2, Math.sin(a) * 1.7); f.rotation.y = -a; body.add(f); }
    const flame = sp => { const s2 = new T.Sprite(new T.SpriteMaterial({ map: TEXF(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s2.position.y = -3.6; body.add(s2); return s2; };
    const fl = flame(); const fl2 = flame();
    up = t => { body.rotation.z = Math.sin(t * 1.3) * .25; const k = .8 + HSH(Math.floor(t * 12), 1, 2) * .5; fl.scale.set(2.2 * k, 3.4 * k, 1); fl2.scale.set(1.2 * k, 2 * k, 1); fl2.position.y = -3.2; };
  }
  g.scale.setScalar(1.25);
  return { obj: g, update(t) { g.position.set(11 + Math.sin(t * .7) * 1.5, 26 + Math.sin(t * 2) * 1.2, -3 + Math.cos(t * .7) * 2); g.rotation.y = Math.sin(t * .5) * .4; up(t); } };
}

/* ---------------- efekty wokół gracza ---------------- */
const spriteTex = draw => { const c = canvas(32, 32), x = c.getContext('2d'); draw(x); return new T.CanvasTexture(c); };
const TEX = {
  heart: () => spriteTex(x => { x.fillStyle = '#fb7185'; x.beginPath(); x.moveTo(16, 28); x.bezierCurveTo(-6, 12, 6, -2, 16, 9); x.bezierCurveTo(26, -2, 38, 12, 16, 28); x.fill(); }),
  glow: c => spriteTex(x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, c); g.addColorStop(.35, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }),
  flake: () => spriteTex(x => { x.strokeStyle = '#e0f2fe'; x.lineWidth = 2.5; for (let i = 0; i < 3; i++) { x.save(); x.translate(16, 16); x.rotate(i * PI / 3); x.beginPath(); x.moveTo(0, -13); x.lineTo(0, 13); x.stroke(); x.restore(); } }),
  rune: () => spriteTex(x => { x.strokeStyle = '#c4b5fd'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 4; i++) { const a = rnd() * 28 + 2, b = rnd() * 28 + 2; i ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); }),
};
/* nowe efekty: każdy buduje swoje cząstki i sam się animuje */
const FX2 = {
  fajerwerki(g, sprite) {
    const cols = ['rgba(244,114,182,1)', 'rgba(250,204,21,1)', 'rgba(56,189,248,1)', 'rgba(167,139,250,1)', 'rgba(74,222,128,1)'].map(c => TEX.glow(c));
    const bursts = [0, 1, 2].map(k => ({ k, parts: Array.from({ length: 16 }, (_, i) => ({ s: sprite(cols[(k * 2 + i) % cols.length], true, 1.4), a: i / 16 * PI * 2, b: (i % 4) / 4 * PI - PI / 2 })), cx: 0, cy: 0, cz: 0 }));
    return { obj: g, update(t) { bursts.forEach(B => { const per = 2, u = ((t + B.k * per / 3) % per) / per, n = Math.floor((t + B.k * per / 3) / per);
      B.cx = (HSH(n, B.k, 1) - .5) * 18; B.cy = 40 + HSH(n, B.k, 2) * 8; B.cz = (HSH(n, B.k, 3) - .5) * 14;
      B.parts.forEach(p => { const r = u * 9, y = B.cy + Math.sin(p.b) * r - u * u * 6; p.s.position.set(B.cx + Math.cos(p.a) * Math.cos(p.b) * r, y, B.cz + Math.sin(p.a) * Math.cos(p.b) * r); p.s.material.opacity = u < .08 ? 0 : 1 - u; p.s.scale.setScalar(1.6 - u); }); }); } };
  },
  dna(g, sprite) {
    const a = TEX.glow('rgba(56,189,248,1)'), b = TEX.glow('rgba(244,114,182,1)'), w = TEX.glow('rgba(226,232,240,1)');
    const parts = []; for (let i = 0; i < 18; i++) parts.push({ s1: sprite(a, true, 1.8), s2: sprite(b, true, 1.8), m: i % 3 === 0 ? sprite(w, true, .8) : null, i });
    return { obj: g, update(t) { parts.forEach(p => { const y = 2 + p.i * 2, ang = t * 1.8 + p.i * .45; const x1 = Math.cos(ang) * 10, z1 = Math.sin(ang) * 10; p.s1.position.set(x1, y, z1); p.s2.position.set(-x1, y, -z1); if (p.m) { p.m.position.set(0, y, 0); p.m.material.opacity = .6; } }); } };
  },
  gwiazdki(g, sprite) {
    const tx = spriteTex(x => { x.fillStyle = '#fde047'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = i / 10 * PI * 2 - PI / 2; x.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); } x.closePath(); x.fill(); });
    const parts = Array.from({ length: 5 }, (_, i) => ({ s: sprite(tx, false, 2.4), i }));
    return { obj: g, update(t) { parts.forEach(p => { const a = t * 3 + p.i / 5 * PI * 2; p.s.position.set(Math.cos(a) * 5.5, 36.5 + Math.sin(a * 2) * .5, Math.sin(a) * 5.5); p.s.material.rotation = t * 4 + p.i; }); } };
  },
  iskry(g, sprite) {
    const tx = TEX.glow('rgba(253,224,71,1)'), tx2 = TEX.glow('rgba(251,146,60,1)');
    const parts = Array.from({ length: 36 }, (_, i) => ({ s: sprite(i % 3 ? tx : tx2, true, 1), a: HSH(i, 1, 5) * PI * 2, ph: HSH(i, 2, 5), v: 6 + HSH(i, 3, 5) * 8 }));
    return { obj: g, update(t) { parts.forEach(p => { const u = (t * .9 + p.ph) % 1; const r = 3 + u * p.v; p.s.position.set(Math.cos(p.a) * r, u * 10 - u * u * 8 + .5, Math.sin(p.a) * r); p.s.material.opacity = 1 - u; p.s.scale.setScalar(1.3 - u); }); } };
  },
  kostki(g) {
    const cubes = Array.from({ length: 8 }, (_, i) => { const m = box(2, 2, 2, new T.MeshLambertMaterial({ color: new T.Color().setHSL(i / 8, .75, .6), emissive: new T.Color().setHSL(i / 8, .8, .15) })); g.add(m); return m; });
    return { obj: g, update(t) { cubes.forEach((m, i) => { const a = t * .8 + i / 8 * PI * 2; m.position.set(Math.cos(a) * 12, 14 + Math.sin(t * 1.6 + i) * 4 + (i % 2) * 6, Math.sin(a) * 12); m.rotation.set(t * 1.3 + i, t * 1.7 + i, 0); }); } };
  }
};
function makeFx(kind) {
  const g = new T.Group(); const parts = [];
  const sprite = (tex, add, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.scale.set(size, size, 1); g.add(s); return s; };
  if (kind === 'serca') { const tx = TEX.heart(); for (let i = 0; i < 14; i++) parts.push({ s: sprite(tx, false, 2.4), ph: rnd() * 4, a: rnd() * PI * 2, r: 7 + rnd() * 5 }); }
  if (kind === 'ogien') { const tx = TEX.glow('rgba(255,140,40,1)'), tx2 = TEX.glow('rgba(255,60,20,1)'); for (let i = 0; i < 46; i++) parts.push({ s: sprite(i % 2 ? tx : tx2, true, 3 + rnd() * 2), ph: rnd() * 2, a: i / 46 * PI * 2, r: 8 }); }
  if (kind === 'orbity') { const cols = ['rgba(167,139,250,1)', 'rgba(56,189,248,1)', 'rgba(244,114,182,1)']; cols.forEach((c, k) => { const tx = TEX.glow(c); for (let j = 0; j < 9; j++) parts.push({ s: sprite(tx, true, j ? 2.6 - j * .22 : 3.6), k, j }); }); }
  if (kind === 'snieg') { const tx = TEX.flake(); for (let i = 0; i < 40; i++) parts.push({ s: sprite(tx, false, 1.4 + rnd()), ph: rnd() * 6, a: rnd() * PI * 2, r: 5 + rnd() * 10 }); }
  if (kind === 'runy') { for (let i = 0; i < 18; i++) parts.push({ s: sprite(TEX.rune(), true, 2.6), ph: rnd() * 5, a: rnd() * PI * 2 }); }
  if (kind === 'pyl') { const tx = TEX.glow('rgba(253,230,138,1)'), tx2 = TEX.glow('rgba(196,181,253,1)'); for (let i = 0; i < 40; i++) parts.push({ s: sprite(i % 2 ? tx : tx2, true, 1.6), ph: rnd() * 3, x: (rnd() - .5) * 20, y: rnd() * 36, z: (rnd() - .5) * 14 }); }
  if (kind === 'blyskawice') { const tx = TEX.glow('rgba(125,211,252,1)'); for (let k = 0; k < 3; k++) for (let j = 0; j < 14; j++) parts.push({ s: sprite(tx, true, 1.6), k, j }); }
  if (kind === 'babelki') { const tx = spriteTex(x => { x.strokeStyle = 'rgba(186,230,253,.95)'; x.lineWidth = 2.5; x.beginPath(); x.arc(16, 16, 12, 0, PI * 2); x.stroke(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(11, 11, 3, 0, PI * 2); x.fill(); }); for (let i = 0; i < 24; i++) parts.push({ s: sprite(tx, false, 1.2 + rnd() * 1.6), ph: rnd() * 5, a: rnd() * PI * 2, r: 6 + rnd() * 8 }); }
  if (kind === 'liscie') { const mk = c => spriteTex(x => { x.fillStyle = c; x.beginPath(); x.ellipse(16, 16, 7, 13, .5, 0, PI * 2); x.fill(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(10, 26); x.lineTo(22, 6); x.stroke(); }); const txs = ['#f97316', '#eab308', '#dc2626', '#84cc16'].map(mk); for (let i = 0; i < 24; i++) parts.push({ s: sprite(txs[i % 4], false, 2 + rnd()), ph: rnd() * 6, a: rnd() * PI * 2, r: 6 + rnd() * 9 }); }
  if (kind === 'nuty') { const mk = c => spriteTex(x => { x.fillStyle = c; x.beginPath(); x.ellipse(11, 24, 6, 4.5, -.4, 0, PI * 2); x.fill(); x.fillRect(15, 5, 3, 20); x.fillRect(15, 5, 10, 4); }); const txs = ['#f472b6', '#a78bfa', '#38bdf8', '#4ade80'].map(mk); for (let i = 0; i < 14; i++) parts.push({ s: sprite(txs[i % 4], false, 2.6), ph: rnd() * 5, a: rnd() * PI * 2 }); }
  if (kind === 'aura') { for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.RingGeometry(1, 1.6, 48), new T.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -PI / 2; g.add(m); parts.push({ m, ph: i / 4 }); } const tx = TEX.glow('rgba(167,139,250,1)'); for (let i = 0; i < 20; i++) parts.push({ s: sprite(tx, true, 1.2), ph: rnd() * 3, a: rnd() * PI * 2 }); }
  if (kind === 'tornado') { const tx = TEX.glow('rgba(196,181,253,1)'); for (let i = 0; i < 70; i++) parts.push({ s: sprite(tx, true, .9 + rnd()), ph: rnd(), a: rnd() * PI * 2 }); }
  if (kind === 'krag') { const c = canvas(128, 128), x = c.getContext('2d'); x.strokeStyle = '#c4b5fd'; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 58, 0, PI * 2); x.stroke(); x.beginPath(); x.arc(64, 64, 44, 0, PI * 2); x.stroke(); x.font = '14px serif'; x.fillStyle = '#e9d5ff'; for (let i = 0; i < 12; i++) { x.save(); x.translate(64, 64); x.rotate(i / 12 * PI * 2); x.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'[i], -4, -47); x.restore(); } for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; x.beginPath(); x.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.lineTo(64 + Math.cos(a + PI * 2 / 3) * 44, 64 + Math.sin(a + PI * 2 / 3) * 44); x.stroke(); }
    const m = new T.Mesh(new T.PlaneGeometry(26, 26), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -PI / 2; m.position.y = .3; g.add(m); parts.push({ m }); const tx = TEX.glow('rgba(167,139,250,1)'); for (let i = 0; i < 16; i++) parts.push({ s: sprite(tx, true, 1.2), ph: rnd(), a: i / 16 * PI * 2 }); }
  if (kind === 'motylki') { const mk = h => spriteTex(x => { x.fillStyle = `hsl(${h},90%,65%)`; x.beginPath(); x.ellipse(10, 12, 8, 9, -.4, 0, PI * 2); x.ellipse(22, 12, 8, 9, .4, 0, PI * 2); x.fill(); x.beginPath(); x.ellipse(11, 22, 5, 6, .3, 0, PI * 2); x.ellipse(21, 22, 5, 6, -.3, 0, PI * 2); x.fill(); x.fillStyle = '#1c1917'; x.fillRect(15, 6, 2, 20); }); const txs = [300, 190, 45, 140].map(mk); for (let i = 0; i < 8; i++) parts.push({ s: sprite(txs[i % 4], false, 2.4), ph: rnd() * 6, r: 9 + rnd() * 4, h: 10 + rnd() * 22 }); }
  if (kind === 'swietliki') { const tx = TEX.glow('rgba(190,242,100,1)'); for (let i = 0; i < 26; i++) parts.push({ s: sprite(tx, true, 1.4), ph: rnd() * 6, x: (rnd() - .5) * 26, y: 2 + rnd() * 34, z: (rnd() - .5) * 20 }); }
  if (kind === 'dziura') { const hole = new T.Mesh(new T.CircleGeometry(3, 32), new T.MeshBasicMaterial({ color: 0x000000 })); const ring = new T.Mesh(new T.RingGeometry(3, 6, 48), new T.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); const hp = new T.Group(); hp.position.y = 41; hp.add(ring, hole); g.add(hp); parts.push({ hp, ring }); const tx = TEX.glow('rgba(192,132,252,1)'); for (let i = 0; i < 30; i++) parts.push({ s: sprite(tx, true, 1), ph: rnd(), a: rnd() * PI * 2 }); }
  if (kind === 'platki') { const tx = spriteTex(x => { x.fillStyle = '#fbcfe8'; x.beginPath(); x.ellipse(16, 16, 6, 11, .6, 0, PI * 2); x.fill(); x.fillStyle = '#f9a8d4'; x.beginPath(); x.ellipse(15, 18, 3, 7, .6, 0, PI * 2); x.fill(); }); for (let i = 0; i < 30; i++) parts.push({ s: sprite(tx, false, 1.6), ph: rnd() * 6, a: rnd() * PI * 2, r: 5 + rnd() * 10 }); }
  if (kind === 'konfetti') { const cols = ['#f472b6', '#facc15', '#4ade80', '#38bdf8', '#a78bfa', '#fb923c']; const txs = cols.map(c => spriteTex(x => { x.fillStyle = c; x.fillRect(10, 4, 12, 24); })); for (let i = 0; i < 44; i++) parts.push({ s: sprite(txs[i % 6], false, 1.1), ph: rnd() * 2.5, a: rnd() * PI * 2, v: 8 + rnd() * 10 }); }
  if (kind === 'chmurka') { const cm = new T.MeshLambertMaterial({ color: 0x94a3b8, emissive: 0x1e293b }); const cl = new T.Group(); cl.position.y = 40; [[0, 0, 0, 5], [-4, -.5, 0, 3.6], [4, -.5, 0, 3.8], [-1.5, 1.8, 0, 3.2], [2, 1.5, 0, 3]].forEach(([x, y, z, r]) => { const b = box(r * 1.6, r * 1.1, r * 1.3, cm); b.position.set(x, y, z); cl.add(b); }); g.add(cl); parts.push({ cl }); const tx = spriteTex(x => { x.fillStyle = '#7dd3fc'; x.fillRect(14, 4, 4, 24); }); for (let i = 0; i < 26; i++) parts.push({ s: sprite(tx, false, 1.2), ph: rnd(), x: (rnd() - .5) * 12, z: (rnd() - .5) * 6 }); }
  if (FX2[kind]) return FX2[kind](g, sprite);
  if (kind.startsWith('slad_')) return makeTrail(kind, g, sprite);
  let seed = 0;
  return { obj: g, update(t) {
    if (['tornado', 'krag', 'motylki', 'swietliki', 'dziura', 'platki', 'konfetti', 'chmurka'].includes(kind)) { parts.forEach((p, i) => { const s = p.s;
      if (kind === 'tornado') { const u = (t * .35 + p.ph) % 1; const a = p.a + t * 4 + u * 10; const r = 3 + u * 11; s.position.set(Math.cos(a) * r, u * 40, Math.sin(a) * r); s.material.opacity = Math.sin(u * PI) * .9; }
      if (kind === 'krag') { if (p.m) { p.m.rotation.z = t * .6; p.m.material.opacity = .75 + Math.sin(t * 3) * .25; } else { const u = (t * .4 + p.ph) % 1; s.position.set(Math.cos(p.a + t * .6) * 12, u * 18, Math.sin(p.a + t * .6) * 12); s.material.opacity = 1 - u; } }
      if (kind === 'motylki') { const a = t * .9 + p.ph; s.position.set(Math.cos(a) * p.r, p.h + Math.sin(t * 2 + p.ph) * 3, Math.sin(a) * p.r); s.scale.x = 2.4 * Math.abs(Math.sin(t * 12 + i)); }
      if (kind === 'swietliki') { const tw = Math.max(0, Math.sin(t * 1.6 + p.ph * 3)); s.position.set(p.x + Math.sin(t * .7 + i) * 2, p.y + Math.sin(t * .9 + i * 2) * 2, p.z + Math.cos(t * .6 + i) * 2); s.material.opacity = tw; }
      if (kind === 'dziura') { if (p.hp) { p.hp.rotation.x = -PI / 2; p.ring.rotation.z = t * 2; p.ring.material.opacity = .45 + Math.sin(t * 3) * .15; } else { const u = (t * .4 + p.ph) % 1; const a = p.a + u * 8; const r = 14 * (1 - u); s.position.set(Math.cos(a) * r, 41 - (1 - u) * 5, Math.sin(a) * r); s.material.opacity = u; } }
      if (kind === 'platki') { const u = ((t * .14 + p.ph / 6) % 1); s.position.set(Math.cos(p.a + u * 3) * p.r, 40 - u * 40, Math.sin(p.a + u * 3) * p.r); s.material.rotation = t * 1.5 + i; s.material.opacity = Math.min(1, (1 - u) * 5); }
      if (kind === 'konfetti') { const u = ((t + p.ph) % 2.5) / 2.5; const up2 = u * p.v * 2.5, y = 30 + up2 * 1.2 - u * u * 70; s.position.set(Math.cos(p.a) * u * 16, Math.max(0, y), Math.sin(p.a) * u * 16); s.material.rotation = t * 6 + i; s.material.opacity = Math.min(1, (1 - u) * 3); }
      if (kind === 'chmurka') { if (p.cl) { p.cl.position.y = 40 + Math.sin(t * 1.2) * .6; } else { const u = (t * 1.3 + p.ph) % 1; s.position.set(p.x, 37 - u * 16, p.z); s.material.opacity = 1 - u * .6; } }
    }); return; }
    if (kind === 'blyskawice') { const k2 = Math.floor(t / .12); if (k2 !== seed) { seed = k2; for (let k = 0; k < 3; k++) { const a = rnd() * PI * 2; let x = Math.cos(a) * 9, y = 30 + rnd() * 6, z = Math.sin(a) * 9; parts.filter(p => p.k === k).forEach(p => { p.s.position.set(x, y, z); x += (rnd() - .5) * 3; y -= 2.2; z += (rnd() - .5) * 3; }); } } parts.forEach(p => p.s.material.opacity = (Math.sin(t * 40 + p.k) > -.3 ? 1 : .2)); return; }
    if (kind === 'aura') { parts.forEach((p, i) => { if (p.m) { const u = (t * .5 + p.ph) % 1; p.m.scale.setScalar(2 + u * 9); p.m.position.y = .2; p.m.material.opacity = (1 - u) * .8; } else { const u = (t * .3 + p.ph / 3) % 1; p.s.position.set(Math.cos(p.a) * (6 + u * 2), u * 26, Math.sin(p.a) * (6 + u * 2)); p.s.material.opacity = Math.sin(u * PI); } }); return; }
    parts.forEach((p, i) => { const s = p.s;
      if (kind === 'babelki') { const u = ((t * .22 + p.ph / 5) % 1); s.position.set(Math.cos(p.a) * p.r + Math.sin(t * 2 + i) * .8, u * 38, Math.sin(p.a) * p.r); s.material.opacity = Math.min(1, (1 - u) * 3); }
      if (kind === 'liscie') { const u = ((t * .16 + p.ph / 6) % 1); s.position.set(Math.cos(p.a + u * 2) * p.r + Math.sin(t * 1.5 + i) * 2, 40 - u * 40, Math.sin(p.a + u * 2) * p.r); s.material.rotation = t * 2 + i; s.material.opacity = Math.min(1, (1 - u) * 5); }
      if (kind === 'nuty') { const u = ((t * .25 + p.ph / 5) % 1); const a = p.a + u * PI * 1.5; s.position.set(Math.cos(a) * 9, 8 + u * 28, Math.sin(a) * 9); s.material.opacity = Math.sin(u * PI); s.material.rotation = Math.sin(t * 3 + i) * .3; }
      if (kind === 'serca') { const u = ((t * .35 + p.ph / 4) % 1); s.position.set(Math.cos(p.a) * p.r, 6 + u * 30, Math.sin(p.a) * p.r); s.material.opacity = Math.sin(u * PI); }
      if (kind === 'ogien') { const u = ((t * 1.2 + p.ph) % 2) / 2; const a = p.a + t * .8; s.position.set(Math.cos(a) * (p.r - u * 2), u * 9, Math.sin(a) * (p.r - u * 2)); s.material.opacity = 1 - u; s.scale.setScalar((1 - u) * 4 + .5); }
      if (kind === 'orbity') { const a = t * 1.8 - p.j * .12 + p.k * 2.1, tilt = [.3, -.5, .9][p.k]; const r = 11; const x = Math.cos(a) * r, z = Math.sin(a) * r; s.position.set(x, 18 + z * Math.sin(tilt) * .6 + p.k * 3 - 3, z * Math.cos(tilt)); s.material.opacity = 1 - p.j / 10; }
      if (kind === 'snieg') { const u = ((t * .18 + p.ph / 6) % 1); s.position.set(Math.cos(p.a + t * .2) * p.r, 40 - u * 40, Math.sin(p.a + t * .2) * p.r); s.material.opacity = Math.min(1, (1 - u) * 4); }
      if (kind === 'runy') { const u = ((t * .2 + p.ph / 5) % 1); const a = p.a + u * PI * 2; s.position.set(Math.cos(a) * 10, u * 34, Math.sin(a) * 10); s.material.opacity = Math.sin(u * PI); s.material.color.setHSL(.72 + Math.sin(t + i) * .08, .9, .7); }
      if (kind === 'pyl') { const tw = Math.max(0, Math.sin(t * 3 + p.ph * 7)); s.position.set(p.x, p.y + Math.sin(t + i) * .5, p.z); s.material.opacity = tw; s.scale.setScalar(.6 + tw * 1.6); }
    }); } };
}

/* ---------------- emotki: każda ustawia pozę w czasie t (sekundy, w pętli) ---------------- */
const sm = x => x * x * (3 - 2 * x);
const EMOTES = {
  machanie: (t, p) => { p.armL.rotation.z = 2.7 + Math.sin(t * 9) * .35; p.head.rotation.z = Math.sin(t * 2) * .08; },
  uklon: (t, p, r) => { const b = sm(Math.max(0, Math.sin(t * 1.8))); r.rotation.x = b * .7; p.armR.rotation.x = -b * .4; p.armL.rotation.x = -b * .4; },
  facepalm: (t, p) => { p.armR.rotation.x = -2.5; p.armR.rotation.z = .35; p.head.rotation.x = .35 + Math.sin(t * 6) * .05; p.head.rotation.y = Math.sin(t * 3) * .15; },
  klaskanie: (t, p) => { const k = Math.abs(Math.sin(t * 9)); p.armR.rotation.x = -1.35; p.armL.rotation.x = -1.35; p.armR.rotation.z = .2 + k * .35; p.armL.rotation.z = -.2 - k * .35; },
  robot: (t, p) => { const st = Math.floor(t * 2.5) % 4; p.armR.rotation.x = st % 2 ? -1.57 : 0; p.armL.rotation.x = st % 2 ? 0 : -1.57; p.head.rotation.y = [0, .6, 0, -.6][st]; p.legR.rotation.x = st === 1 ? -.5 : 0; p.legL.rotation.x = st === 3 ? -.5 : 0; },
  krecio: (t, p, r) => { r.rotation.y = t * 7; p.armR.rotation.z = -1.5; p.armL.rotation.z = 1.5; p.head.rotation.x = -.2; },
  salto: (t, p, r) => { const u = (t % 1.6) / 1.6, a = sm(Math.min(1, Math.max(0, (u - .15) / .7))) * Math.PI * 2; r.rotation.x = -a; r.position.z = 16 * Math.sin(a); r.position.y = 16 - 16 * Math.cos(a) + Math.sin(u * Math.PI) * 8; p.legR.rotation.x = p.legL.rotation.x = -Math.sin(a / 2) * 1.2; p.armR.rotation.x = p.armL.rotation.x = -Math.sin(a / 2) * 2; },
  pajacyki: (t, p, r) => { const k = Math.abs(Math.sin(t * 5)); p.armR.rotation.z = -.2 - 2.6 * k; p.armL.rotation.z = .2 + 2.6 * k; p.legR.rotation.z = -.4 * k; p.legL.rotation.z = .4 * k; r.position.y = k * 2; },
  wzruszenie: (t, p) => { const k = sm(Math.abs(Math.sin(t * 1.6))); p.armR.rotation.x = -.7 * k; p.armL.rotation.x = -.7 * k; p.armR.rotation.z = -.6 * k; p.armL.rotation.z = .6 * k; p.head.rotation.z = .25 * k; },
  dab: (t, p, r) => { const k = sm(Math.min(1, (t % 2.4) / .3)) * (t % 2.4 < 2 ? 1 : sm(1 - (t % 2.4 - 2) / .4)); p.head.rotation.x = .55 * k; p.head.rotation.y = -.7 * k; p.armR.rotation.z = -2.3 * k; p.armR.rotation.x = -.4 * k; p.armL.rotation.x = -1.5 * k; p.armL.rotation.z = -.9 * k; r.rotation.z = .08 * k; },
  taniec: (t, p, r) => { const b = Math.sin(t * 8); r.position.y = Math.abs(b) * 1.5; r.rotation.y = Math.sin(t * 2) * .5; p.legR.rotation.x = Math.max(0, b) * -.9; p.legL.rotation.x = Math.max(0, -b) * -.9; p.armR.rotation.z = -1 - b * .8; p.armL.rotation.z = 1 - b * .8; p.head.rotation.z = b * .15; },
  medytacja: (t, p, r) => { r.position.y = 7 + Math.sin(t * 1.5) * 1.5; p.legR.rotation.x = -1.45; p.legL.rotation.x = -1.45; p.legR.rotation.z = .5; p.legL.rotation.z = -.5; p.armR.rotation.z = -.5; p.armL.rotation.z = .5; p.armR.rotation.x = p.armL.rotation.x = -.5; p.head.rotation.x = .15; },
  salut: (t, p) => { const k = sm(Math.min(1, (t % 3) / .4)); p.armR.rotation.x = -2.5 * k; p.armR.rotation.z = -.55 * k; p.head.rotation.x = -.1 * k; },
  pompki: (t, p, r) => { const d = Math.abs(Math.sin(t * 3)); r.rotation.x = 1.42; r.position.y = 2.2 + d * 2.8; r.position.z = -14; p.armR.rotation.x = p.armL.rotation.x = -1.5 - d * .35; p.head.rotation.x = -.6; },
  gitara: (t, p) => { p.armL.rotation.x = -1.1; p.armL.rotation.z = -.5; p.armR.rotation.x = -.5 + Math.sin(t * 14) * .25; p.armR.rotation.z = .5; p.head.rotation.x = Math.abs(Math.sin(t * 4)) * .35; },
  hura: (t, p, r) => { const u = Math.abs(Math.sin(t * 4)); r.position.y = u * 5; p.armR.rotation.z = -2.8 + u * .2; p.armL.rotation.z = 2.8 - u * .2; p.legR.rotation.x = p.legL.rotation.x = -u * .4; p.head.rotation.x = -.25; },
  przysiad: (t, p, r) => { const d = sm(Math.abs(Math.sin(t * 2.2))); r.position.y = -d * 5; p.legR.rotation.x = p.legL.rotation.x = -d * 1.2; r.rotation.x = d * .25; p.armR.rotation.x = p.armL.rotation.x = -1.5 * d; },
  drzemka: (t, p, r) => { r.rotation.x = -1.5; r.position.y = 2.5; r.position.z = 14; p.head.rotation.y = .4; p.armR.rotation.z = -.2; p.armL.rotation.z = .2; r.position.y += Math.sin(t * 1.4) * .4; },
  wskazuje: (t, p) => { p.armR.rotation.x = -1.57; p.armR.rotation.y = .3 * Math.sin(t * 1.5); p.head.rotation.x = Math.sin(t * 6) * .15; },
  serce: (t, p) => { const b = 1 + Math.sin(t * 5) * .06; p.armR.rotation.z = -2.6 * b; p.armL.rotation.z = 2.6 * b; p.armR.rotation.x = p.armL.rotation.x = -.35; },
  boks: (t, p, r) => { const a = Math.sin(t * 9), b = Math.sin(t * 9 + PI); p.armR.rotation.x = -1.2 - Math.max(0, a) * .5; p.armL.rotation.x = -1.2 - Math.max(0, b) * .5; p.armR.rotation.z = .4 - Math.max(0, a) * .3; p.armL.rotation.z = -.4 + Math.max(0, b) * .3; r.position.y = Math.abs(Math.sin(t * 4.5)) * 1; r.rotation.y = Math.sin(t * 9) * .15; },
  karate: (t, p, r) => { const u = (t % 1.6) / 1.6, k = sm(Math.min(1, u * 3)) * (u < .6 ? 1 : sm(Math.max(0, 1 - (u - .6) * 3))); p.legR.rotation.x = -1.6 * k; r.rotation.x = -.25 * k; p.armR.rotation.z = -1.2 * k; p.armL.rotation.z = 1.2 * k; },
  imprezka: (t, p, r) => { const u = Math.abs(Math.sin(t * 6)); p.armR.rotation.z = -2.9 + u * .4; p.armL.rotation.z = 2.9 - u * .4; p.armR.rotation.x = p.armL.rotation.x = -.2 * u; r.position.y = u * 1.4; p.head.rotation.x = u * .2; },
  lasso: (t, p, r) => { p.armR.rotation.z = -2.9; p.armR.rotation.y = t * 9; r.rotation.y = Math.sin(t * 2) * .3; p.legR.rotation.x = Math.sin(t * 4) * .3; p.legL.rotation.x = -Math.sin(t * 4) * .3; },
  plywanie: (t, p, r) => { r.rotation.x = 1.3; r.position.y = 8; r.position.z = -10; p.armR.rotation.x = -3.14 + (t * 5 % (2 * PI)); p.armL.rotation.x = -3.14 + ((t * 5 + PI) % (2 * PI)); p.legR.rotation.x = Math.sin(t * 10) * .3; p.legL.rotation.x = -Math.sin(t * 10) * .3; },
  zwyciestwo: (t, p, r) => { const u = sm(Math.abs(Math.sin(t * 3))); p.armR.rotation.z = -2.9 * u; p.armL.rotation.x = -.6; r.position.y = u * 2; p.head.rotation.x = -.3 * u; },
  placz: (t, p) => { p.armR.rotation.x = p.armL.rotation.x = -2.2; p.armR.rotation.z = .5; p.armL.rotation.z = -.5; p.head.rotation.x = .3; p.head.rotation.z = Math.sin(t * 14) * .05; },
  myslenie: (t, p) => { p.armR.rotation.x = -2; p.armR.rotation.z = .45; p.armL.rotation.x = -.6; p.armL.rotation.z = -.5; p.head.rotation.z = .2 + Math.sin(t) * .05; p.head.rotation.x = -.15; },
  moonwalk: (t, p, r) => { const u = (t % 3) / 3; r.position.z = 8 - u * 16; const w = Math.sin(t * 6); p.legR.rotation.x = Math.max(0, w) * .5; p.legL.rotation.x = Math.max(0, -w) * .5; p.armR.rotation.x = -w * .4; p.armL.rotation.x = w * .4; p.head.rotation.y = -.3; },
  headbang: (t, p, r) => { const b = Math.sin(t * 10); p.head.rotation.x = .2 + b * .45; r.rotation.x = b * .06; p.armL.rotation.x = -1.1; p.armL.rotation.z = -.4; p.armR.rotation.x = -.5 + Math.sin(t * 20) * .25; },
  samolot: (t, p, r) => { p.armR.rotation.z = -1.57; p.armL.rotation.z = 1.57; r.rotation.z = Math.sin(t * 1.8) * .35; r.rotation.y = Math.sin(t * .9) * .6; p.legR.rotation.x = Math.sin(t * 6) * .3; p.legL.rotation.x = -Math.sin(t * 6) * .3; },
  zegnaj: (t, p) => { p.armR.rotation.z = -2.6 - Math.sin(t * 8) * .3; p.armL.rotation.z = 2.6 + Math.sin(t * 8 + 1) * .3; },
  joga: (t, p, r) => { p.legR.rotation.x = -.9; p.legR.rotation.z = .9; p.armR.rotation.z = -2.9; p.armL.rotation.z = 2.9; r.rotation.z = Math.sin(t * 1.2) * .04; },
  biodra: (t, p, r) => { const w = Math.sin(t * 7); p.armR.rotation.x = w * .7; p.armL.rotation.x = w * .7; p.armR.rotation.z = .35 * (w > 0 ? 1 : -1) + .1; p.armL.rotation.z = .35 * (w > 0 ? 1 : -1) - .1; r.position.x = -w * 1.4; r.rotation.z = w * .08; },
  kolysanie: (t, p, r) => { const w = Math.sin(t * 3); p.armR.rotation.z = -2.7 - w * .2; p.armL.rotation.z = 2.7 - w * .2; r.rotation.z = w * .15; r.position.x = w * 1.2; p.head.rotation.z = w * .15; },
  shuffle: (t, p, r) => { const w = Math.sin(t * 10); p.legR.rotation.z = Math.max(0, w) * -.5; p.legL.rotation.z = Math.max(0, -w) * .5; p.legR.rotation.x = Math.max(0, -w) * -.4; p.legL.rotation.x = Math.max(0, w) * -.4; r.position.y = Math.abs(w) * .8; p.armR.rotation.x = -.6 + w * .3; p.armL.rotation.x = -.6 - w * .3; },
  robot2: (t, p, r) => { const k = Math.floor(t * 6), st = k % 6; const j = HSH(k, 1, 3) > .7 ? .08 : 0; p.armR.rotation.x = [-1.57, -1.57, 0, 0, -1.57, -.8][st] + j; p.armL.rotation.x = [0, -1.57, -1.57, -.8, 0, -1.57][st]; p.armR.rotation.z = st > 3 ? -1.2 : 0; p.head.rotation.y = [0, .5, .5, -.5, -.5, 0][st]; r.rotation.y = [0, 0, .3, .3, -.3, 0][st]; },
  fala: (t, p, r) => { const ph = t * 6; p.armL.rotation.z = 1.57 + Math.sin(ph) * .4; p.armR.rotation.z = -1.57 + Math.sin(ph - 2) * .4; p.head.rotation.z = Math.sin(ph - 1) * .2; r.rotation.z = Math.sin(ph - 1) * .05; },
  klaskanie2: (t, p, r) => { const u = Math.abs(Math.sin(t * 5)); p.armR.rotation.z = -2.6 - u * .35; p.armL.rotation.z = 2.6 + u * .35; r.position.y = u * 3; },
  breakdance: (t, p, r) => { r.rotation.order = 'YXZ'; r.rotation.y = t * 7; r.rotation.x = -1.45; r.position.y = 3; p.legR.rotation.x = .6 + Math.sin(t * 7) * .5; p.legL.rotation.x = .6 - Math.sin(t * 7) * .5; p.legR.rotation.z = -.5; p.legL.rotation.z = .5; p.armR.rotation.z = -1.4; p.armL.rotation.z = 1.4; },
  reka: (t, p, r) => { r.rotation.x = PI; r.position.y = 36; p.armR.rotation.x = p.armL.rotation.x = PI; p.armR.rotation.z = -.15; p.armL.rotation.z = .15; p.legR.rotation.x = Math.sin(t * 2) * .35 + .2; p.legL.rotation.x = -Math.sin(t * 2) * .35 - .2; r.rotation.z = Math.sin(t * 1.5) * .04; },
  solowka: (t, p, r) => { r.position.y = -6; p.legR.rotation.x = p.legL.rotation.x = -1.57; r.rotation.x = -.45; p.head.rotation.x = -.5 + Math.abs(Math.sin(t * 6)) * .3; p.armL.rotation.x = -1.2; p.armL.rotation.z = -.6; p.armR.rotation.x = -.5 + Math.sin(t * 16) * .3; p.armR.rotation.z = .5; },
  rycerz: (t, p, r) => { const k = sm(Math.min(1, (t % 4) / .6)); r.position.y = -5 * k; p.legR.rotation.x = -1.57 * k; p.legL.rotation.x = .9 * k; p.head.rotation.x = .5 * k; p.armR.rotation.x = -1.4 * k; p.armR.rotation.z = .4 * k; p.armL.rotation.x = -.5 * k; },
  buziak: (t, p) => { const u = (t % 2) / 2; const k = u < .4 ? sm(u / .4) : u < .6 ? 1 : sm(1 - (u - .6) / .4); p.armR.rotation.x = -2.4 + (u > .4 && u < .7 ? sm((u - .4) / .3) * 1 : 0); p.armR.rotation.z = .5 * k; p.head.rotation.x = -.1 * k; },
  chodztu: (t, p) => { p.armR.rotation.x = -1.4 + Math.abs(Math.sin(t * 6)) * .5; p.armR.rotation.z = .2; p.head.rotation.z = .15; },
  ziewanie: (t, p, r) => { const u = sm(Math.abs(Math.sin(t * .9))); p.armR.rotation.z = -2.9 * u; p.armL.rotation.z = 2.9 * u; p.head.rotation.x = -.45 * u; r.rotation.x = -.06 * u; },
  rozciaganie: (t, p, r) => { const w = Math.sin(t * 1.6); p.armR.rotation.z = -2.8; p.armL.rotation.z = 2.8; r.rotation.z = w * .3; p.head.rotation.z = w * .2; },
  kopanie: (t, p, r) => { const u = Math.sin(t * 3.5); p.armR.rotation.x = -.6 + u * .9; p.armL.rotation.x = -.9 + u * .9; r.rotation.x = .25 + u * .15; p.legR.rotation.x = -.3; },
  wedka: (t, p) => { const u = (t % 3) / 3; const c = u < .25 ? -2.8 * sm(u / .25) : -2.8 + sm(Math.min(1, (u - .25) / .1)) * 1.8; p.armR.rotation.x = c; p.armL.rotation.x = c * .8; p.head.rotation.x = u > .4 ? .25 : -.1; },
  zonglerka: (t, p, r) => { const u = Math.abs(Math.sin(t * 5)); p.legR.rotation.x = -u * 1.1; p.armR.rotation.z = -.5; p.armL.rotation.z = .5; p.head.rotation.x = .35; r.position.y = Math.abs(Math.sin(t * 5 + 1.5)) * .5; },
  kibic: (t, p, r) => { const w = Math.sin(t * 4); p.armR.rotation.z = -2.6 + w * .4; p.armL.rotation.z = 2.6 + w * .4; r.rotation.z = w * .1; r.position.y = Math.abs(Math.sin(t * 8)) * 1.5; },
  kciuk: (t, p) => { const k = sm(Math.min(1, (t % 2.5) / .3)); p.armR.rotation.x = -1.5 * k; p.armR.rotation.z = .1; p.head.rotation.z = -.15 * k; p.head.rotation.x = Math.sin(t * 5) * .05; },
  krab: (t, p, r) => { const w = Math.sin(t * 6); r.position.x = Math.sin(t * 1.5) * 6; p.legR.rotation.z = -.45 - w * .2; p.legL.rotation.z = .45 - w * .2; r.position.y = -2; p.armR.rotation.z = -1.4; p.armL.rotation.z = 1.4; p.armR.rotation.x = p.armL.rotation.x = -.3 + Math.abs(w) * -.6; },
  kurczak: (t, p, r) => { const w = Math.abs(Math.sin(t * 9)); p.armR.rotation.z = -.2 - w * .9; p.armL.rotation.z = .2 + w * .9; p.armR.rotation.x = p.armL.rotation.x = .4; p.head.rotation.x = Math.sin(t * 9) * .3; r.position.y = w * .8; p.legR.rotation.x = Math.sin(t * 4.5) * .4; p.legL.rotation.x = -Math.sin(t * 4.5) * .4; },
  disco: (t, p, r) => { const up = Math.sin(t * 4) > 0; p.armR.rotation.z = up ? -2.6 : -.5; p.armR.rotation.x = up ? 0 : -.6; p.armL.rotation.z = .2; p.armL.rotation.x = -.3; r.rotation.y = up ? -.25 : .25; p.legR.rotation.x = up ? -.2 : 0; r.position.y = Math.abs(Math.sin(t * 8)) * .6; },
  skakanka: (t, p, r) => { const u = t * 6; r.position.y = Math.abs(Math.sin(u)) * 4; p.armR.rotation.x = p.armL.rotation.x = Math.sin(u * 2) * .3; p.armR.rotation.z = -.5; p.armL.rotation.z = .5; p.legR.rotation.x = p.legL.rotation.x = -Math.abs(Math.sin(u)) * .2; },
  surfer: (t, p, r) => { r.rotation.y = 1.2; r.rotation.z = Math.sin(t * 1.4) * .12; r.position.y = -2; p.legR.rotation.z = -.45; p.legL.rotation.z = .45; p.armR.rotation.z = -1.3 + Math.sin(t * 1.4) * .2; p.armL.rotation.z = 1.3 + Math.sin(t * 1.4) * .2; p.head.rotation.y = -1; },
  gwiazda: (t, p, r) => { const u = (t % 2) / 2, a = sm(Math.min(1, u / .7)) * PI * 2; r.rotation.z = a; r.position.y = 16 - 16 * Math.cos(a); r.position.x = 16 * Math.sin(a); p.armR.rotation.z = -2.8; p.armL.rotation.z = 2.8; p.legR.rotation.z = -.6; p.legL.rotation.z = .6; },
  wiatrak: (t, p) => { p.armR.rotation.x = -t * 8; p.armL.rotation.x = -t * 8 + PI; p.armR.rotation.z = -.15; p.armL.rotation.z = .15; },
  zawrot: (t, p, r) => { r.rotation.z = Math.sin(t * 2) * .15; r.rotation.x = Math.cos(t * 2) * .08; p.head.rotation.z = Math.sin(t * 4) * .3; p.head.rotation.x = Math.cos(t * 4) * .2; p.armR.rotation.z = -.4 + Math.sin(t * 3) * .2; p.armL.rotation.z = .4 + Math.cos(t * 3) * .2; },
  tadam: (t, p, r) => { const k = sm(Math.min(1, (t % 2.2) / .35)); p.armR.rotation.z = -2.3 * k; p.armL.rotation.z = 2.3 * k; p.armR.rotation.x = p.armL.rotation.x = -.4 * k; r.position.y = Math.sin(Math.min(1, (t % 2.2) / .35) * PI) * 2; p.legR.rotation.z = -.15 * k; },
  medal: (t, p) => { p.armR.rotation.x = -2.9; p.armR.rotation.z = -.2 + Math.sin(t * 3) * .1; p.armL.rotation.x = -2.9; p.armL.rotation.z = .2 - Math.sin(t * 3) * .1; p.head.rotation.x = -.3; },
  zombie: (t, p, r) => { p.armR.rotation.x = p.armL.rotation.x = -1.57 + Math.sin(t * 2) * .08; const w = Math.sin(t * 3) * .5; p.legR.rotation.x = w; p.legL.rotation.x = -w; r.rotation.z = Math.sin(t * 1.5) * .06; p.head.rotation.z = .2; },
};
EMOTES.hulajnoga = (t, p, r) => { r.position.y = 3.2; p.legR.rotation.x = -.18; p.legL.rotation.x = .18; p.armR.rotation.x = p.armL.rotation.x = -1.05; p.armR.rotation.z = .12; p.armL.rotation.z = -.12; r.rotation.x = -.05; p.head.rotation.x = -.05; };
/* emotki, które grają dalej, kiedy chodzisz (ruszają się tylko ręce i głowa) */
const MOVE = new Set(['machanie', 'klaskanie', 'facepalm', 'dab', 'wskazuje', 'myslenie', 'serce', 'zegnaj', 'imprezka', 'zwyciestwo', 'gitara', 'boks', 'headbang', 'fala', 'salut', 'lasso', 'placz', 'wzruszenie', 'hulajnoga', 'buziak', 'chodztu', 'kciuk', 'tadam', 'medal', 'kibic', 'ziewanie', 'wiatrak', 'disco']);
/* przedmioty do emotek: hulajnoga elektryczna w stylu Void */
function makeScooter() {
  const g = new T.Group(); const dark = lam(0x18181b), grey = lam(0x3f3f46, 0x0a0a0a), acc = new T.MeshBasicMaterial({ color: 0xa855f7 });
  const deck = box(5, 1, 15, dark); deck.position.set(0, 2.2, 0); g.add(deck);
  const grip = box(4.4, .2, 12, lam(0x27272a)); grip.position.set(0, 2.8, -.5); g.add(grip);
  const glow = box(5.4, .3, 15.4, acc); glow.position.set(0, 1.65, 0); g.add(glow);
  const ug = new T.Mesh(new T.PlaneGeometry(9, 19), new T.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false })); ug.rotation.x = -PI / 2; ug.position.y = .15; g.add(ug);
  const wheels = [[7.8], [-7.8]].map(([z]) => { const w = new T.Group(); w.position.set(0, 2, z); const tyre = new T.Mesh(new T.CylinderGeometry(2, 2, 1.6, 16), lam(0x0a0a0a)); tyre.rotation.z = PI / 2; const hub = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 1.7, 8), acc); hub.rotation.z = PI / 2; w.add(tyre, hub); g.add(w); return w; });
  const stem = box(1, 20, 1, grey); stem.position.set(0, 12, 7.2); stem.rotation.x = -.12; g.add(stem);
  const bar = box(11, .8, .8, grey); bar.position.set(0, 21.8, 8.3); g.add(bar);
  [1, -1].forEach(s => { const h = box(2.2, 1, 1, dark); h.position.set(s * 5.4, 21.8, 8.3); g.add(h); });
  const lamp = box(1.8, 1.2, .5, new T.MeshBasicMaterial({ color: 0xfef9c3 })); lamp.position.set(0, 19.5, 8.4); g.add(lamp);
  const beam = new T.Mesh(new T.ConeGeometry(3, 10, 12, 1, true), new T.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: .12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.rotation.x = -PI / 2; beam.position.set(0, 19.5, 13.6); g.add(beam);
  const screen = box(2, 1.2, .3, new T.MeshBasicMaterial({ color: 0x22d3ee })); screen.position.set(0, 22.3, 8); screen.rotation.x = -.6; g.add(screen);
  return { obj: g, update(t, walk) { wheels.forEach(w => w.rotation.x = t * (2 + walk * 14)); glow.material.color.setHSL(.78 + Math.sin(t * 2) * .04, .9, .6); ug.material.opacity = .25 + Math.sin(t * 3) * .1; } };
}
const PROPS = { hulajnoga: makeScooter };
const EMOTE_NAMES = [['machanie', 'Machanie'], ['uklon', 'Ukłon'], ['facepalm', 'Facepalm'], ['klaskanie', 'Klaskanie'], ['taniec', 'Taniec'], ['robot', 'Taniec robota'], ['dab', 'Dab'], ['krecio', 'Kręciołek'], ['salto', 'Salto'], ['pajacyki', 'Pajacyki'], ['wzruszenie', 'Wzruszenie ramion'], ['medytacja', 'Lewitacja'], ['salut', 'Salut'], ['pompki', 'Pompki'], ['gitara', 'Gitara powietrzna'], ['zombie', 'Zombie'], ['hura', 'Hura!'], ['imprezka', 'Ręce w górę'], ['zwyciestwo', 'Zwycięstwo'], ['serce', 'Serduszko'], ['zegnaj', 'Pożegnanie'], ['wskazuje', 'Pokazywanie'], ['myslenie', 'Myślenie'], ['placz', 'Płacz'], ['boks', 'Boks'], ['karate', 'Kopnięcie karate'], ['przysiad', 'Przysiady'], ['joga', 'Joga'], ['plywanie', 'Pływanie'], ['moonwalk', 'Moonwalk'], ['headbang', 'Headbanging'], ['lasso', 'Lasso'], ['samolot', 'Samolot'], ['drzemka', 'Drzemka'], ['biodra', 'Wymachiwanie biodrami'], ['kolysanie', 'Kołysanie'], ['shuffle', 'Shuffle'], ['robot2', 'Robot 2.0'], ['fala', 'Fala'], ['klaskanie2', 'Klaskanie nad głową'], ['breakdance', 'Breakdance'], ['reka', 'Stanie na rękach'], ['solowka', 'Solówka na kolanach'], ['rycerz', 'Ukłon rycerza'], ['hulajnoga', 'Hulajnoga elektryczna'], ['buziak', 'Buziak'], ['chodztu', 'Chodź tu'], ['kciuk', 'Kciuk w górę'], ['tadam', 'Ta-dam!'], ['medal', 'Puchar w górę'], ['kibic', 'Kibic'], ['ziewanie', 'Ziewanie'], ['rozciaganie', 'Rozciąganie'], ['zawrot', 'Zawrót głowy'], ['disco', 'Disco'], ['krab', 'Taniec kraba'], ['kurczak', 'Taniec kurczaka'], ['wiatrak', 'Wiatrak'], ['skakanka', 'Skakanka'], ['zonglerka', 'Żonglerka'], ['wedka', 'Łowienie ryb'], ['kopanie', 'Kopanie'], ['surfer', 'Surfer'], ['gwiazda', 'Gwiazda']];

/* ---------------- animowane nametagi – te same style co w modzie (Nametag.java) ---------------- */
const NAMETAGS = [['void', 'Void'], ['tecza', 'Tęcza'], ['ogien', 'Ogień'], ['lod', 'Lód'], ['zloto', 'Złoto'], ['toksyk', 'Toksyczny'], ['ocean', 'Ocean'], ['zachod', 'Zachód słońca'], ['galaktyka', 'Galaktyka'], ['cukierek', 'Cukierek'], ['puls', 'Puls'], ['glitch', 'Glitch'], ['neon', 'Neon'], ['krew', 'Krew'], ['mieta', 'Mięta'], ['lawenda', 'Lawenda'], ['zmierzch', 'Zmierzch'], ['diament', 'Diament']];
const ntFrac = v => v - Math.floor(v), ntWave = v => .5 + .5 * Math.sin(v * PI * 2);
const ntMix = (a, b, k) => { k = Math.max(0, Math.min(1, k)); const c = s => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * k); return c(16) << 16 | c(8) << 8 | c(0); };
const ntHsv = (h, s, v) => { h = ntFrac(h) * 6; const i = Math.floor(h), f = h - i, p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f)); const [r, g, b] = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]; return Math.round(r * 255) << 16 | Math.round(g * 255) << 8 | Math.round(b * 255); };
const ntRnd = (i, k) => { let h = Math.imul(i, 73856093) ^ Math.imul(k | 0, 19349663); h = (Math.imul(h, 1103515245) + 12345) | 0; return ((h >>> 8) & 0xFFFF) / 65536; };
const ntShine = (p, t, per) => Math.max(0, 1 - Math.abs(p - (ntFrac(t / per) * 1.6 - .3)) / .14);
function ntColor(st, i, n, ms) {
  const p = i / Math.max(1, n - 1), t = ms / 1000;
  switch (st) {
    case 'tecza': return ntHsv(p * .6 - t * .25, .72, 1);
    case 'ogien': return ntMix(0xFF3B1F, 0xFFD23F, ntWave(p * 1.5 - t * 1.2) * .85 + ntRnd(i, ms / 90) * .15);
    case 'lod': return ntMix(0x38BDF8, 0xFFFFFF, Math.max(.3 * ntWave(p + t / 4), ntShine(p, t, 2.2)));
    case 'zloto': return ntMix(ntMix(0xB7791F, 0xFDE68A, ntWave(p - t / 2)), 0xFFFBEB, ntShine(p, t, 2.6));
    case 'toksyk': return ntMix(0x16A34A, 0xBEF264, ntWave(p * 2 + t));
    case 'ocean': return ntMix(0x1D4ED8, 0x22D3EE, ntWave(p - t / 2.5));
    case 'zachod': { let u = ntFrac(p * .8 + t / 4) * 2; if (u > 1) u = 2 - u; return u < .5 ? ntMix(0xF97316, 0xEC4899, u * 2) : ntMix(0xEC4899, 0x8B5CF6, u * 2 - 1); }
    case 'galaktyka': return ntRnd(i, ms / 250) < .12 ? 0xFFFFFF : ntMix(0x6D28D9, 0x60A5FA, ntWave(p + t / 3));
    case 'cukierek': return ((i + Math.floor(t * 4)) & 1) === 0 ? 0xF472B6 : 0xFFFFFF;
    case 'puls': { const k = ntWave(t * 1.2); return ntMix(0x7C3AED, 0xF5F3FF, k * k); }
    case 'glitch': { const r = ntRnd(i, ms / 100); return r < .1 ? 0x22D3EE : r < .2 ? 0xF43F5E : 0xE5E7EB; }
    case 'neon': { const f = ntRnd(0, ms / 120) < .06 ? .3 : 1; return ntMix(0x000000, ntMix(0x22D3EE, 0xF0ABFC, ntWave(p * .8 + t / 2)), f); }
    case 'krew': return ntMix(0x7F1D1D, 0xEF4444, ntWave(p * 1.3 - t * .8) * .8 + ntShine(p, t, 3) * .4);
    case 'mieta': return ntMix(0x34D399, 0xECFDF5, Math.max(.25 * ntWave(p - t / 3), ntShine(p, t, 2.4)));
    case 'lawenda': return ntMix(0xA78BFA, 0xF5D0FE, ntWave(p * 1.5 + t / 2));
    case 'zmierzch': return ntMix(0x1E3A8A, 0xC084FC, ntWave(p - t / 3.5));
    case 'diament': return ntRnd(i, ms / 200) < .1 ? 0xFFFFFF : ntMix(0x67E8F9, 0xE0F2FE, Math.max(.3 * ntWave(p + t / 2), ntShine(p, t, 1.8)));
    default: return ntMix(0x8B5CF6, 0xF0ABFC, ntWave(p + t / 3));
  }
}
const ntHex = c => '#' + c.toString(16).padStart(6, '0');
/** Rysuje nick w stylu st na płótnie 2D (tło jak w grze: półprzezroczysty pasek). */
function ntDraw(g, st, text, ms, W, H, px) {
  g.clearRect(0, 0, W, H);
  g.font = `bold ${px}px "Segoe UI", system-ui, sans-serif`; g.textBaseline = 'middle';
  const chars = [...text], ws = chars.map(ch => g.measureText(ch).width), tw = ws.reduce((a, b) => a + b, 0);
  let x = (W - tw) / 2; const y = H / 2;
  g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(x - px * .35, y - px * .7, tw + px * .7, px * 1.4);
  chars.forEach((ch, i) => { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(ch, x + px * .08, y + px * .08); g.fillStyle = ntHex(ntColor(st, i, chars.length, ms)); g.fillText(ch, x, y); x += ws[i]; });
}
const NT_NAME = String(INIT.name || 'Gracz').slice(0, 16);
function makeNametag(id) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 48;
  const g = cv.getContext('2d'), tex = new T.CanvasTexture(cv);
  const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  spr.scale.set(24, 4.5, 1); spr.position.set(0, 38, 0); spr.renderOrder = 10;
  return { obj: spr, update: () => { ntDraw(g, id, NT_NAME, performance.now(), 256, 48, 26); tex.needsUpdate = true; } };
}

/* ---------------- plecaki (na plecach, przyczepione do ciała jak skrzydła) ---------------- */
// Ciało: y 12–24, plecy na z = -2. Animacje zapętlają się co 4 s (tyle trwa pętla w modzie).
const Q4 = PI / 2; // 1 obrót na 4 s
function makeBack(kind) {
  const g = new T.Group(); let up = () => {};
  g.position.set(0, 18, -2);
  if (kind === 'plecak') {
    const br = lam(0x8b5a2b, 0x1a0d03), dk = lam(0x5b3a1a), bk = lam(0xc9a46b);
    const b = box(7, 8, 3.2, br); b.position.z = -1.6; g.add(b);
    const flap = box(7.2, 3, 3.4, dk); flap.position.set(0, 3, -1.6); g.add(flap);
    const pocket = box(5, 3, 1.2, dk); pocket.position.set(0, -1.6, -3.6); g.add(pocket);
    const buckle = box(1.2, 1.2, .4, bk); buckle.position.set(0, 1.6, -3.4); g.add(buckle);
    [-2.4, 2.4].forEach(x => { const st = box(1, 9, .4, dk); st.position.set(x, .5, .2); g.add(st); });
    const roll = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 7.4, 10), lam(0x4d7c0f)); roll.rotation.z = PI / 2; roll.position.set(0, 4.6, -1.6); g.add(roll);
  } else if (kind === 'jetpack') {
    const mt = lam(0x9ca3af, 0x111827), dk = lam(0x374151), acc = bas(0xa78bfa);
    [-1.9, 1.9].forEach(x => { const c = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 8, 12), mt); c.position.set(x, 0, -2); g.add(c); const cap = new T.Mesh(new T.SphereGeometry(1.7, 12, 8, 0, PI * 2, 0, PI / 2), mt); cap.position.set(x, 4, -2); g.add(cap); const n = new T.Mesh(new T.CylinderGeometry(1, 1.5, 1.6, 10), dk); n.position.set(x, -4.8, -2); g.add(n); });
    const strip = box(.6, 6, .3, acc); strip.position.set(0, 0, -3.6); g.add(strip);
    const fl = [], tx = TEX.glow('rgba(255,170,60,1)'), tx2 = TEX.glow('rgba(167,139,250,1)');
    [-1.9, 1.9].forEach(x => { for (let i = 0; i < 6; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: i % 2 ? tx : tx2, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); g.add(sp); fl.push({ sp, x, i }); } });
    up = t => fl.forEach(f => { const u = (t * 2 + f.i / 6) % 1; f.sp.position.set(f.x + Math.sin(t * 40 + f.i) * .2, -6 - u * 6, -2); const s = (1 - u) * 2.6 + .6; f.sp.scale.set(s, s, 1); f.sp.material.opacity = 1 - u; });
  } else if (kind === 'gitara') {
    const wd = lam(0xb45309, 0x1c0a00), dk = lam(0x1c1917), str = bas(0xe5e7eb);
    const gr = new T.Group(); gr.rotation.z = -.6; gr.position.z = -1.4; g.add(gr);
    const lo = box(7, 6, 1.6, wd); lo.position.y = -4; gr.add(lo); const hi = box(5.6, 4.4, 1.6, wd); hi.position.y = .6; gr.add(hi);
    const hole = new T.Mesh(new T.CircleGeometry(1.2, 14), dk); hole.position.set(0, -1.6, -.81); hole.rotation.y = PI; gr.add(hole);
    const neck = box(1.2, 10, 1, lam(0x78350f)); neck.position.y = 7.4; gr.add(neck); const head = box(1.8, 2.6, 1.1, dk); head.position.y = 13.4; gr.add(head);
    [-.3, 0, .3].forEach(x => { const s2 = box(.1, 17, .1, str); s2.position.set(x, 4.5, -.9); gr.add(s2); });
  } else if (kind === 'kolczan') {
    const lt = lam(0x92400e, 0x1c0a00), dk = lam(0x451a03);
    const q = new T.Group(); q.rotation.z = .5; q.position.z = -1.8; g.add(q);
    const c = new T.Mesh(new T.CylinderGeometry(1.8, 1.5, 11, 12), lt); q.add(c);
    [-3.5, 0, 3.5].forEach(y => { const r = new T.Mesh(new T.CylinderGeometry(1.85, 1.85, .6, 12), dk); r.position.y = y; q.add(r); });
    const cols = [0xf472b6, 0xa78bfa, 0x38bdf8, 0xfacc15, 0x4ade80];
    const arrows = cols.map((cc, i) => { const a = new T.Group(); a.position.set(Math.cos(i * 1.3) * .8, 5.5, Math.sin(i * 1.3) * .8); const sh = box(.3, 5, .3, lam(0xd6d3d1)); sh.position.y = 1.5; const f = box(.9, 1.6, .1, bas(cc)); f.position.y = 3.4; const f2 = f.clone(); f2.rotation.y = PI / 2; a.add(sh, f, f2); q.add(a); return a; });
    up = t => arrows.forEach((a, i) => a.rotation.z = Math.sin(t * Q4 * 2 + i) * .06);
  } else if (kind === 'miecz') {
    const bl = lam(0xc4b5fd, 0x4c1d95), ed = bas(0xede9fe), gd = lam(0x7c3aed), hd = lam(0x1e1b4b);
    const sw = new T.Group(); sw.rotation.z = .75; sw.position.z = -1.2; g.add(sw);
    const blade = box(1.8, 15, .6, bl); blade.position.y = 4; sw.add(blade);
    const edge = box(.5, 15, .7, ed); edge.position.set(.9, 4, 0); sw.add(edge);
    const tip = box(1.2, 1.2, .6, bl); tip.rotation.z = PI / 4; tip.position.y = 11.6; sw.add(tip);
    const guard = box(6, 1.2, 1.2, gd); guard.position.y = -4; sw.add(guard);
    const grip = box(1.1, 4, 1.1, hd); grip.position.y = -6.6; sw.add(grip);
    const gem = new T.Mesh(new T.OctahedronGeometry(.9), bas(0xf0abfc)); gem.position.set(0, -4, -.7); sw.add(gem);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: TEX.glow('rgba(196,181,253,1)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.position.set(0, 4, -.4); sw.add(glow);
    up = t => { const k = .5 + .5 * Math.sin(t * Q4 * 2); glow.scale.set(5 + k * 2, 17, 1); glow.material.opacity = .25 + k * .35; gem.rotation.y = t * Q4 * 2; };
  } else if (kind === 'skrzynia') {
    const wd = lam(0xa16207, 0x2a1500), dk = lam(0x713f12), mt = lam(0x9ca3af);
    const b = box(7, 5, 4, wd); b.position.z = -2.2; g.add(b);
    const lid = new T.Group(); lid.position.set(0, 2.5, -.2); g.add(lid);
    const lt = box(7.2, 2, 4.2, dk); lt.position.set(0, 1, -2); lid.add(lt);
    const lock = box(1.2, 1.6, .4, mt); lock.position.set(0, 2.6, -4.4); g.add(lock);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: TEX.glow('rgba(250,204,21,1)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.position.set(0, 3.2, -2.2); g.add(glow);
    up = t => { const o = Math.max(0, Math.sin(t * Q4 * 2)); lid.rotation.x = -o * .6; glow.scale.set(6 * o + .1, 3 * o + .1, 1); glow.material.opacity = o; };
  } else if (kind === 'parasol') {
    const pole = new T.Mesh(new T.CylinderGeometry(.2, .2, 16, 6), lam(0x334155)); pole.position.set(2.5, 6, -2.6); pole.rotation.z = -.15; g.add(pole);
    const cnv = canvas(64, 8), x = cnv.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#a855f7' : '#f0abfc'; x.fillRect(i * 8, 0, 8, 8); }
    const top = new T.Mesh(new T.ConeGeometry(8, 3, 8, 1, true), new T.MeshLambertMaterial({ map: nearest(new T.CanvasTexture(cnv)), side: T.DoubleSide })); top.position.set(3.7, 14.5, -2.6); top.rotation.z = -.15; g.add(top);
    up = t => { top.rotation.y = t * Q4; };
  } else if (kind === 'deskorolka') {
    const dk = new T.Group(); dk.position.z = -2.4; dk.rotation.z = .25; g.add(dk);
    const board = box(3.4, 13, .5, new T.MeshLambertMaterial({ map: (() => { const c = canvas(16, 64), x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#f472b6'); gr.addColorStop(1, '#7c3aed'); x.fillStyle = gr; x.fillRect(0, 0, 16, 64); x.fillStyle = '#fff'; x.font = 'bold 9px sans-serif'; x.save(); x.translate(11, 50); x.rotate(-PI / 2); x.fillText('VOID', 0, 0); x.restore(); return new T.CanvasTexture(c); })() }));
    board.position.z = -.3; dk.add(board);
    const wheels = []; [[1.3, 4.6], [-1.3, 4.6], [1.3, -4.6], [-1.3, -4.6]].forEach(([x2, y2]) => { const w = new T.Mesh(new T.CylinderGeometry(.7, .7, .7, 10), lam(0xfde047)); w.rotation.z = PI / 2; w.position.set(x2, y2, -1.1); dk.add(w); wheels.push(w); });
    up = t => wheels.forEach(w => w.rotation.x = t * Q4 * 4);
  } else if (kind === 'luk') {
    const bw = new T.Group(); bw.position.z = -1.6; bw.rotation.z = -.5; g.add(bw);
    const arc = new T.Mesh(new T.TorusGeometry(7, .45, 6, 24, PI * .9), lam(0x92400e, 0x1c0a00)); arc.rotation.z = PI / 2 + PI * .05; bw.add(arc);
    const str = box(.1, 13.6, .1, bas(0xf5f5f4)); str.position.x = .4; bw.add(str);
    const grip = box(1, 2, 1, lam(0x7c3aed)); grip.position.x = -7; bw.add(grip);
    const gem = new T.Mesh(new T.OctahedronGeometry(.7), bas(0xf0abfc)); gem.position.set(-7.6, 0, 0); bw.add(gem);
    up = t => gem.rotation.y = t * Q4 * 2;
  } else if (kind === 'tornister') {
    const cols = [0x60a5fa, 0xfacc15, 0xf472b6];
    const b = box(7, 8, 3.4, lam(cols[0], 0x0b1f4a)); b.position.z = -1.7; g.add(b);
    const fl = box(7.2, 3.4, 3.6, lam(cols[1])); fl.position.set(0, 2.6, -1.7); g.add(fl);
    const pk = box(5, 2.6, 1, lam(cols[2])); pk.position.set(0, -1.8, -3.8); g.add(pk);
    const tag = box(1.6, 1.6, .2, bas(0xffffff)); tag.position.set(2, -1.8, -4.35); g.add(tag);
    const key = new T.Group(); key.position.set(-2.6, 1, -3.6); g.add(key); const kc = new T.Mesh(new T.OctahedronGeometry(.8), lam(0xa855f7, 0x3b0764)); kc.position.y = -1.6; key.add(kc);
    up = t => { key.rotation.z = Math.sin(t * Q4 * 2) * .5; kc.rotation.y = t * Q4 * 2; };
  } else if (kind === 'boombox') {
    const b = box(9, 5, 3, lam(0x1f2937, 0x030712)); b.position.z = -1.8; g.add(b);
    const spk = [-2.6, 2.6].map(x2 => { const r = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, .4, 16), lam(0x111827)); r.rotation.x = PI / 2; r.position.set(x2, 0, -3.4); g.add(r); const c = new T.Mesh(new T.CylinderGeometry(.9, .9, .5, 14), lam(0xa855f7, 0x3b0764)); c.rotation.x = PI / 2; c.position.set(x2, 0, -3.5); g.add(c); return c; });
    const handle = new T.Mesh(new T.TorusGeometry(3, .3, 6, 16, PI), lam(0x9ca3af)); handle.position.set(0, 2.5, -1.8); g.add(handle);
    const notes = Array.from({ length: 4 }, (_, i) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: spriteTex(x => { x.fillStyle = ['#f0abfc', '#a78bfa', '#67e8f9', '#fde047'][i]; x.beginPath(); x.ellipse(11, 24, 6, 4.5, -.4, 0, PI * 2); x.fill(); x.fillRect(15, 4, 3, 20); x.fillRect(15, 4, 10, 4); }), transparent: true, depthWrite: false })); g.add(sp); return sp; });
    up = t => { const beat = Math.pow(Math.max(0, Math.sin(t * Q4 * 8)), 3); spk.forEach(c => c.scale.set(1 + beat * .25, 1, 1 + beat * .25)); notes.forEach((sp, i) => { const u = ((t + i) % 4) / 4; sp.position.set(Math.sin(i * 2 + u * 6) * 3, 3 + u * 8, -2.5 - u * 2); sp.scale.setScalar(2.2); sp.material.opacity = Math.sin(u * PI); }); };
  } else if (kind === 'tarcza') {
    const rim = lam(0x6b7280, 0x111827), face = lam(0x312e81, 0x0b0a2a), em = bas(0xa78bfa);
    const sh = new T.Group(); sh.position.z = -1.4; g.add(sh);
    const d = new T.Mesh(new T.CylinderGeometry(5.5, 5.5, 1, 24), face); d.rotation.x = PI / 2; sh.add(d);
    const r = new T.Mesh(new T.TorusGeometry(5.5, .6, 8, 28), rim); sh.add(r);
    const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, rr = i % 2 ? 1.4 : 3.4; i ? star.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : star.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const st = new T.Mesh(new T.ShapeGeometry(star), em); st.position.z = -.56; st.rotation.y = PI; sh.add(st);
    up = t => { st.material.color.setHSL(.72 + Math.sin(t * Q4 * 2) * .04, .9, .7); };
  }
  return { obj: g, update: up };
}

/* ---------------- aury (krąg pod stopami) ---------------- */
function auraTex(draw) { const c = canvas(128, 128), x = c.getContext('2d'); draw(x); const t = new T.CanvasTexture(c); return t; }
function flatPlane(tex, size, add) { const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending })); m.rotation.x = -PI / 2; m.position.y = .15; return m; }
function makeAura(kind) {
  const g = new T.Group(); let up = () => {};
  const spr = (tex, size) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(size, size, 1); g.add(s); return s; };
  if (kind === 'ogien') {
    const ring = flatPlane(auraTex(x => { const gr = x.createRadialGradient(64, 64, 30, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(255,120,30,.9)'); gr.addColorStop(.75, 'rgba(255,200,80,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }), 26, true); g.add(ring);
    const tx = TEX.glow('rgba(255,140,40,1)'), tx2 = TEX.glow('rgba(255,70,20,1)');
    const fl = Array.from({ length: 22 }, (_, i) => ({ s: spr(i % 2 ? tx : tx2, 2.4), a: i / 22 * PI * 2, ph: i * .37 }));
    up = t => { ring.rotation.z = t * Q4; fl.forEach(f => { const u = (t + f.ph) % 1; f.s.position.set(Math.cos(f.a + t * Q4) * 10, u * 5, Math.sin(f.a + t * Q4) * 10); f.s.material.opacity = 1 - u; const sc = 2.6 - u * 1.6; f.s.scale.set(sc, sc, 1); }); };
  } else if (kind === 'lod') {
    const ring = flatPlane(auraTex(x => { x.strokeStyle = 'rgba(165,243,252,.9)'; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 54, 0, PI * 2); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.arc(64, 64, 44, 0, PI * 2); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; x.beginPath(); x.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); x.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); x.stroke(); } }), 26, true); g.add(ring);
    const cm = new T.MeshLambertMaterial({ color: 0xa5f3fc, emissive: 0x0e7490, transparent: true, opacity: .85 });
    const cr = Array.from({ length: 8 }, (_, i) => { const m = new T.Mesh(new T.OctahedronGeometry(1.3), cm); m.scale.y = 2; g.add(m); return { m, a: i / 8 * PI * 2 }; });
    up = t => { ring.rotation.z = -t * Q4 * .5 * 2; cr.forEach((c, i) => { c.m.position.set(Math.cos(c.a + t * Q4) * 11, 2.6 + Math.sin(t * Q4 * 2 + i) * .8, Math.sin(c.a + t * Q4) * 11); c.m.rotation.y = t * Q4 * 2; }); };
  } else if (kind === 'runy') {
    const tx = auraTex(x => { x.strokeStyle = 'rgba(134,239,172,1)'; x.fillStyle = 'rgba(134,239,172,1)'; x.lineWidth = 2.5; x.beginPath(); x.arc(64, 64, 58, 0, PI * 2); x.stroke(); x.beginPath(); x.arc(64, 64, 46, 0, PI * 2); x.stroke();
      for (const off of [0, PI / 3]) { x.beginPath(); for (let i = 0; i <= 3; i++) { const a = off + i / 3 * PI * 2 - PI / 2; i ? x.lineTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46) : x.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); } x.stroke(); }
      x.font = 'bold 10px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; const r = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; x.save(); x.translate(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); x.rotate(a + PI / 2); x.fillText(r[i], 0, 0); x.restore(); } });
    const ring = flatPlane(tx, 28, true); g.add(ring); const ring2 = flatPlane(tx, 16, true); ring2.position.y = .3; g.add(ring2);
    up = t => { ring.rotation.z = t * Q4 * .5 * 2 / 2; ring2.rotation.z = -t * Q4; ring.material.opacity = .7 + .3 * Math.sin(t * Q4 * 4); };
  } else if (kind === 'pustka') {
    const disc = flatPlane(auraTex(x => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(30,10,60,.95)'); gr.addColorStop(.8, 'rgba(124,58,237,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      x.strokeStyle = 'rgba(196,181,253,.7)'; x.lineWidth = 2; for (let k = 0; k < 4; k++) { x.beginPath(); for (let i = 0; i < 60; i++) { const a = k / 4 * PI * 2 + i * .09, r = 8 + i * .9; i ? x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r) : x.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.stroke(); } }), 26, false); g.add(disc);
    const tx = TEX.glow('rgba(196,181,253,1)');
    const ps = Array.from({ length: 16 }, (_, i) => ({ s: spr(tx, 1.4), a: i / 16 * PI * 2, ph: i / 16 }));
    up = t => { disc.rotation.z = t * Q4 * 2; ps.forEach(p => { const u = (t / 2 + p.ph) % 1, r = 14 * (1 - u); p.s.position.set(Math.cos(p.a + u * 4) * r, .6 + u * 1.5, Math.sin(p.a + u * 4) * r); p.s.material.opacity = Math.sin(u * PI); }); };
  } else if (kind === 'kwiaty') {
    const cols = [0xf472b6, 0xfacc15, 0xffffff, 0xa78bfa, 0xfb7185];
    const fl = Array.from({ length: 12 }, (_, i) => { const f = new T.Group(); const a = i / 12 * PI * 2; f.position.set(Math.cos(a) * 10, 0, Math.sin(a) * 10); const st = box(.3, 2.4, .3, lam(0x16a34a)); st.position.y = 1.2; f.add(st); const pm = bas(cols[i % cols.length]); for (let k = 0; k < 4; k++) { const p = box(1, .3, .6, pm); p.position.set(Math.cos(k * Q4) * .6, 2.5, Math.sin(k * Q4) * .6); p.rotation.y = -k * Q4; f.add(p); } const c = box(.6, .4, .6, bas(0xfde047)); c.position.y = 2.6; f.add(c); g.add(f); return f; });
    const grass = flatPlane(auraTex(x => { const gr = x.createRadialGradient(64, 64, 36, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.6, 'rgba(74,222,128,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }), 26, false); g.add(grass);
    up = t => fl.forEach((f, i) => { f.rotation.z = Math.sin(t * Q4 * 2 + i) * .12; f.scale.setScalar(1 + .08 * Math.sin(t * Q4 * 4 + i)); });
  } else if (kind === 'serca' || kind === 'gwiazdy' || kind === 'nuty' || kind === 'liscie') {
    // orbita kształtów wokół stóp + delikatny krąg
    const col = { serca: '#fb7185', gwiazdy: '#fde047', nuty: '#c4b5fd', liscie: '#4ade80' }[kind];
    const ring = flatPlane(auraTex(x => { const gr = x.createRadialGradient(64, 64, 40, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.7, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = .55; x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }), 26, true); g.add(ring);
    const shape = spriteTex(x => { x.fillStyle = col; x.beginPath();
      if (kind === 'serca') { x.moveTo(16, 27); x.bezierCurveTo(2, 17, 4, 4, 16, 11); x.bezierCurveTo(28, 4, 30, 17, 16, 27); }
      else if (kind === 'gwiazdy') { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, r = i % 2 ? 5 : 13; i ? x.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r) : x.moveTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); } }
      else if (kind === 'nuty') { x.ellipse(11, 24, 6, 4.5, -.4, 0, PI * 2); x.fill(); x.beginPath(); x.rect(15, 4, 3, 20); x.rect(15, 4, 10, 4); }
      else { x.ellipse(16, 16, 6, 12, .7, 0, PI * 2); x.fill(); x.strokeStyle = '#166534'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(8, 25); x.lineTo(24, 7); x.stroke(); return; }
      x.fill(); });
    const ps = Array.from({ length: 10 }, (_, i) => { const s2 = new T.Sprite(new T.SpriteMaterial({ map: shape, transparent: true, depthWrite: false })); s2.scale.setScalar(2.4); g.add(s2); return { s: s2, a: i / 10 * PI * 2, ph: i * .4 }; });
    up = t => { ring.rotation.z = t * Q4; ps.forEach((p2, i) => { const a = p2.a + t * Q4; p2.s.position.set(Math.cos(a) * 10, 1.5 + Math.sin(t * Q4 * 2 + p2.ph) * 1.2 + (i % 2) * 1.5, Math.sin(a) * 10); if (kind === 'liscie') p2.s.material.rotation = t * Q4 * 2 + i; }); };
  } else if (kind === 'woda') {
    const rings = Array.from({ length: 3 }, (_, i) => { const r = flatPlane(auraTex(x => { x.strokeStyle = 'rgba(125,211,252,1)'; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 58, 0, PI * 2); x.stroke(); }), 28, true); g.add(r); return r; });
    const pool = flatPlane(auraTex(x => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 62); gr.addColorStop(0, 'rgba(56,189,248,.5)'); gr.addColorStop(1, 'rgba(56,189,248,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }), 26, true); g.add(pool);
    const drops = Array.from({ length: 10 }, (_, i) => { const d = new T.Mesh(new T.SphereGeometry(.4, 6, 5), new T.MeshLambertMaterial({ color: 0x7dd3fc, emissive: 0x0c4a6e, transparent: true, opacity: .9 })); g.add(d); return d; });
    up = t => { rings.forEach((r, i) => { const u = ((t / 2 + i / 3) % 1); r.scale.setScalar(.2 + u * .9); r.material.opacity = 1 - u; }); drops.forEach((d, i) => { const u = ((t + i * .4) % 2) / 2, a = i * 2.4; const rr = 4 + u * 6; d.position.set(Math.cos(a) * rr, Math.sin(u * PI) * 4, Math.sin(a) * rr); }); };
  } else if (kind === 'roza') {
    const ring = flatPlane(auraTex(x => { x.strokeStyle = 'rgba(249,168,212,.95)'; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 54, 0, PI * 2); x.stroke(); x.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; x.beginPath(); x.arc(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34, 16, 0, PI * 2); x.stroke(); } }), 26, true); g.add(ring);
    const cm = new T.MeshLambertMaterial({ color: 0xf9a8d4, emissive: 0x9d174d, transparent: true, opacity: .9 });
    const cr = Array.from({ length: 6 }, (_, i) => { const m = new T.Mesh(new T.OctahedronGeometry(1.4), cm); m.scale.y = 2.2; g.add(m); return { m, a: i / 6 * PI * 2 }; });
    up = t => { ring.rotation.z = -t * Q4; cr.forEach((c, i) => { c.m.position.set(Math.cos(c.a + t * Q4) * 11, 3 + Math.sin(t * Q4 * 2 + i) * .9, Math.sin(c.a + t * Q4) * 11); c.m.rotation.y = t * Q4 * 2; }); };
  } else if (kind === 'prad') {
    const ring = flatPlane(auraTex(x => { x.strokeStyle = 'rgba(125,211,252,1)'; x.shadowColor = '#7dd3fc'; x.shadowBlur = 8; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 52, 0, PI * 2); x.stroke(); }), 26, true); g.add(ring);
    const lm = new T.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, blending: T.AdditiveBlending });
    const bolts = Array.from({ length: 7 }, () => { const grp = new T.Group(); const segs = Array.from({ length: 4 }, () => { const b = box(.25, 1.6, .25, lm); grp.add(b); return b; }); g.add(grp); return { grp, segs }; });
    up = t => { const k = Math.floor(t * 12); ring.material.opacity = .6 + .4 * HSH(k, 1, 9); bolts.forEach((b, i) => { const vis = HSH(k, i, 2) < .55; b.grp.visible = vis; if (!vis) return; const a = HSH(k, i, 3) * PI * 2; let px = Math.cos(a) * 11, py = 0, pz = Math.sin(a) * 11; b.segs.forEach((s2, j) => { const nx = px + (HSH(k, i * 7 + j, 4) - .5) * 2.4, ny = py + 1.5, nz = pz + (HSH(k, i * 7 + j, 5) - .5) * 2.4; s2.position.set((px + nx) / 2, (py + ny) / 2, (pz + nz) / 2); s2.lookAt(nx, ny, nz); s2.rotateX(PI / 2); px = nx; py = ny; pz = nz; }); }); };
  }
  return { obj: g, update: up };
}

/* ---------------- ślady (efekty za plecami: płyną od stóp do tyłu) ---------------- */
function makeTrail(kind, g, sprite) {
  const N = 34, parts = [];
  const cfg = {
    slad_ogien: () => { const a = TEX.glow('rgba(255,150,40,1)'), b = TEX.glow('rgba(255,60,20,1)'); return i => sprite(i % 2 ? a : b, true, 3); },
    slad_tecza: () => { const cols = ['rgba(248,113,113,1)', 'rgba(251,146,60,1)', 'rgba(250,204,21,1)', 'rgba(74,222,128,1)', 'rgba(56,189,248,1)', 'rgba(167,139,250,1)'].map(c => TEX.glow(c)); return i => sprite(cols[i % cols.length], true, 2.4); },
    slad_gwiazdy: () => { const st = spriteTex(x => { x.fillStyle = '#fde68a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, r = i % 2 ? 5 : 13; i ? x.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r) : x.moveTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); } x.fill(); }); return () => sprite(st, true, 2); },
    slad_platki: () => { const tx = spriteTex(x => { x.fillStyle = '#fbcfe8'; x.beginPath(); x.ellipse(16, 16, 6, 11, .6, 0, PI * 2); x.fill(); }); return () => sprite(tx, false, 1.6); },
    slad_serca: () => { const tx = spriteTex(x => { x.fillStyle = '#fb7185'; x.beginPath(); x.moveTo(16, 27); x.bezierCurveTo(2, 17, 4, 4, 16, 11); x.bezierCurveTo(28, 4, 30, 17, 16, 27); x.fill(); }); return () => sprite(tx, false, 2); },
    slad_snieg: () => { const tx = spriteTex(x => { x.strokeStyle = '#f0f9ff'; x.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const a = i / 3 * PI; x.beginPath(); x.moveTo(16 - Math.cos(a) * 12, 16 - Math.sin(a) * 12); x.lineTo(16 + Math.cos(a) * 12, 16 + Math.sin(a) * 12); x.stroke(); } }); return () => sprite(tx, false, 1.8); },
    slad_nuty: () => { const cols = ['#c4b5fd', '#f0abfc', '#67e8f9']; const txs = cols.map(c => spriteTex(x => { x.fillStyle = c; x.beginPath(); x.ellipse(11, 24, 6, 4.5, -.4, 0, PI * 2); x.fill(); x.fillRect(15, 4, 3, 20); x.fillRect(15, 4, 10, 4); })); return i => sprite(txs[i % 3], false, 2); },
    slad_kostki: () => { const cols = ['#a78bfa', '#f472b6', '#38bdf8', '#facc15']; const txs = cols.map(c => spriteTex(x => { x.fillStyle = c; x.fillRect(8, 8, 16, 16); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(8, 8, 16, 4); })); return i => sprite(txs[i % 4], false, 1.8); },
    slad_babelki: () => { const tx = spriteTex(x => { x.strokeStyle = 'rgba(186,230,253,.95)'; x.lineWidth = 2; x.beginPath(); x.arc(16, 16, 10, 0, PI * 2); x.stroke(); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(10, 9, 4, 3); }); return () => sprite(tx, false, 2); },
    slad_dym: () => { const tx = spriteTex(x => { const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(148,163,184,.8)'); gr.addColorStop(1, 'rgba(148,163,184,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); }); return () => sprite(tx, false, 4); }
  }[kind]();
  for (let i = 0; i < N; i++) parts.push({ s: cfg(i), ph: i / N, side: i % 2 ? 1 : -1, j: HSH(i, 3, 7) });
  return { obj: g, update(t) {
    parts.forEach((p, i) => {
      const u = (t / 2 + p.ph) % 1; // 2 s na przelot – pętla 4 s się zgadza
      const z = -3 - u * 26, y = 1 + u * (kind === 'slad_dym' ? 8 : 3) + Math.sin(u * 9 + p.j * 6) * .6;
      const x = p.side * 1.6 + Math.sin(u * 7 + p.j * 6) * (1 + u * 2);
      p.s.position.set(x, y, z);
      p.s.material.opacity = Math.min(1, (1 - u) * 1.6) * (u < .04 ? u * 25 : 1);
      const sc = kind === 'slad_dym' ? 2 + u * 6 : (1 - u * .6) * (kind === 'slad_ogien' ? 3.2 : 2.2);
      p.s.scale.set(sc, sc, 1);
      if (kind === 'slad_platki' || kind === 'slad_gwiazdy') p.s.material.rotation = t * Q4 * 2 + i;
    });
  } };
}
/* ---------------- efekty zabójstwa (kosmetyk „kill”) ----------------
   Ta sama kolejność cząsteczek co w grze (KillFx.java): podgląd odgrywa efekt co 3 s, jakby postać została pokonana. */
const KILL_NAMES = [['czarna_dziura', 'Czarna dziura'], ['zapadnia', 'Zapadnia'], ['wniebowstapienie', 'Wniebowstąpienie'], ['porazenie', 'Porażenie'], ['krysztal', 'Kryształ'], ['smok', 'Smok porywa'], ['piksele', 'Rozpad na piksele'], ['meteoryt', 'Meteoryt'], ['duchy', 'Duchy porywają'], ['zamrozenie', 'Zamrożenie'], ['portal_endu', 'Portal Endu'], ['nagrobek', 'Nagrobek'], ['gwiezdny', 'Gwiezdny wybuch'], ['pustka', 'Pustka'], ['duch', 'Duch wojownika'], ['piorun', 'Piorun'], ['totem', 'Totem'], ['serca', 'Rozbite serce'], ['oko', 'Smocze Oko'], ['platki', 'Płatki wiśni'], ['plomien', 'Płomień dusz'], ['fajerwerk', 'Fajerwerk'], ['lod', 'Lodowy wybuch'], ['runy', 'Runy']];
const PT = { // czas życia (ticki), opór, grawitacja (bloki/tick²), rozmiar (px), addytywnie, rysunek 8×8
  end_rod: [50, .91, .0025, 2.2, 1, '#ffffff', '#e9d5ff'], firework: [26, .91, .004, 1.8, 1, '#fffbe8', '#fde68a'],
  reverse_portal: [36, .96, 0, 1.8, 1, '#c084fc', '#7e22ce'], portal: [30, .88, 0, 1.8, 1, '#d8b4fe', '#9333ea'],
  squid_ink: [20, .88, 0, 2.6, 0, '#0b0b10', '#1f1f2b'], soul: [32, .96, -.002, 2.6, 1, '#a5f3fc', '#22d3ee'],
  sculk_soul: [32, .96, -.002, 2.6, 1, '#5eead4', '#0d9488'], electric_spark: [9, 1, 0, 1.6, 1, '#e0f2fe', '#7dd3fc'],
  crit: [14, .7, .02, 1.6, 0, '#f5e6c8', '#c9a86b'], totem: [40, .93, .02, 1.8, 1, '#bef264', '#facc15'],
  heart: [16, .86, 0, 3, 0, 'heart'], witch: [22, .96, -.002, 1.8, 1, '#e879f9', '#a21caf'],
  cherry: [60, .98, .003, 2.2, 0, '#fbcfe8', '#f472b6'], soul_fire: [22, .96, -.001, 2.4, 1, '#a5f3fc', '#06b6d4'],
  snowflake: [40, .95, .003, 2, 0, 'flake'],
  large_smoke: [30, .96, -.004, 3.2, 0, '#6b6b78', '#3f3f4a'], cloud: [20, .9, -.002, 3, 0, '#f4f4f5', '#d4d4d8'],
  flame: [18, .96, -.002, 2, 1, '#fde047', '#f97316'], lava: [30, .98, .02, 2, 1, '#fb923c', '#dc2626'],
  explosion_emitter: [14, .9, 0, 9, 0, '#f5f5f5', '#a3a3a3'], falling_obsidian_tear: [40, .98, .01, 1.6, 1, '#c084fc', '#6b21a8'],
  poof: [16, .9, -.002, 2.6, 0, '#e5e5e5', '#a3a3a3'], item_snowball: [20, .98, .03, 1.6, 0, '#ffffff', '#e0f2fe'],
  dust: [26, .96, 0, 2, 0, '#ffffff', '#ffffff'],
 enchant: [22, 1, 0, 2, 1, '#e9d5ff', '#a78bfa', 'glyph']
};
const PTX = {};
let KSC = 1; // w miniaturach cząsteczki są większe, żeby było je widać
function ptex(type) {
  if (PTX[type]) return PTX[type];
  const d = PT[type], c = canvas(8, 8), x = c.getContext('2d');
  if (d[5] === 'heart') { x.fillStyle = '#ef4444'; [[1, 1, 2, 1], [5, 1, 2, 1], [0, 2, 8, 2], [1, 4, 6, 1], [2, 5, 4, 1], [3, 6, 2, 1]].forEach(r => x.fillRect(...r)); x.fillStyle = '#fca5a5'; x.fillRect(1, 2, 1, 1); }
  else if (d[5] === 'flake') { x.fillStyle = '#f0f9ff'; x.fillRect(3, 0, 2, 8); x.fillRect(0, 3, 8, 2); x.fillRect(1, 1, 1, 1); x.fillRect(6, 1, 1, 1); x.fillRect(1, 6, 1, 1); x.fillRect(6, 6, 1, 1); }
  else if (d[7] === 'glyph') { x.fillStyle = d[5]; [[1, 1, 1, 5], [1, 1, 4, 1], [4, 1, 1, 3], [2, 3, 3, 1], [5, 5, 2, 1]].forEach(r => x.fillRect(...r)); }
  else { x.globalAlpha = .35; x.fillStyle = d[6]; x.fillRect(1, 1, 6, 6); x.globalAlpha = .8; x.fillRect(2, 2, 4, 4); x.globalAlpha = 1; x.fillStyle = d[5]; x.fillRect(3, 2, 2, 4); x.fillRect(2, 3, 4, 2); }
  const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter;
  return (PTX[type] = t);
}
const KILL_ANIM = { czarna_dziura: 84, zapadnia: 70, wniebowstapienie: 80, porazenie: 52, krysztal: 64, smok: 90, piksele: 60, meteoryt: 64, duchy: 84, zamrozenie: 66, portal_endu: 76, nagrobek: 90 };
function makeKill(id) {
  const g = new T.Group(), pool = [], live = [];
  const LIFE = KILL_ANIM[id] || 40, CYC = LIFE + 20, HS = .6; // w podglądzie niżej niż w grze, żeby zmieściło się w kadrze
  const body = { lay: 0, x: 0, y: 0, spin: 0, jit: 0, on: true }; let S0 = null, bolt = null;
  // rekwizyty podglądu (w grze: bloki, stwory i stojaki z gry)
  const props = {};
  const glowMat = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  if (id === 'krysztal') props.cry = [0, 1, 2, 3, 4, 5].map(k => { const m = new T.Mesh(new T.OctahedronGeometry(4 + (k % 3), 0), new T.MeshLambertMaterial({ color: 0xa855f7, emissive: 0x4c1d95, transparent: true, opacity: .9 })); m.scale.y = 1.8; m.rotation.z = (k - 2.5) * .25; m.visible = false; g.add(m); return m; });
  if (id === 'zamrozenie') props.ice = [0, 1, 2, 3, 4].map(k => { const m = new T.Mesh(new T.BoxGeometry(10, 10, 10), new T.MeshLambertMaterial({ color: k % 2 ? 0xbfe4ff : 0x8ec8f5, emissive: 0x1e3a5f, transparent: true, opacity: .72 })); m.visible = false; g.add(m); return m; });
  if (id === 'nagrobek') { const t0 = new T.Group(), st = new T.Mesh(new T.BoxGeometry(9, 12, 3), new T.MeshLambertMaterial({ color: 0x6b7a63 })); st.position.y = 6; t0.add(st); const top = new T.Mesh(new T.CylinderGeometry(4.5, 4.5, 3, 16, 1, false, 0, PI), new T.MeshLambertMaterial({ color: 0x6b7a63 })); top.rotation.set(PI / 2, 0, PI / 2); top.position.y = 12; t0.add(top);
    const c = canvas(256, 40), x2 = c.getContext('2d'); x2.fillStyle = 'rgba(0,0,0,.45)'; x2.fillRect(0, 0, 256, 40); x2.fillStyle = '#fff'; x2.font = 'bold 22px monospace'; x2.textAlign = 'center'; x2.fillText('R.I.P. ' + (KSC > 1 ? 'Gracz' : String((typeof INIT !== 'undefined' && INIT.name) || 'Gracz').slice(0, 16)), 128, 28);
    const lab = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); lab.scale.set(26, 4, 1); lab.position.y = 24; t0.add(lab); t0.visible = false; g.add(t0); props.tomb = t0; }
  if (id === 'meteoryt') { const m = new T.Mesh(new T.IcosahedronGeometry(5, 0), new T.MeshLambertMaterial({ color: 0xf97316, emissive: 0xb45309 })); m.visible = false; g.add(m); props.meteor = m; }
  if (id === 'portal_endu') { const d = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0x050308 })); d.rotation.x = -PI / 2; d.position.y = .4; d.visible = false; g.add(d); props.disc = d; }
  if (id === 'duchy') props.vex = [0, 1, 2].map(() => { const v = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(3, 4, 2), glowMat(0xbfdbfe, .85)); v.add(b); const h = new T.Mesh(new T.BoxGeometry(3.2, 3.2, 3.2), glowMat(0xe0f2fe, .9)); h.position.y = 3.6; v.add(h); [-1, 1].forEach(s => { const w = new T.Mesh(new T.PlaneGeometry(4, 3), new T.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false })); w.position.set(s * 2.6, 1.6, -1); w.rotation.y = s * .5; v.add(w); }); v.visible = false; g.add(v); return v; });
  if (id === 'smok') { const p = new T.Group(), mat = new T.MeshLambertMaterial({ color: 0x3b3f8f, emissive: 0x111433 }); const b = new T.Mesh(new T.BoxGeometry(8, 4, 22), mat); p.add(b); const h = new T.Mesh(new T.BoxGeometry(7, 4, 6), mat); h.position.z = 13; p.add(h); const e = new T.Mesh(new T.BoxGeometry(7.2, 1, 1), new T.MeshBasicMaterial({ color: 0x86efac })); e.position.set(0, 1, 16); p.add(e);
    props.wings = [-1, 1].map(s => { const w = new T.Mesh(new T.BoxGeometry(22, 1, 12), mat); w.geometry.translate(s * 11, 0, 0); w.position.x = s * 4; p.add(w); return [w, s]; }); p.visible = false; g.add(p); props.phantom = p; }

  let simTick = -1, rs = 7;
  const PEAK = { krysztal: 38, smok: 44, piksele: 36, meteoryt: 24, duchy: 56, zamrozenie: 36, portal_endu: 34, nagrobek: 40, czarna_dziura: 52, zapadnia: 32, wniebowstapienie: 46, porazenie: 12, gwiezdny: 5, pustka: 15, duch: 14, piorun: 7, totem: 8, serca: 4, oko: 6, platki: 8, plomien: 18, fajerwerk: 13, lod: 6, runy: 10 }, OFF = 20 + 18 - (PEAK[id] ?? 8), ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647, rn = () => R() * 2 - 1;
  const dir = () => { const u = rn(), an = R() * PI * 2, s = Math.sqrt(1 - u * u); return [s * Math.cos(an), u, s * Math.sin(an)]; };
  const emit = (type, x, y, z, vx, vy, vz) => {
    if (live.length > 420) return;
    let s = pool.pop();
    if (!s) { s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })); g.add(s); }
    s.material.color.setHex(0xffffff);
    const d = PT[type]; s.material.map = ptex(type); s.material.blending = d[4] ? T.AdditiveBlending : T.NormalBlending; s.material.needsUpdate = true; s.visible = true;
    live.push({ s, type, x, y, z, vx, vy, vz, age: 0, life: d[0] * (.7 + R() * .5), sx: x, sy: y, sz: z });
  };
  const emitDust = (rgb, x, y, z) => { emit('dust', x, y, z, 0, 0, 0); const p = live[live.length - 1]; if (p) p.s.material.color.setHex(rgb); };
  const play = t => { // t: tick efektu 0–40 (jak w grze)
    const x = 0, y = 0, z = 0;
    switch (id) {
      case 'krysztal': { const P = [[.2, .25, -.35], [.9, .3, .4], [1.5, .25, -.3], [.5, .55, .1], [1.2, .6, -.05], [.9, .2, -.5]], W = [10, 14, 18, 22, 26, 30];
        W.forEach((w, k) => { if (t === w) { const c = props.cry[k]; c.visible = true; c.position.set(P[k][0] * 16, P[k][1] * 16, P[k][2] * 16); for (let i = 0; i < 8; i++) emitDust(0xB583F5, P[k][0] + rn() * .3, P[k][1] + rn() * .3, P[k][2] + rn() * .3); } });
        if (t > 10 && t < 44 && t % 2 === 0) emit('witch', .9 + rn() * .9, .4 + R() * .6, rn() * .9, 0, .01, 0);
        if (t === 44) { body.on = false; props.cry.forEach(c => c.visible = false); for (let i = 0; i < 70; i++) { const v = dir(); emitDust(i % 2 ? 0x7E22CE : 0xD8B4FE, .9 + v[0] * .3, .5 + v[1] * .3, v[2] * .3); emit(i % 3 ? 'crit' : 'end_rod', .9, .5, 0, v[0] * .35, Math.abs(v[1]) * .35, v[2] * .35); } } break; }
      case 'smok': { const ph = props.phantom; if (t === 6) ph.visible = true;
        if (t >= 6) { const u = ease((t - 6) / 26), w = ease((t - 36) / 44), HZ = .35; const px = (-18 * (1 - u) + 22 * w) * HZ, py = (14 * (1 - u) * HS + 1.9 + 12 * w * HS - Math.sin(u * PI) * 1.2), pz = 0;
          ph.position.set(px * 16, py * 16, pz); ph.rotation.y = PI / 2; if (t >= 34) { body.x = px; body.y = py - 1.7; } if (t % 2 === 0) emit('large_smoke', px, py, pz, 0, 0, 0); }
        if (t === 34) for (let i = 0; i < 20; i++) emit('cloud', rn() * .8, .3, rn() * .8, rn() * .1, .1, rn() * .1); break; }
      case 'piksele': { body.jit = t > 14 && t < 30 && t % 2 === 0 ? rn() * 6 : 0; if (t === 30) body.on = false;
        if (t >= 30 && t < 50) { const cols = [0x9333EA, 0xC084FC, 0x1E1B4B, 0xF5F3FF, 0x6D28D9], k = (t - 30) / 20; for (let i = 0; i < 14; i++) { const l = R() * 1.8; emitDust(cols[Math.floor(R() * cols.length)], l + rn() * .25, .25 + rn() * .2 + k * 2.2 * R(), rn() * .25); } }
        if (t === 30) for (let i = 0; i < 20; i++) emit('end_rod', R() * 1.8, .3, 0, 0, .06, 0); break; }
      case 'meteoryt': { const m = props.meteor, sx = 9 * .35, sy = 22 * HS, sz = -6 * .35;
        if (t < 20) { const u = t / 20, mx = sx * (1 - u), my = sy * (1 - u), mz = sz * (1 - u); m.visible = true; m.position.set(mx * 16, my * 16, mz * 16); for (let i = 0; i < 6; i++) emit(i % 2 ? 'lava' : 'flame', mx + rn() * .5, my + rn() * .5, mz + rn() * .5, 0, 0, 0); for (let i = 0; i < 3; i++) emit('large_smoke', mx + rn() * .3, my + .6, mz + rn() * .3, 0, .02, 0); }
        if (t === 20) { m.visible = false; for (let i = 0; i < 10; i++) emit('explosion_emitter', rn() * .8, .5 + R() * .6, rn() * .8, 0, 0, 0); for (let i = 0; i < 40; i++) { const v = dir(); emit(i % 2 ? 'lava' : 'flame', 0, .4, 0, v[0] * .4, Math.abs(v[1]) * .5, v[2] * .4); } }
        if (t >= 20 && t < 50) { const u = (t - 20) / 30; body.y = Math.sin(u * PI) * 3.2 * HS; body.spin += 20; if (t % 2 === 0) emit('large_smoke', rn() * .8, .2, rn() * .8, 0, .05, 0); }
        if (t === 50) { body.on = false; for (let i = 0; i < 24; i++) emit('large_smoke', rn() * .6, .4, rn() * .6, rn() * .05, .08, rn() * .05); } break; }
      case 'duchy': { if (t === 8) props.vex.forEach(v => v.visible = true);
        const lift = ease((t - 30) / 44); body.spin += 2 + lift * 10; body.y = lift * 5 * HS;
        props.vex.forEach((v, k) => { const come = ease((t - 8) / 20), an = k / 3 * PI * 2 + t * .12, r = 3 - come * 2.2; v.position.set(Math.cos(an) * r * 16, (body.y + .9 + (1 - come) * 2 * HS + Math.sin(t * .3 + k) * .1) * 16, Math.sin(an) * r * 16); v.rotation.y = -an; });
        if (t > 8 && t < 76) emit('soul', rn() * .6, body.y + .3, rn() * .6, 0, .03, 0);
        if (t === 76) { body.on = false; props.vex.forEach(v => v.visible = false); for (let i = 0; i < 30; i++) { const v = dir(); emit('soul', 0, body.y + .6, 0, v[0] * .2, v[1] * .2, v[2] * .2); } } break; }
      case 'zamrozenie': { const W = [12, 15, 18, 21, 24], A = [.1, .5, .9, 1.3, 1.7];
        W.forEach((w, k) => { if (t === w) { const c = props.ice[k]; c.visible = true; c.position.set(A[k] * 16, .3 * 16, 0); for (let i = 0; i < 10; i++) emit('snowflake', A[k] + rn() * .4, .4, rn() * .4, rn() * .05, .05, rn() * .05); } });
        if (t > 24 && t < 48 && t % 3 === 0) emit('end_rod', .9 + rn() * .9, .5 + rn() * .3, rn() * .9, 0, 0, 0);
        if (t === 48) { body.on = false; props.ice.forEach(c => c.visible = false); for (let i = 0; i < 60; i++) { const v = dir(); emit(i % 2 ? 'item_snowball' : 'snowflake', .9, .4, 0, v[0] * .4, Math.abs(v[1]) * .4, v[2] * .4); } } break; }
      case 'portal_endu': { const d = props.disc;
        if (t >= 8 && t < 66) { const r = .3 + ease((t - 8) / 16) * 1.4; d.visible = true; d.scale.setScalar(r * 16); for (let i = 0; i < 4; i++) { const an = R() * PI * 2, rr = Math.sqrt(R()) * r; emit('end_rod', Math.cos(an) * rr, .06, Math.sin(an) * rr, 0, 0, 0); } for (let i = 0; i < 8; i++) { const an = t * .25 + i / 8 * PI * 2; emit('falling_obsidian_tear', Math.cos(an) * r, .1, Math.sin(an) * r, 0, 0, 0); } } else d.visible = false;
        body.y = -ease((t - 26) / 24) * 2.4; if (t === 50) body.on = false;
        if (t >= 50 && t < 66) for (let i = 0; i < 8; i++) emit('end_rod', rn() * .2, R() * 8 * HS, rn() * .2, 0, .1, 0); break; }
      case 'nagrobek': { const s = props.tomb;
        if (t === 22) { body.on = false; for (let i = 0; i < 20; i++) emit('poof', rn() * .5, .3, rn() * .5, rn() * .05, .05, rn() * .05); }
        if (t >= 24 && t < 84) { s.visible = true; s.position.y = (-(1 - ease((t - 24) / 10)) * .6) * 16; } else s.visible = false;
        if (t > 24 && t < 80 && t % 6 === 0) emit('soul', rn() * .3, .9, rn() * .3, 0, .02, 0);
        if (t === 84) for (let i = 0; i < 16; i++) emit('poof', rn() * .4, .4, rn() * .4, 0, .05, 0); break; }
      case 'czarna_dziura': { const hy = y + 4.2 * HS; if (t >= 14 && t < 74) { const r = .3 + ease((t - 14) / 20) * 1.3; for (let i = 0; i < 10; i++) { const an = t * .35 + i / 10 * PI * 2; emit('reverse_portal', x + Math.cos(an) * r, hy + Math.sin(an * 2) * .06, z + Math.sin(an) * r, -Math.cos(an) * .02, 0, -Math.sin(an) * .02); } for (let i = 0; i < 6; i++) { const an = -t * .5 + i / 6 * PI * 2; emit('end_rod', x + Math.cos(an) * r * 1.35, hy, z + Math.sin(an) * r * 1.35, 0, 0, 0); } for (let i = 0; i < 3; i++) emit('squid_ink', x + rn() * r * .45, hy + rn() * .2, z + rn() * r * .45, 0, 0, 0); }
        const lift = ease((t - 30) / 40); body.spin += 4 + lift * 30; body.y = lift * 3.7 * HS; if (t >= 30 && t < 70) for (let i = 0; i < 3; i++) emit('portal', x + rn() * .5, body.y + .3, z + rn() * .5, rn() * .1, .25 * HS, rn() * .1);
        if (t === 70) { body.on = false; for (let i = 0; i < 50; i++) { const v = dir(); emit(i % 3 === 0 ? 'end_rod' : 'reverse_portal', x, hy, z, v[0] * .3, v[1] * .3, v[2] * .3); } } break; }
      case 'zapadnia': { if (t >= 8 && t < 62) { const r = .4 + ease((t - 8) / 14) * 1.1; for (let i = 0; i < 12; i++) { const an = t * .3 + i / 12 * PI * 2; emit(i % 2 ? 'portal' : 'witch', x + Math.cos(an) * r, y + .05, z + Math.sin(an) * r, 0, .02, 0); } emit('squid_ink', x + rn() * .6, y + .05, z + rn() * .6, 0, 0, 0); }
        const sink = ease((t - 24) / 34); body.spin += sink * 12; body.y = -sink * 2.2; if (t === 60) { body.on = false; for (let i = 0; i < 30; i++) emit('reverse_portal', x + rn() * .8, y + .1, z + rn() * .8, 0, .25 + R() * .2, 0); } break; }
      case 'wniebowstapienie': { if (t >= 16 && t < 72) for (let i = 0; i < 4; i++) { const an = R() * PI * 2, r = R() * .7; emit('end_rod', x + Math.cos(an) * r, y + R() * 7 * HS, z + Math.sin(an) * r, 0, .02, 0); }
        const up = ease((t - 24) / 48); body.spin += 1.5 + up * 3; body.y = up * 5 * HS; if (t % 4 === 0 && t > 24 && t < 72) emit('firework', x + rn() * .4, body.y + .4, z + rn() * .4, 0, -.05, 0);
        if (t === 72) { body.on = false; for (let i = 0; i < 46; i++) { const v = dir(); emit('end_rod', x, y + 5.3 * HS, z, v[0] * .25, v[1] * .25, v[2] * .25); } } break; }
      case 'porazenie': { if (t === 0 && bolt) bolt.visible = true; if (t === 8 && bolt) bolt.visible = false;
        if (t >= 6 && t < 44) { for (let i = 0; i < 3; i++) emit('electric_spark', x + rn() * .9, y + .2 + R() * .4, z + rn() * .9, 0, 0, 0); if (t % 3 === 0) emit('squid_ink', x + rn() * .5, y + .3, z + rn() * .5, 0, .05, 0); }
        body.jit = t >= 6 && t < 44 && t % 2 === 0 ? rn() * 9 : 0; body.y = t >= 6 && t < 44 && t % 4 === 0 ? .05 : 0;
        if (t === 44) { body.on = false; for (let i = 0; i < 24; i++) emit('crit', x + rn() * .5, y + .3, z + rn() * .5, rn() * .2, .2, rn() * .2); } break; }
      case 'gwiezdny': if (t === 0) { for (let i = 0; i < 46; i++) { const v = dir(); emit('end_rod', x, y + 1, z, v[0] * .28, v[1] * .28, v[2] * .28); } for (let i = 0; i < 20; i++) { const v = dir(); emit('firework', x, y + 1, z, v[0] * .2, v[1] * .2, v[2] * .2); } } if (t === 6) for (let i = 0; i < 16; i++) emit('end_rod', x + rn() * 1.5, y + 1 + rn(), z + rn() * 1.5, 0, .02, 0); break;
      case 'pustka': if (t < 14) for (let i = 0; i < 10; i++) { const v = dir(), r = 2.6 - t * .12; emit('reverse_portal', x + v[0] * r, y + 1 + v[1] * r, z + v[2] * r, -v[0] * .12, -v[1] * .12, -v[2] * .12); } if (t === 14) { for (let i = 0; i < 40; i++) { const v = dir(); emit('portal', x, y + 1, z, v[0] * .35, v[1] * .35, v[2] * .35); } for (let i = 0; i < 12; i++) emit('squid_ink', x + rn() * .3, y + 1 + rn() * .3, z + rn() * .3, rn() * .08, rn() * .08, rn() * .08); } break;
      case 'duch': if (t < 26) for (let k = 0; k < 2; k++) { const an = t * .5 + k * PI; emit('soul', x + Math.cos(an) * .7, y + t * .1, z + Math.sin(an) * .7, 0, .04, 0); } if (t === 0) for (let i = 0; i < 6; i++) emit('sculk_soul', x + rn() * .4, y + .5, z + rn() * .4, 0, .08, 0); break;
      case 'piorun': if (t < 9 && t % 3 === 0) { let px = x + rn() * .4, pz = z + rn() * .4; for (let h = 7; h > 0; h -= .25) { px += rn() * .25; pz += rn() * .25; emit('electric_spark', px, y + h, pz, 0, 0, 0); } } if (t === 8) for (let i = 0; i < 24; i++) { const v = dir(); emit('crit', x, y + .2, z, v[0] * .6, Math.abs(v[1]) * .5, v[2] * .6); } break;
      case 'totem': if (t < 10) for (let i = 0; i < 8; i++) emit('totem', x, y + .4, z, rn() * .35, .4 + R() * .4, rn() * .35); break;
      case 'serca': if (t === 0) for (let i = 0; i < 14; i++) { const an = i / 14 * PI * 2; emit('heart', x + Math.cos(an) * .4, y + 1.2, z + Math.sin(an) * .4, Math.cos(an) * .2, .05, Math.sin(an) * .2); } if (t === 2) for (let i = 0; i < 20; i++) emit('crit', x + rn() * .5, y + 1.2, z + rn() * .5, rn() * .2, .1, rn() * .2); break;
      case 'oko': if (t === 0) { const oy = y + 2.4; for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1, h = .6 * (1 - u * u); for (const s of [-1, 1]) emit('end_rod', x + u * 1.3, oy + s * h, z, 0, 0, 0); } for (let i = 0; i < 46; i++) { const an = R() * PI * 2, rr = .22 + R() * .3; emit('witch', x + Math.cos(an) * rr, oy + Math.sin(an) * rr, z, 0, 0, 0); } for (let v = -.5; v <= .5; v += .07) emit('squid_ink', x, oy + v, z + .02, 0, 0, 0); } break;
      case 'platki': if (t < 6) for (let i = 0; i < 14; i++) emit('cherry', x + rn() * .6, y + 1.5 + rn() * .5, z + rn() * .6, rn() * .25, .15 + R() * .2, rn() * .25); break;
      case 'plomien': if (t < 24) for (let k = 0; k < 2; k++) { const an = t * .55 + k * PI; emit('soul_fire', x + Math.cos(an) * .8, y + t * .13, z + Math.sin(an) * .8, 0, .01, 0); } break;
      case 'fajerwerk': if (t < 10) emit('firework', x + rn() * .05, y + t * .32, z + rn() * .05, 0, -.05, 0); if (t === 10) for (let i = 0; i < 60; i++) { const v = dir(); emit(i % 2 ? 'firework' : 'end_rod', x, y + 3.2, z, v[0] * .35, v[1] * .35, v[2] * .35); } break;
      case 'lod': if (t === 0) for (let i = 0; i < 50; i++) { const v = dir(); emit('snowflake', x, y + 1, z, v[0] * .35, v[1] * .35, v[2] * .35); } if (t === 3) for (let i = 0; i < 18; i++) { const an = i / 18 * PI * 2; emit('end_rod', x + Math.cos(an) * 1.6, y + .1, z + Math.sin(an) * 1.6, 0, .01, 0); } break;
      case 'runy': if (t < 16) for (let i = 0; i < 6; i++) { const an = R() * PI * 2; emit('enchant', x, y + 1.6, z, Math.cos(an) * 2.2, R() * 1.2 - .2, Math.sin(an) * 2.2); } if (t === 0) for (let i = 0; i < 24; i++) { const an = i / 24 * PI * 2; emit('end_rod', x + Math.cos(an) * 1.2, y + .1, z + Math.sin(an) * 1.2, 0, .015, 0); } break;
    }
  };
  const step = tk => {
    const age = ((tk - OFF) % CYC + CYC) % CYC;
    if (age === 0) { body.spin = 0; body.on = true; body.x = 0; body.y = 0; Object.values(props).forEach(p => [].concat(p).forEach(o => o.visible = false)); }
    if (age <= LIFE) play(age); else body.on = false;
    if (KILL_ANIM[id]) body.lay = Math.min(1, Math.sqrt(Math.max(0, age) / 20 * 1.6));
    for (let i = live.length - 1; i >= 0; i--) {
      const p = live[i], d = PT[p.type];
      p.age++;
      if (p.type === 'enchant') { /* w grze leci z (poz + v) do poz */ }
      else { p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vx *= d[1]; p.vy = p.vy * d[1] - d[2]; p.vz *= d[1]; }
      if (p.age >= p.life) { p.s.visible = false; pool.push(p.s); live.splice(i, 1); }
    }
  };
  if (id === 'porazenie') { const pts = []; let px = 0, pz = 0; for (let h = 120; h >= 0; h -= 8) { pts.push(new T.Vector3(px, h, pz)); px += (R() - .5) * 8; pz += (R() - .5) * 8; } bolt = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, blending: T.AdditiveBlending })); bolt.visible = false; g.add(bolt); }
  return { obj: g, bind(S) { S0 = S; }, unbind() { if (S0) { S0.pl.root.visible = true; } S0 = null; }, update(t) {
    const now = Math.floor(t * 20);
    if (simTick < 0 || now < simTick || now - simTick > 80) { live.forEach(p => { p.s.visible = false; pool.push(p.s); }); live.length = 0; simTick = now - (((now - OFF) % CYC + CYC) % CYC) - 1; }
    while (simTick < now) step(++simTick);
    const f = (t * 20) % 1;
    live.forEach(p => {
      const d = PT[p.type], k = p.age / p.life;
      let X = p.x, Y = p.y, Z = p.z;
      if (p.type === 'enchant') { const u = 1 - Math.min(1, (p.age + f) / p.life); X = p.sx + p.vx * u; Y = p.sy + p.vy * u - (1 - u) * .2; Z = p.sz + p.vz * u; }
      p.s.position.set(X * 16, Y * 16, Z * 16);
      const sz = KSC * d[3] * (p.type === 'end_rod' || p.type === 'firework' ? 1 - k * .6 : 1);
      p.s.scale.set(sz, sz, 1);
      p.s.material.opacity = Math.min(1, (1 - k) * 2.5);
      if (p.type === 'electric_spark' || p.type === 'end_rod') p.s.material.opacity *= .75 + .25 * Math.sin(p.age * 2 + p.sx * 9);
    });
    if (S0 && KILL_ANIM[id]) { // ciało: pada na bok (jak po śmierci w grze), potem unosi się / zapada i wiruje
      const R0 = S0.pl.root; R0.visible = body.on; R0.rotation.order = 'YXZ';
      R0.rotation.y = (body.spin + body.jit) * PI / 180; R0.rotation.z = -body.lay * PI / 2; R0.position.y = body.y * 16; R0.position.x = body.x * 16;
      if (props.wings) props.wings.forEach(([w, s]) => { w.rotation.z = s * Math.sin(t * 9) * .5; });
    }
  } };
}
const CATS = [
  { id: 'cape', name: 'Peleryny', items: CAPES.map(([id, n]) => [id, n]) },
  { id: 'wings', name: 'Skrzydła', items: [['krwawe', 'Krwawe'], ['mietowe', 'Miętowe'], ['lawendowe', 'Lawendowe'], ['cytrynowe', 'Cytrynowe'], ['turkusowe', 'Turkusowe'], ['grafitowe', 'Grafitowe'], ['koralowe', 'Koralowe'], ['malinowe', 'Malinowe'], ['bursztynowe', 'Bursztynowe'], ['kosmiczne', 'Kosmiczne'], ['m_natury', 'Małe natury'], ['m_cyber', 'Małe cyber'], ['m_teczowe', 'Małe tęczowe'], ['m_plazmowe', 'Małe plazmowe'], ['m_lawowe', 'Małe lawowe'], ['m_zorzowe', 'Małe zorzowe'], ['m_glitch', 'Małe glitch'], ['m_kosciane', 'Małe kościane'], ['m_mechaniczne', 'Małe mechaniczne'], ['m_diamentowe', 'Małe diamentowe 3D'], ['m_ametystowe', 'Małe ametystowe 3D'], ['m_szmaragdowe', 'Małe szmaragdowe 3D'], ['m_rubinowe', 'Małe rubinowe 3D'], ['m_ostrza', 'Małe neonowe ostrza 3D'], ['m_szkielet', 'Mały szkielet smoka 3D'], ['m_kule', 'Małe świetliste kule 3D'], ['m_krwawe', 'Małe krwawe'], ['m_mietowe', 'Małe miętowe'], ['m_lawendowe', 'Małe lawendowe'], ['m_cytrynowe', 'Małe cytrynowe'], ['m_turkusowe', 'Małe turkusowe'], ['m_grafitowe', 'Małe grafitowe'], ['m_koralowe', 'Małe koralowe'], ['m_malinowe', 'Małe malinowe'], ['m_bursztynowe', 'Małe bursztynowe'], ['m_kosmiczne', 'Małe kosmiczne'], ['m_nocne', 'Małe nocne'], ['m_oceaniczne', 'Małe oceaniczne'], ['m_zlote', 'Małe złote'], ['m_sniezne', 'Małe śnieżne'], ['m_pawie', 'Małe pawie'], ['m_zachodu', 'Małe zachodu'], ['m_matrix', 'Małe matrix'], ['m_burzowe', 'Małe burzowe'], ['anielskie', 'Anielskie'], ['zlote', 'Złote'], ['feniks', 'Feniks'], ['ogniste', 'Ogniste'], ['krysztalowe', 'Kryształowe 3D'], ['pikselowe', 'Pikselowe 3D'], ['galaktyczne', 'Galaktyczne'], ['cyber', 'Cyber'], ['teczowe', 'Tęczowe'], ['natury', 'Natury'], ['nietoperza', 'Nietoperza'], ['plazmowe', 'Plazmowe'], ['lawowe', 'Lawowe'], ['zorzowe', 'Zorzowe'], ['glitch', 'Glitch'], ['sniezne', 'Śnieżne'], ['kruka', 'Kruka'], ['pawie', 'Pawie'], ['rozowe', 'Różowe'], ['diamentowe', 'Diamentowe 3D'], ['ametystowe', 'Ametystowe 3D'], ['ostrza', 'Neonowe ostrza 3D'], ['ostrzalod', 'Lodowe ostrza 3D'], ['szmaragdowe', 'Szmaragdowe 3D'], ['rubinowe', 'Rubinowe 3D'], ['zlotepix', 'Złote pikselowe 3D'], ['snieznepix', 'Śnieżne pikselowe 3D'], ['szkielet', 'Szkielet smoka 3D'], ['zebatki', 'Zębatki 3D'], ['kule', 'Świetliste kule 3D'], ['demona', 'Demona'], ['smocze', 'Smocze'], ['cienia', 'Cienia'], ['lodowe', 'Lodowe'], ['kosciane', 'Kościane'], ['mechaniczne', 'Mechaniczne'], ['motyle', 'Motyle'], ['wrozki', 'Wróżki'], ['energia', 'Energia'], ['m_anielskie', 'Małe anielskie'], ['m_demona', 'Małe demona'], ['m_nietoperza', 'Małe nietoperza'], ['m_smocze', 'Małe smocze'], ['m_feniks', 'Mały feniks'], ['m_kruka', 'Małe kruka'], ['m_rozowe', 'Małe różowe'], ['m_ogniste', 'Małe ogniste'], ['m_galaktyczne', 'Małe galaktyczne'], ['m_cienia', 'Małe cienia'], ['m_lodowe', 'Małe lodowe'], ['m_energia', 'Mała energia'], ['m_motyle', 'Małe motyle'], ['m_wrozki', 'Małe wróżki'], ['m_krysztalowe', 'Małe kryształowe 3D'], ['m_pikselowe', 'Małe pikselowe 3D'], ['zachodu', 'Zachodu'], ['oceaniczne', 'Oceaniczne'], ['nocne', 'Nocne'], ['matrix', 'Matrix'], ['burzowe', 'Burzowe']] },
  { id: 'hat', name: 'Czapki', items: [['sombrero', 'Sombrero'], ['beret', 'Beret'], ['rycerz', 'Hełm rycerza'], ['krolik', 'Uszy królika'], ['kucharz', 'Czapka kucharza'], ['gogle', 'Gogle'], ['kwiat', 'Kwiat'], ['antenki', 'Antenki kosmity'], ['wizjer', 'Cyber wizjer'], ['urodziny', 'Czapka urodzinowa'], ['korona', 'Korona'], ['aureola', 'Aureola'], ['rogi', 'Rogi'], ['wiking', 'Hełm wikinga'], ['kot', 'Kocie uszy'], ['lis', 'Lisie uszy'], ['czarodziej', 'Czarodziej'], ['mikolaj', 'Czapka Mikołaja'], ['cylinder', 'Cylinder'], ['sluchawki', 'Słuchawki RGB'], ['okulary', 'Okulary'], ['wianek', 'Wianek'], ['dynia', 'Dynia'], ['kowboj', 'Kapelusz kowboja'], ['daszek', 'Czapka z daszkiem'], ['zimowa', 'Zimowa czapka'], ['astronauta', 'Hełm astronauty'], ['pirat', 'Kapelusz pirata'], ['diadem', 'Diadem klejnotów']] },
  { id: 'pet', name: 'Zwierzaki', items: [['panda', 'Panda'], ['zabka', 'Żabka'], ['grzybek', 'Grzybek'], ['kruk', 'Kruk'], ['kometa', 'Kometa'], ['wieloryb', 'Wieloryb'], ['smok', 'Mini smok'], ['duch', 'Duszek'], ['slime', 'Slime'], ['pszczola', 'Pszczółka'], ['aksolotl', 'Aksolotl'], ['kot', 'Kotek'], ['lisek', 'Lisek'], ['pingwin', 'Pingwin'], ['sowa', 'Sowa'], ['dron', 'Dron'], ['krolik', 'Królik'], ['nietoperz', 'Nietoperz'], ['meduza', 'Meduza'], ['kurczak', 'Kurczaczek'], ['zolw', 'Żółw'], ['feniks', 'Feniks'], ['ufo', 'Mini UFO'], ['voidbot', 'Void Bot'], ['piesek', 'Piesek'], ['rybka', 'Rybka w kuli'], ['dino', 'Dinozaur'], ['rakieta', 'Mini rakieta']] },
  { id: 'back', name: 'Plecaki', items: [['plecak', 'Plecak podróżnika'], ['jetpack', 'Jetpack'], ['gitara', 'Gitara'], ['kolczan', 'Kołczan'], ['miecz', 'Kryształowy miecz'], ['tarcza', 'Tarcza gwiazdy'], ['skrzynia', 'Skrzynia skarbów'], ['parasol', 'Parasol'], ['deskorolka', 'Deskorolka'], ['luk', 'Łuk'], ['tornister', 'Tornister'], ['boombox', 'Boombox']] },
  { id: 'aura', name: 'Aury', items: [['ogien', 'Ognisty krąg'], ['lod', 'Lodowe kryształy'], ['runy', 'Krąg run'], ['pustka', 'Wir pustki'], ['kwiaty', 'Łąka'], ['prad', 'Burza'], ['serca', 'Krąg serc'], ['gwiazdy', 'Krąg gwiazd'], ['nuty', 'Krąg nut'], ['liscie', 'Wir liści'], ['woda', 'Fale wody'], ['roza', 'Różowe kryształy']] },
  { id: 'kill', name: 'Zabójstwa', items: KILL_NAMES },
  { id: 'nametag', name: 'Nicki', items: NAMETAGS },
  { id: 'emote', name: 'Emotki', items: EMOTE_NAMES },
  { id: 'fx', name: 'Efekty', items: [['orbity', 'Orbity'], ['aura', 'Aura'], ['ogien', 'Pierścień ognia'], ['blyskawice', 'Błyskawice'], ['serca', 'Serduszka'], ['nuty', 'Nuty'], ['snieg', 'Śnieżyca'], ['liscie', 'Jesienne liście'], ['babelki', 'Bąbelki'], ['runy', 'Runy'], ['pyl', 'Gwiezdny pył'], ['tornado', 'Tornado'], ['krag', 'Magiczny krąg'], ['motylki', 'Motylki'], ['swietliki', 'Świetliki'], ['dziura', 'Czarna dziura'], ['platki', 'Płatki wiśni'], ['konfetti', 'Konfetti'], ['chmurka', 'Deszczowa chmurka'], ['fajerwerki', 'Fajerwerki'], ['dna', 'Spirala DNA'], ['gwiazdki', 'Gwiazdki nad głową'], ['iskry', 'Iskry'], ['kostki', 'Lewitujące kostki'], ['slad_ogien', 'Ślad ognia'], ['slad_tecza', 'Tęczowy ślad'], ['slad_gwiazdy', 'Ślad gwiazd'], ['slad_platki', 'Ślad płatków'], ['slad_dym', 'Ślad dymu'], ['slad_serca', 'Ślad serc'], ['slad_snieg', 'Śnieżny ślad'], ['slad_nuty', 'Ślad nut'], ['slad_kostki', 'Ślad pikseli'], ['slad_babelki', 'Ślad bąbelków']] },
];
const build = (cat, id) => cat === 'nametag' ? makeNametag(id) : cat === 'cape' ? (() => { const c = makeCape(); c.fn = CAPES.find(x => x[0] === id)[2]; return c; })() : cat === 'wings' ? makeWings(id) : cat === 'hat' ? makeHat(id) : cat === 'pet' ? makePet(id) : cat === 'back' ? makeBack(id) : cat === 'aura' ? makeAura(id) : cat === 'kill' ? makeKill(id) : makeFx(id);

/* ---------------- scena ---------------- */
function scene(canvasEl, w, h) {
  const r = new T.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(w, h, false);
  const sc = new T.Scene();
  sc.add(new T.AmbientLight(0xffffff, .62)); const d = new T.DirectionalLight(0xffffff, .55); d.position.set(30, 50, 40); sc.add(d); const d2 = new T.DirectionalLight(0xb794f6, .35); d2.position.set(-40, 20, -30); sc.add(d2);
  const cam = new T.PerspectiveCamera(32, w / h, 1, 500);
  const pl = makePlayer(); const spin = new T.Group(); spin.add(pl.root); sc.add(spin);
  return { r, sc, cam, pl, spin, worn: {} };
}
const wear = (S, cat, id) => { if (cat === 'emote') { S.emote = id; if (S.prop) { S.spin.remove(S.prop.obj); S.prop = null; } if (id && PROPS[id]) { S.prop = PROPS[id](); S.spin.add(S.prop.obj); } return; } if (S.worn[cat]) { S.worn[cat].unbind && S.worn[cat].unbind(); S.worn[cat].obj.parent.remove(S.worn[cat].obj); delete S.worn[cat]; } if (id) { const o = build(cat, id); S.worn[cat] = o; if (o.bind) o.bind(S); if (cat === 'hat') { o.obj.position.y -= 24; S.pl.head.add(o.obj); } else if (cat === 'cape' || cat === 'wings' || cat === 'back') S.pl.root.add(o.obj); else S.spin.add(o.obj); } };
const tick = (S, t, walk) => {
  const R0 = S.pl.root; R0.position.set(0, 0, 0); R0.rotation.order = 'XYZ'; R0.rotation.set(0, 0, 0);
  [S.pl.head, S.pl.armR, S.pl.armL, S.pl.legR, S.pl.legL].forEach(o => o.rotation.set(0, 0, 0));
  if (S.emote && EMOTES[S.emote]) {
    EMOTES[S.emote](t, S.pl, R0);
    if (walk > .01 && MOVE.has(S.emote) && S.emote !== 'hulajnoga') { const w = Math.sin(t * 6) * .6 * walk; S.pl.legR.rotation.x = w; S.pl.legL.rotation.x = -w; R0.position.y += Math.abs(Math.sin(t * 6)) * .6 * walk; }
    if (S.prop) S.prop.update(t, walk);
    if (S.emote === 'hulajnoga') { R0.rotation.z = Math.sin(t * 1.3) * .03 * (1 + walk); S.spin.position.z = 0; }
    Object.values(S.worn).forEach(o => o.update && o.update(t, walk * .6)); petReact(S, t, true); return; }
  const sw = Math.sin(t * 6) * .6 * walk;
  S.pl.legR.rotation.x = sw; S.pl.legL.rotation.x = -sw; S.pl.armR.rotation.x = -sw; S.pl.armL.rotation.x = sw;
  S.pl.armR.rotation.z = .05 + Math.sin(t * 1.3) * .03; S.pl.armL.rotation.z = -.05 - Math.sin(t * 1.3) * .03;
  S.pl.head.rotation.y = Math.sin(t * .6) * .15;
  Object.values(S.worn).forEach(o => o.update && o.update(t, walk));
};
// Zwierzak reaguje na emotkę: skacze z radości i krąży wokół (to samo robi mod – CosmeticDraw.petReact)
function petReact(S, t, on) {
  const P = S.worn.pet; if (!P || !on) return;
  const b = P.obj.position.clone(), a = t * 2.6, c = Math.cos(a), s2 = Math.sin(a);
  P.obj.position.set(c * b.x + s2 * b.z, b.y + Math.abs(Math.sin(t * 9)) * 3.5, -s2 * b.x + c * b.z);
}

/* ---------------- podglądy 3D (ekran główny i kosmetyki) ---------------- */
const VALID = (c, id) => !!(id && CATS.find(x => x.id === c)?.items.some(i => i[0] === id));
const equip = { cape: null, wings: null, hat: null, pet: null, fx: null, back: null, aura: null, kill: null, nametag: null, emote: null };
const saved = INIT.cosmetics || {};
if (Object.values(saved).some(Boolean)) { for (const c of Object.keys(equip)) if (c !== 'emote' && VALID(c, saved[c])) equip[c] = saved[c]; }
else equip.cape = 'pustka';
const changed = () => { try { INIT.onChange && INIT.onChange({ cosmetics: { cape: equip.cape, wings: equip.wings, hat: equip.hat, pet: equip.pet, fx: equip.fx, back: equip.back, aura: equip.aura, kill: equip.kill, nametag: equip.nametag }, slots: slots.flat() }); } catch (e) { console.warn(e); } };
const viewers = [];
function viewer(el, w, h, cam, look, startYaw) {
  const S = scene(el, w, h); S.cam.position.set(...cam); S.cam.lookAt(...look);
  Object.entries(equip).forEach(([c, id]) => wear(S, c, id));
  const v = { S, el, yaw: startYaw, drag: null, idle: 3, walking: false, walkAmt: 0 };
  el.addEventListener('pointerdown', e => { v.drag = e.clientX; v.idle = 0; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (v.drag !== null) { v.yaw += (e.clientX - v.drag) * .012; v.drag = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { v.drag = null; }));
  viewers.push(v); return v;
}
const vKos = viewer(document.getElementById('cosmo3d'), 520, 560, [0, 21, 124], [0, 19, 0], PI * .85);
const vHome = viewer(document.getElementById('home3d'), 340, 470, [0, 20, 118], [0, 18, 0], .55);
const setWear = (c, id) => { equip[c] = id; viewers.forEach(v => { if (!v.solo) wear(v.S, c, id); }); if (c !== 'emote') changed(); };
const walkBtn = document.getElementById('walkBtn');
walkBtn.addEventListener('click', () => { vKos.walking = !vKos.walking; walkBtn.classList.toggle('on', vKos.walking); walkBtn.textContent = vKos.walking ? 'Stój' : 'Idź'; });

/* ---------------- lista i miniatury ---------------- */
const tabsEl = document.getElementById('ctabs'), gridEl = document.getElementById('citems'), chipsEl = document.getElementById('cworn'), sumEl = document.getElementById('wornSum');
let cur = 'cape';
const thumbR = scene(document.createElement('canvas'), 120, 140);
const thumbCache = {};
function thumb(cat, id) {
  const key = cat + ':' + id; if (thumbCache[key]) return thumbCache[key];
  KSC = cat === 'kill' ? 1.6 : 1;
  const s = thumbR; wear(s, 'emote', null); Object.keys(s.worn).forEach(c => wear(s, c, null)); wear(s, cat, id);
  const views = { cape: [[0, 16, -70], [0, 16, 0], PI], wings: [[22, 22, -86], [0, 20, 0], 0], hat: [[14, 32, 38], [0, 31, 0], 0], pet: [[30, 30, 26], [11, 26, -3], 0], back: [[-30, 26, -60], [0, 18, -4], 0], aura: [[0, 40, 72], [0, 8, 0], 0], fx: [[0, 20, 100], [0, 18, 0], .5], kill: [[10, 28, 104], [10, 20, 0], 0], emote: [[0, 20, 92], [0, 18, 0], .45] };
  const [p, l, ry] = views[cat]; s.cam.position.set(...p); s.cam.lookAt(...l); s.spin.rotation.y = ry;
  KSC = cat === 'kill' ? 1.6 : 1;
  for (let i = 0; i < 40; i++) tick(s, (cat === 'emote' ? .35 : 1.3) + i * .016, 0);
  KSC = 1;
  s.r.render(s.sc, s.cam);
  return (thumbCache[key] = s.r.domElement.toDataURL());
}
const renderTabs = () => { tabsEl.innerHTML = CATS.map(c => `<button class="ct${c.id === cur ? ' on' : ''}" data-c="${c.id}">${c.name}<span>${c.items.length}</span></button>`).join(''); };
const capeCanv = [];
function renderGrid() {
  const cat = CATS.find(c => c.id === cur);
  gridEl.innerHTML = cat.items.map(([id, n], i) => `<button class="it${equip[cur] === id ? ' on' : ''}" data-id="${id}">${cur === 'cape' ? '<canvas width="10" height="16" class="cv2"></canvas>' : cur === 'nametag' ? '<canvas width="220" height="64" class="ntc"></canvas>' : `<img alt="" src="${thumb(cur, id)}">`}<b>${n}</b>${equip[cur] === id ? '<i>założone</i>' : ''}${cur === 'emote' && MOVE.has(id) ? '<em class="mv">w ruchu</em>' : ''}</button>`).join('');
  gridEl.querySelectorAll('.it').forEach((b, i) => b.style.setProperty('--d', Math.min(i, 12) * 25 + 'ms'));
  capeCanv.length = 0; if (cur === 'cape') gridEl.querySelectorAll('canvas').forEach((c, i) => capeCanv.push([c.getContext('2d'), CAPES[i][2]]));
  ntCanv.length = 0; if (cur === 'nametag') gridEl.querySelectorAll('canvas').forEach((c, i) => ntCanv.push([c.getContext('2d'), NAMETAGS[i][0]]));
}
const ntCanv = [];
const nameOf = c => { const cat = CATS.find(x => x.id === c); return cat.items.find(i => i[0] === equip[c])[1]; };
function renderChips() {
  const on = CATS.filter(c => equip[c.id]);
  chipsEl.innerHTML = on.map(c => `<span class="wchip" data-c="${c.id}">${nameOf(c.id)}<em aria-label="Zdejmij">×</em></span>`).join('') || '<span class="none">Nic nie masz założone</span>';
  if (sumEl) sumEl.textContent = on.map(c => nameOf(c.id)).join(' · ') || 'bez kosmetyków';
}
tabsEl.addEventListener('click', e => { const b = e.target.closest('.ct'); if (!b) return; cur = b.dataset.c; renderTabs(); renderGrid(); });
gridEl.addEventListener('click', e => { const b = e.target.closest('.it'); if (!b) return; const id = b.dataset.id; if (cur === 'emote') { setWear('emote', id); if (window.voidSfx && voidSfx.emote) voidSfx.emote(id); vKos.idle = 0; renderGrid(); renderChips(); return; } const wasOn = equip[cur] === id; setWear(cur, wasOn ? null : id); if (window.voidSfx) voidSfx.equip(!wasOn); vKos.idle = 0; renderGrid(); renderChips(); });
chipsEl.addEventListener('click', e => { const c = e.target.closest('.wchip'); if (!c) return; setWear(c.dataset.c, null); renderGrid(); renderChips(); });
renderTabs(); renderGrid(); renderChips();

/* ---------------- koło emotek: pola (2 strony po 8), zapis w launcherze, podgląd w grze ---------------- */
const slots0 = [['machanie', 'taniec', 'dab', 'salto', 'klaskanie', 'facepalm', 'gitara', 'uklon'], ['robot', 'krecio', 'pajacyki', 'medytacja', 'salut', 'pompki', 'zombie', 'hura'], ['boks', 'karate', 'moonwalk', 'headbang', 'serce', 'samolot', 'zwyciestwo', null]];
const slots = [0, 1, 2].map(p => slots0[p].map((d, i) => { const ss = INIT.slots; if (Array.isArray(ss) && ss.length === 24) { const id = ss[p * 8 + i]; return id && EMOTES[id] ? id : null; } return d; }));
let sPage = 0, sSel = 0;
const emName = id => (EMOTE_NAMES.find(e => e[0] === id) || [0, '—'])[1];
const slotsEl = document.getElementById('eslots');
function renderSlots() {
  if (!slotsEl) return;
  slotsEl.classList.toggle('show', cur === 'emote');
  slotsEl.innerHTML = `<div class="el"><b>Twoje koło</b>strona ${sPage + 1}/3</div>` + slots[sPage].map((id, i) => `<button class="es${id ? ' full' : ''}${i === sSel ? ' sel' : ''}" data-s="${i}"><i>${i + 1}</i><span>${id ? emName(id) : 'puste'}</span></button>`).join('') + `<button class="pgb" data-pg="1" aria-label="Następna strona">›</button>`;
}
const assign = (i, id) => { slots[sPage][i] = id; changed(); renderSlots(); const b = slotsEl.querySelector(`[data-s="${i}"]`); if (b) b.classList.add('pop'); buildWheel(false); };
if (slotsEl) {
  slotsEl.addEventListener('click', e => { const b = e.target.closest('.es'); if (b) { sSel = +b.dataset.s; renderSlots(); return; } if (e.target.closest('.pgb')) { sPage = (sPage + 1) % 3; sSel = 0; renderSlots(); } });
  slotsEl.addEventListener('dragover', e => { const b = e.target.closest('.es'); if (b) { e.preventDefault(); b.classList.add('drop'); } });
  slotsEl.addEventListener('dragleave', e => { const b = e.target.closest('.es'); if (b) b.classList.remove('drop'); });
  slotsEl.addEventListener('drop', e => { const b = e.target.closest('.es'); if (!b) return; e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (EMOTES[id]) { sSel = +b.dataset.s; assign(sSel, id); } });
  gridEl.addEventListener('dragstart', e => { const b = e.target.closest('.it'); if (b && cur === 'emote') e.dataTransfer.setData('text/plain', b.dataset.id); });
  gridEl.addEventListener('click', e => { const b = e.target.closest('.it'); if (b && cur === 'emote') { assign(sSel, b.dataset.id); sSel = (sSel + 1) % 8; renderSlots(); } });
  tabsEl.addEventListener('click', () => setTimeout(renderSlots));
}
const _rg = renderGrid; renderGrid = function () { _rg(); if (cur === 'emote') gridEl.querySelectorAll('.it').forEach(b => b.draggable = true); renderSlots(); };

/* koło w grze */
const ewsvg = document.getElementById('ewsvg'), ewName = document.getElementById('ewName'), ewDots = document.getElementById('ewdots');
let wPage = 0, wOn = 0;
const vWheel = document.getElementById('ew3d') ? viewer(document.getElementById('ew3d'), 150, 170, [0, 20, 74], [0, 17, 0], .25) : null;
if (vWheel) { ['pet', 'fx', 'wings'].forEach(c => wear(vWheel.S, c, null)); vWheel.idle = -1e9; vWheel.solo = true; }
function arc(a0, a1, r0, r1) { const P = (a, r) => [170 + Math.cos(a) * r, 170 + Math.sin(a) * r]; const [x0, y0] = P(a0, r1), [x1, y1] = P(a1, r1), [x2, y2] = P(a1, r0), [x3, y3] = P(a0, r0); return `M${x0},${y0} A${r1},${r1} 0 0 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 0 0 ${x3},${y3}Z`; }
function buildWheel(anim) {
  if (!ewsvg) return;
  const ids = slots[wPage];
  ewsvg.innerHTML = '<defs><radialGradient id="ewg" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/></radialGradient></defs><circle class="ewring" cx="170" cy="170" r="162"/>' + ids.map((id, i) => {
    const g = 0.035, a0 = -PI / 2 - PI / 8 + i * PI / 4 + g, a1 = a0 + PI / 4 - 2 * g, am = (a0 + a1) / 2, tx = 170 + Math.cos(am) * 118, ty = 170 + Math.sin(am) * 118;
    return `<g class="ewseg${i === wOn ? ' on' : ''}${id ? '' : ' empty'}" data-i="${i}" style="--d:${anim ? i * 45 : 0}ms;${anim ? '' : 'animation:none'}"><path d="${arc(a0, a1, 82, 158)}"/><text x="${tx}" y="${ty - 6}">${id ? (n => n.length > 11 ? n.split(' ')[0] : n)(emName(id)) : 'puste'}</text><text class="num" x="${tx}" y="${ty + 9}">${wPage * 8 + i + 1}</text></g>`;
  }).join('');
  ewDots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === wPage));
  hoverSeg(wOn);
}
function hoverSeg(i) {
  wOn = i; ewsvg.querySelectorAll('.ewseg').forEach((g, k) => { g.classList.toggle('on', k === i); const am = -PI / 2 + k * PI / 4; g.style.transform = k === i ? `translate(${Math.cos(am) * 7}px,${Math.sin(am) * 7}px)` : ''; });
  const id = slots[wPage][i]; ewName.textContent = id ? emName(id) : 'Puste pole'; if (vWheel) wear(vWheel.S, 'emote', id || null);
}
if (ewsvg) {
  ewsvg.addEventListener('pointermove', e => { const r = ewsvg.getBoundingClientRect(); const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); if (Math.hypot(x, y) < r.width * .2) return; let a = Math.atan2(y, x) + PI / 2 + PI / 8; a = (a % (2 * PI) + 2 * PI) % (2 * PI); const i = Math.floor(a / (PI / 4)) % 8; if (i !== wOn) { hoverSeg(i); if (window.voidSfx) voidSfx.nav(); } });
  document.getElementById('ewheel').addEventListener('wheel', e => { e.preventDefault(); wPage = (wPage + (e.deltaY > 0 ? 1 : 2)) % 3; buildWheel(true); }, { passive: false });
  document.getElementById('ewre').addEventListener('click', () => { const c = document.querySelector('.ewcore'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; buildWheel(true); });
  buildWheel(true);
}
renderSlots();

/* ---------------- kosmetyki w grze (prawy Shift) – ten sam wybór co w launcherze ---------------- */
const gkGrid = document.getElementById('gkGrid'), gkChips = document.getElementById('gkChips'), gkWorn = document.getElementById('gkWorn'), gkSave = document.getElementById('gkSave');
const vGui = document.getElementById('gui3d') ? viewer(document.getElementById('gui3d'), 238, 300, [0, 20, 150], [0, 19, 0], PI * .82) : null;
let gCur = 'cape'; const gCape = [], gNt = []; let saveT = 0;
function gkRender() {
  if (!gkGrid) return;
  gkChips.innerHTML = CATS.map(c => `<span class="chip${c.id === gCur ? ' on' : ''}" data-c="${c.id}" style="cursor:pointer">${c.name}</span>`).join('');
  const cat = CATS.find(c => c.id === gCur);
  gkGrid.innerHTML = cat.items.map(([id, n]) => `<button class="gki${equip[gCur] === id ? ' on' : ''}" data-id="${id}">${gCur === 'cape' ? '<canvas width="10" height="16"></canvas>' : gCur === 'nametag' ? '<canvas width="220" height="64" class="ntc"></canvas>' : `<img alt="" src="${thumb(gCur, id)}">`}<b>${n}</b></button>`).join('');
  gNt.length = 0; if (gCur === 'nametag') gkGrid.querySelectorAll('canvas').forEach((c, i) => gNt.push([c.getContext('2d'), NAMETAGS[i][0]]));
  gCape.length = 0; if (gCur === 'cape') gkGrid.querySelectorAll('canvas').forEach((c, i) => gCape.push([c.getContext('2d'), CAPES[i][2]]));
  gkWorn.innerHTML = CATS.filter(c => equip[c.id]).map(c => `<span>${nameOf(c.id)}</span>`).join('') || '<span>nic</span>';
  document.getElementById('gkCount').textContent = cat.items.length + ' w tej grupie';
}
if (gkGrid) {
  gkChips.addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; gCur = c.dataset.c; gkRender(); if (window.voidSfx) voidSfx.nav(); });
  gkGrid.addEventListener('click', e => { const b = e.target.closest('.gki'); if (!b) return; const id = b.dataset.id; setWear(gCur, gCur === 'emote' ? id : (equip[gCur] === id ? null : id)); if (vGui) vGui.idle = 0; gkRender(); renderGrid(); renderChips(); gkSave.classList.add('on'); clearTimeout(saveT); saveT = setTimeout(() => gkSave.classList.remove('on'), 1600); if (window.voidSfx) { if (gCur === 'emote' && voidSfx.emote) voidSfx.emote(id); else voidSfx.equip(equip[gCur] === id); } });
  gkRender();
}
const _rc = renderChips; renderChips = function () { _rc(); if (gkGrid) gkRender(); };

const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const t0 = performance.now(); let last = t0;
function frame(now) {
  const t = reduce ? 1.3 : (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
  const shown = el => !!el && !!el.offsetParent && !!el.closest('.tab.active') && document.body.dataset.phase !== 'running' && !document.hidden;
  viewers.forEach(v => {
    if (!shown(v.el)) return;
    v.walkAmt += ((v.walking ? 1 : 0) - v.walkAmt) * Math.min(1, dt * 5);
    if (v.drag === null) { v.idle += dt; if (v.idle > 2.5) v.yaw += dt * .45; }
    v.S.spin.rotation.y = v.yaw; tick(v.S, t, v.walkAmt); v.S.r.render(v.S.sc, v.S.cam);
  });
  if (gkGrid && gkGrid.offsetParent) gCape.forEach(([g, f]) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 10; x++) { g.fillStyle = f(x, y, t); g.fillRect(x, y, 1, 1); } });
  const ms = reduce ? 1300 : now;
  if (shown(gridEl)) ntCanv.forEach(([g, st]) => ntDraw(g, st, NT_NAME, ms, 220, 64, 22));
  if (gkGrid && gkGrid.offsetParent) gNt.forEach(([g, st]) => ntDraw(g, st, NT_NAME, ms, 220, 64, 22));
  if (shown(gridEl)) capeCanv.forEach(([g, f]) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 10; x++) { g.fillStyle = f(x, y, t); g.fillRect(x, y, 1, 1); } });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
const skinCache = {};
function setSkin(data) {
  const apply = img => viewers.forEach(v => {
    if (v.solo) return;
    const S = v.S; S.spin.remove(S.pl.root);
    S.pl = img ? makeSkinPlayer(img, !!(data && data.slim)) : makePlayer(); S.spin.add(S.pl.root);
    const worn = Object.keys(S.worn); worn.forEach(c => { const o = S.worn[c].obj; if (o.parent) o.parent.remove(o); delete S.worn[c]; }); worn.forEach(c => wear(S, c, equip[c]));
  });
  if (!data || !data.skin) { apply(null); return; }
  const img = new Image(); img.onload = () => apply(img); img.onerror = () => apply(null); img.src = data.skin;
}
window.voidCosmo = { setSkin, setWalking: on => { vHome.walking = !!on; }, nameOf: c => equip[c] ? nameOf(c) : null, summary: () => CATS.filter(c => c.id !== 'emote' && equip[c.id]).map(c => nameOf(c.id)).join(' · ') };
window.__cosmo = { equip, wear: (c, id) => { setWear(c, id); renderGrid(); renderChips(); }, setYaw: v => { vKos.yaw = v; vKos.idle = -999; }, tab: c => { cur = c; renderTabs(); renderGrid(); } };
}
