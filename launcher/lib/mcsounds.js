'use strict';
// Dźwięki launchera w stylu Minecrafta – bierzemy je z plików gry, które launcher już pobrał
// (folder assets po pierwszym uruchomieniu). Nic nie dołączamy do launchera.

const fs = require('fs');
const path = require('path');

const WANT = {
  click: 'minecraft/sounds/random/click.ogg',
  wood: 'minecraft/sounds/random/wood_click.ogg',
  orb: 'minecraft/sounds/random/orb.ogg',
  levelup: 'minecraft/sounds/random/levelup.ogg',
  pop: 'minecraft/sounds/random/pop.ogg',
  no: 'minecraft/sounds/mob/villager/no1.ogg',
  toast: 'minecraft/sounds/ui/toast/in.ogg',
  chest: 'minecraft/sounds/block/chest/open.ogg',
  pling: 'minecraft/sounds/note/pling.ogg',
  portal: 'minecraft/sounds/block/portal/trigger.ogg'
};

let cache = null;

/** { nazwa: Buffer } albo null, gdy gra jeszcze nie była uruchomiona. */
function load(root) {
  if (cache) return cache;
  const idxDir = path.join(root, 'assets', 'indexes');
  let files;
  try { files = fs.readdirSync(idxDir).filter(f => f.endsWith('.json')); } catch { return null; }
  // najnowszy indeks (największy numer albo ostatnio zmieniony)
  files.sort((a, b) => fs.statSync(path.join(idxDir, b)).mtimeMs - fs.statSync(path.join(idxDir, a)).mtimeMs);
  for (const f of files) {
    try {
      const objects = JSON.parse(fs.readFileSync(path.join(idxDir, f), 'utf8')).objects || {};
      const out = {};
      for (const [name, key] of Object.entries(WANT)) {
        const o = objects[key];
        if (!o) continue;
        const p = path.join(root, 'assets', 'objects', o.hash.slice(0, 2), o.hash);
        if (fs.existsSync(p)) out[name] = fs.readFileSync(p);
      }
      if (out.click && out.orb) { cache = out; return cache; }
    } catch { /* następny indeks */ }
  }
  return null;
}

/** Dźwięki po nazwach zdarzeń z gry (np. "block.note_block.harp") – do podglądu emotek. */
let evCache = {};
function events(root, list) {
  const want = (list || []).filter(e => typeof e === 'string' && /^[a-z0-9_.]+$/.test(e) && !(e in evCache)).slice(0, 64);
  if (want.length) {
    const idxDir = path.join(root, 'assets', 'indexes');
    let files = [];
    try { files = fs.readdirSync(idxDir).filter(f => f.endsWith('.json')); } catch { /* brak gry */ }
    files.sort((a, b) => fs.statSync(path.join(idxDir, b)).mtimeMs - fs.statSync(path.join(idxDir, a)).mtimeMs);
    const obj = o => path.join(root, 'assets', 'objects', o.hash.slice(0, 2), o.hash);
    for (const f of files) {
      try {
        const objects = JSON.parse(fs.readFileSync(path.join(idxDir, f), 'utf8')).objects || {};
        const sj = objects['minecraft/sounds.json'];
        if (!sj || !fs.existsSync(obj(sj))) continue;
        const defs = JSON.parse(fs.readFileSync(obj(sj), 'utf8'));
        for (const e of want) {
          const s = defs[e] && defs[e].sounds && defs[e].sounds[0];
          const name = s && (typeof s === 'string' ? s : s.type === 'event' ? null : s.name);
          const o = name && objects['minecraft/sounds/' + name + '.ogg'];
          evCache[e] = o && fs.existsSync(obj(o)) ? fs.readFileSync(obj(o)) : null;
        }
        break;
      } catch { /* następny indeks */ }
    }
  }
  const out = {};
  for (const e of list || []) if (evCache[e]) out[e] = evCache[e];
  return out;
}

module.exports = { load, events };
