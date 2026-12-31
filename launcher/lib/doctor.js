'use strict';
// Lekarz gry: sprawdza profil, zanim coś się wysypie – RAM, miejsce na dysku, mody pod złą wersję,
// podwójne mody, brakujące zależności, Java. Każdy problem ma opis po polsku i (jeśli się da) przycisk „Napraw”.

const fs = require('fs');
const path = require('path');
const os = require('os');

// ── porównywanie wersji Minecrafta z zakresami z fabric.mod.json (">=1.21.2", "~1.21", "1.20.x", "*") ──
const parts = v => String(v).replace(/^[^\d]*/, '').split(/[.\-+]/).slice(0, 3).map(n => parseInt(n, 10) || 0);
function cmp(a, b) { const x = parts(a), y = parts(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; }
function one(mc, c) {
  c = c.trim();
  if (!c || c === '*' || c === 'x') return true;
  if (/^\d+(\.\d+)*$/.test(c) && /^\d+\.\d+$/.test(c)) return cmp(mc, c) >= 0 && cmp(mc, c + '.999') <= 0; // „1.21” = cała 1.21.x
  const m = /^(>=|<=|>|<|=|~|\^)?\s*(.+)$/.exec(c);
  if (!m) return true;
  const op = m[1] || '=', v = m[2];
  if (/[xX*]/.test(v)) { const pre = v.split(/\.[xX*]/)[0]; return (mc + '.').startsWith(pre + '.'); }
  const d = cmp(mc, v);
  switch (op) {
    case '>=': return d >= 0;
    case '<=': return d <= 0;
    case '>': return d > 0;
    case '<': return d < 0;
    case '~': { const p = parts(v); return d >= 0 && cmp(mc, `${p[0]}.${p[1] + 1}.0`) < 0; }
    case '^': return d >= 0;
    default: return d === 0;
  }
}
function matches(mc, range) {
  if (range == null) return true;
  if (Array.isArray(range)) return range.some(r => matches(mc, r));
  return String(range).split('||').some(alt => alt.trim().split(/\s+/).every(c => one(mc, c)));
}

/** Mody z folderu: id, nazwa, wersja, wymagania. */
function readMods(dir) {
  const mods = path.join(dir, 'mods');
  let files = [];
  try { files = fs.readdirSync(mods).filter(f => f.endsWith('.jar')); } catch { return []; }
  let Zip = null;
  try { Zip = require('adm-zip'); } catch { /* bez czytania jarów */ }
  return files.map(file => {
    const out = { file, id: null, name: file, version: '', depends: {}, mtime: 0 };
    try { out.mtime = fs.statSync(path.join(mods, file)).mtimeMs; } catch { /* ignore */ }
    if (Zip) {
      try {
        const j = JSON.parse(new Zip(path.join(mods, file)).readAsText('fabric.mod.json'));
        Object.assign(out, { id: j.id, name: j.name || j.id || file, version: j.version || '', depends: j.depends || {} });
      } catch { /* nie-Fabricowy jar */ }
    }
    return out;
  });
}

function freeBytes(dir) {
  try { const s = fs.statfsSync(dir); return s.bavail * s.bsize; } catch { return null; }
}

const BUILTIN = new Set(['minecraft', 'java', 'fabricloader', 'fabric-loader']);

/**
 * @param {string} dir folder profilu, @param {string} mc wersja gry, @param {object} s ustawienia, @param {string} root folder launchera
 * @returns {{level:'ok'|'warn'|'bad', title:string, text:string, fix?:{action:string,label:string,arg?:any}}[]}
 */
function checkup(dir, mc, s, root) {
  const out = [];
  const add = (level, title, text, fix) => out.push({ level, title, text, fix });
  const gb = os.totalmem() / 1024 ** 3;
  const ram = Number(s.ram) || 4;

  // RAM
  if (ram > gb - 2) add('bad', 'Za dużo RAM-u dla gry', `Gra dostaje ${ram} GB, a komputer ma ${gb.toFixed(0)} GB. System nie ma czym oddychać – będą zacięcia.`, { action: 'ram', label: `Ustaw ${Math.max(2, Math.floor(gb / 2))} GB`, arg: Math.max(2, Math.floor(gb / 2)) });
  else if (ram < 3 && gb >= 8) add('warn', 'Mało RAM-u dla gry', `Gra ma tylko ${ram} GB, a z modami lepiej 4–6 GB.`, { action: 'ram', label: 'Ustaw 4 GB', arg: 4 });
  else if (ram > 8) add('warn', 'Więcej RAM-u nie znaczy więcej FPS', `${ram} GB to dużo – Java dłużej sprząta pamięć. Zwykle najlepiej 4–6 GB.`, { action: 'ram', label: 'Ustaw 6 GB', arg: 6 });
  else add('ok', 'RAM', `Gra ma ${ram} GB z ${gb.toFixed(0)} GB – w porządku.`);

  // dysk
  const free = freeBytes(root);
  if (free != null) {
    const g = free / 1024 ** 3;
    if (g < 2) add('bad', 'Prawie pełny dysk', `Zostało ${g.toFixed(1)} GB. Gra może się nie zapisać albo nie pobrać.`, { action: 'clean', label: 'Wyczyść pamięć podręczną' });
    else if (g < 8) add('warn', 'Mało miejsca na dysku', `Zostało ${g.toFixed(1)} GB.`, { action: 'clean', label: 'Wyczyść pamięć podręczną' });
    else add('ok', 'Miejsce na dysku', `Wolne ${g.toFixed(0)} GB.`);
  }

  // mody
  const mods = readMods(dir);
  const ids = new Map(mods.filter(m => m.id).map(m => [m.id, m]));
  // podwójne (ten sam mod w dwóch wersjach)
  const seen = new Map();
  for (const m of mods) {
    if (!m.id) continue;
    if (seen.has(m.id)) {
      const a = seen.get(m.id), older = a.mtime <= m.mtime ? a : m;
      add('bad', `Podwójny mod: ${m.name}`, `${a.file} i ${m.file} to ten sam mod – gra się przez to nie włączy.`, { action: 'disable', label: 'Wyłącz starszy', arg: older.file });
    } else seen.set(m.id, m);
  }
  // pod złą wersję gry
  let wrong = 0;
  for (const m of mods) {
    const r = m.depends && m.depends.minecraft;
    if (r && mc && !matches(mc, r)) {
      wrong++;
      if (wrong <= 5) add('bad', `Mod pod inną wersję: ${m.name}`, `${m.name} wymaga Minecrafta ${Array.isArray(r) ? r.join(' / ') : r}, a profil ma ${mc}.`, { action: 'disable', label: 'Wyłącz', arg: m.file });
    }
  }
  // brakujące zależności
  const missing = new Map();
  for (const m of mods) for (const dep of Object.keys(m.depends || {})) {
    if (BUILTIN.has(dep) || ids.has(dep) || dep.startsWith('fabric-') && dep !== 'fabric-api' && ids.has('fabric-api')) continue;
    if (dep === 'fabric' && ids.has('fabric-api')) continue;
    if (!missing.has(dep)) missing.set(dep, m.name);
  }
  for (const [dep, who] of [...missing].slice(0, 5)) {
    add('bad', `Brakuje moda: ${dep}`, `${who} potrzebuje „${dep}”, a nie ma go w profilu.`, { action: 'install', label: 'Pobierz', arg: dep === 'fabric' ? 'fabric-api' : dep });
  }
  if (mods.length && !wrong && !missing.size && seen.size === mods.filter(m => m.id).length) add('ok', 'Mody', `${mods.length} modów – wszystkie pasują do ${mc}.`);

  // wyłączone mody (żeby nie zapomnieć)
  try {
    const off = fs.readdirSync(path.join(dir, 'mods', 'wyłączone')).filter(f => f.endsWith('.jar'));
    if (off.length) add('warn', `Wyłączone mody: ${off.length}`, off.slice(0, 4).join(', ') + (off.length > 4 ? '…' : '') + ' – leżą w mods/wyłączone.', { action: 'folder', label: 'Pokaż', arg: path.join(dir, 'mods', 'wyłączone') });
  } catch { /* brak folderu */ }

  // ostatni crash
  try {
    const cr = fs.readdirSync(path.join(dir, 'crash-reports')).filter(f => f.endsWith('.txt'))
      .map(f => fs.statSync(path.join(dir, 'crash-reports', f)).mtimeMs).sort((a, b) => b - a)[0];
    if (cr && Date.now() - cr < 3 * 864e5) {
      let a = null;
      try { a = require('./crash').analyze(dir, cr - 1000); } catch { /* ignore */ }
      if (a) add('bad', 'Ostatni crash: ' + a.title, a.text, a.fix || (a.file ? { action: 'disable', label: 'Wyłącz ten mod', arg: a.file } : null));
      else add('warn', 'Niedawno był crash', 'Nie wiem dokładnie czemu. Raport jest w folderze crash-reports.', { action: 'folder', label: 'Pokaż raporty', arg: path.join(dir, 'crash-reports') });
    }
  } catch { /* brak crashy */ }

  // Java – czy runtime jest pobrany (jak nie, pobierze się przy starcie)
  try {
    const rt = fs.readdirSync(path.join(root, 'runtime'));
    add('ok', 'Java', `Wbudowana Java: ${rt.join(', ') || 'pobierze się przy starcie'}.`);
  } catch { add('ok', 'Java', 'Pobierze się sama przy pierwszym starcie.'); }

  const order = { bad: 0, warn: 1, ok: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}

/** Czyści rzeczy, które launcher i tak odtworzy: cache, stare logi. Zwraca zwolnione MB. */
function clean(root, dir) {
  let freed = 0;
  const rm = p => {
    try {
      const st = fs.statSync(p);
      if (st.isDirectory()) { for (const f of fs.readdirSync(p)) rm(path.join(p, f)); fs.rmdirSync(p); }
      else { freed += st.size; fs.unlinkSync(p); }
    } catch { /* zajęty – pomijamy */ }
  };
  rm(path.join(root, 'cache'));
  try {
    const logs = path.join(dir, 'logs');
    for (const f of fs.readdirSync(logs)) if (f.endsWith('.log.gz')) rm(path.join(logs, f));
  } catch { /* brak logów */ }
  return Math.round(freed / 1024 ** 2);
}

module.exports = { checkup, clean, matches };
