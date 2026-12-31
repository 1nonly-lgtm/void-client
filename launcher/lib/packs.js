'use strict';
// Paczki zasobów profilu: lista z folderu resourcepacks (ikona i opis z pack.png / pack.mcmeta),
// włączanie i kolejność – zapis do options.txt gry (to samo, co robi menu „Paczki zasobów” w grze).

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PENDING = '.void-packs.json';

// ───────── ZIP (bez bibliotek) ─────────
function zipEntries(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return null;
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const out = new Map();
  for (let i = 0; i < count && p + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const nameLen = buf.readUInt16LE(p + 28);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    out.set(name, { method: buf.readUInt16LE(p + 10), size: buf.readUInt32LE(p + 20), local: buf.readUInt32LE(p + 42) });
    p += 46 + nameLen + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return out;
}
function zipRead(buf, e) {
  const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
  const raw = buf.subarray(start, start + e.size);
  return e.method === 8 ? zlib.inflateRawSync(raw) : raw;
}

/** Tekst z opisu paczki: napis, komponent {"text"} albo lista – bez kodów kolorów §. */
function flat(d) {
  if (d == null) return '';
  if (typeof d === 'string') return d;
  if (typeof d === 'number' || typeof d === 'boolean') return String(d);
  if (Array.isArray(d)) return d.map(flat).join('');
  return (d.text != null ? flat(d.text) : d.translate ? String(d.translate) : '') + (d.extra ? flat(d.extra) : '');
}
const clean = s => flat(s).replace(/§./g, '').replace(/\s+/g, ' ').trim().slice(0, 200);

function readPack(dir, name) {
  const full = path.join(dir, name);
  let mcmeta = null, png = null, size = 0;
  try {
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      const m = path.join(full, 'pack.mcmeta');
      if (!fs.existsSync(m)) return null;
      mcmeta = fs.readFileSync(m, 'utf8');
      const p = path.join(full, 'pack.png');
      if (fs.existsSync(p) && fs.statSync(p).size < 512 * 1024) png = fs.readFileSync(p);
    } else if (/\.zip$/i.test(name)) {
      size = st.size;
      const buf = fs.readFileSync(full);
      const ents = zipEntries(buf);
      if (!ents) return null;
      // pack.mcmeta bywa w podfolderze – Minecraft wymaga go w głównym, ale pokażemy i tak
      const key = [...ents.keys()].find(k => /^pack\.mcmeta$/i.test(k));
      if (!key) return null;
      mcmeta = zipRead(buf, ents.get(key)).toString('utf8');
      const pk = [...ents.keys()].find(k => /^pack\.png$/i.test(k));
      if (pk && ents.get(pk).size < 512 * 1024) png = zipRead(buf, ents.get(pk));
    } else return null;
  } catch { return null; }
  let desc = '', format = null;
  try {
    const j = JSON.parse(mcmeta.replace(/^\uFEFF/, ''));
    desc = clean(j.pack && j.pack.description);
    format = j.pack && (j.pack.pack_format ?? j.pack.min_format ?? null);
    if (Array.isArray(format)) format = format[0];
  } catch { /* zepsuty opis – sama nazwa */ }
  return {
    id: 'file/' + name,
    file: name,
    name: name.replace(/\.zip$/i, '').replace(/§./g, ''),
    desc,
    format: typeof format === 'number' ? format : null,
    size,
    icon: png && png.length > 8 && png.readUInt32BE(0) === 0x89504e47 ? 'data:image/png;base64,' + png.toString('base64') : null
  };
}

// ───────── options.txt ─────────
function readOptions(gameDir) {
  const file = path.join(gameDir, 'options.txt');
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').split(/\r?\n/);
}
function listKey(lines, key) {
  const l = lines.find(x => x.startsWith(key + ':'));
  if (!l) return [];
  try { const a = JSON.parse(l.slice(key.length + 1)); return Array.isArray(a) ? a.map(String) : []; } catch { return []; }
}
function setKey(lines, key, arr) {
  const v = key + ':' + JSON.stringify(arr);
  const i = lines.findIndex(x => x.startsWith(key + ':'));
  if (i >= 0) lines[i] = v; else {
    let end = lines.length; while (end > 0 && lines[end - 1] === '') end--;
    lines.splice(end, 0, v);
  }
}

/** Włączone paczki (od najważniejszej) zapisane w grze albo czekające na pierwsze uruchomienie. */
function enabledOf(gameDir) {
  const lines = readOptions(gameDir);
  if (!lines) {
    try { const p = JSON.parse(fs.readFileSync(path.join(gameDir, PENDING), 'utf8')); return { list: p.enabled || [], pending: true }; } catch { return { list: [], pending: false }; }
  }
  // w options.txt ostatnia = najważniejsza (na górze listy w grze)
  return { list: listKey(lines, 'resourcePacks').filter(x => x.startsWith('file/')).reverse(), pending: false };
}

function list(gameDir) {
  const dir = path.join(gameDir, 'resourcepacks');
  let names = [];
  try { names = fs.readdirSync(dir); } catch { /* jeszcze nie ma folderu */ }
  const packs = names.map(n => readPack(dir, n)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  const en = enabledOf(gameDir);
  const ids = new Set(packs.map(p => p.id));
  return { packs, enabled: en.list.filter(id => ids.has(id)), missing: en.list.filter(id => !ids.has(id)), hasOptions: !en.pending && !!readOptions(gameDir) };
}

/** Zapisuje włączone paczki (od najważniejszej). */
function setEnabled(gameDir, enabledTopFirst) {
  const dir = path.join(gameDir, 'resourcepacks');
  const want = (Array.isArray(enabledTopFirst) ? enabledTopFirst : [])
    .filter(id => typeof id === 'string' && id.startsWith('file/') && !id.slice(5).includes('/') && !id.slice(5).includes('\\') && fs.existsSync(path.join(dir, id.slice(5))));
  const uniq = [...new Set(want)];
  const lines = readOptions(gameDir);
  if (!lines) {
    fs.mkdirSync(gameDir, { recursive: true });
    fs.writeFileSync(path.join(gameDir, PENDING), JSON.stringify({ enabled: uniq }));
    return { ok: true, pending: true };
  }
  const cur = listKey(lines, 'resourcePacks');
  // wbudowane paczki (vanilla, fabric, programmer_art…) zostają na swoich miejscach, nasze idą nad nimi
  let base = cur.filter(x => !x.startsWith('file/'));
  if (!base.includes('vanilla')) base = ['vanilla', ...base];
  const lowFirst = [...uniq].reverse();
  setKey(lines, 'resourcePacks', [...base, ...lowFirst]);
  // stare paczki (inna wersja gry) – gra by je wyłączyła przy starcie, jeśli nie są na tej liście
  const inc = listKey(lines, 'incompatibleResourcePacks').filter(x => !x.startsWith('file/'));
  setKey(lines, 'incompatibleResourcePacks', [...inc, ...lowFirst]);
  fs.writeFileSync(path.join(gameDir, 'options.txt'), lines.join('\n'));
  try { fs.rmSync(path.join(gameDir, PENDING), { force: true }); } catch { /* nic */ }
  return { ok: true, pending: false };
}

/** Przy starcie gry: paczki wybrane, zanim powstał options.txt. */
function applyPending(gameDir) {
  try {
    const p = path.join(gameDir, PENDING);
    if (!fs.existsSync(p) || !readOptions(gameDir)) return;
    setEnabled(gameDir, JSON.parse(fs.readFileSync(p, 'utf8')).enabled || []);
  } catch { /* zostawiamy */ }
}

module.exports = { list, setEnabled, applyPending, readPack, flat };
