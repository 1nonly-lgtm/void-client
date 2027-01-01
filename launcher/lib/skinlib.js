'use strict';
// Biblioteka skinów: zapisane skiny (PNG 64×64) do szybkiej zmiany jednym kliknięciem.
// Pliki leżą w folderze launchera (skin-library), spis w index.json.
const { app } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DIR = path.join(app.getPath('userData'), 'skin-library');
const INDEX = path.join(DIR, 'index.json');
const MAX = 60;

function readIndex() {
  try { const a = JSON.parse(fs.readFileSync(INDEX, 'utf8')); return Array.isArray(a) ? a : []; } catch { return []; }
}
function writeIndex(list) { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(INDEX, JSON.stringify(list, null, 1)); }
const fileOf = id => path.join(DIR, String(id).replace(/[^a-z0-9]/gi, '') + '.png');

function checkPng(buf) {
  if (!buf || buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') throw new Error('To nie jest plik PNG');
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  if (w !== 64 || (h !== 64 && h !== 32)) throw new Error(`Skin musi mieć 64×64 piksele (ten ma ${w}×${h})`);
}
const cleanName = s => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 32) || 'Skin';

function list() {
  return readIndex().filter(it => fs.existsSync(fileOf(it.id))).map(it => ({ ...it, data: 'data:image/png;base64,' + fs.readFileSync(fileOf(it.id)).toString('base64') }));
}

function addBuffer(buf, name, slim) {
  checkPng(buf);
  const items = readIndex();
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12);
  const same = items.find(it => it.hash === hash);
  if (same) return { ...same, duplicate: true };
  if (items.length >= MAX) throw new Error(`Biblioteka jest pełna (${MAX} skinów) – usuń jakiś`);
  const it = { id: crypto.randomBytes(6).toString('hex'), name: cleanName(name), slim: !!slim, hash, added: Date.now() };
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(fileOf(it.id), buf);
  items.unshift(it);
  writeIndex(items);
  return it;
}

function addFile(filePath, slim) { return addBuffer(fs.readFileSync(filePath), path.basename(filePath, path.extname(filePath)), slim); }

function addDataUrl(dataUrl, name, slim) {
  const m = /^data:image\/png;base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) throw new Error('Nie ma obecnego skina do zapisania');
  return addBuffer(Buffer.from(m[1], 'base64'), name, slim);
}

function remove(id) {
  const items = readIndex().filter(it => it.id !== id);
  try { fs.rmSync(fileOf(id), { force: true }); } catch { /* nic */ }
  writeIndex(items);
  return true;
}

function update(id, patch) {
  const items = readIndex();
  const it = items.find(x => x.id === id);
  if (!it) throw new Error('Nie ma takiego skina');
  if ('name' in patch) it.name = cleanName(patch.name);
  if ('slim' in patch) it.slim = !!patch.slim;
  writeIndex(items);
  return it;
}

function get(id) {
  const it = readIndex().find(x => x.id === id);
  if (!it || !fs.existsSync(fileOf(id))) throw new Error('Nie ma takiego skina');
  return { ...it, file: fileOf(id) };
}

module.exports = { list, addFile, addDataUrl, remove, update, get };
