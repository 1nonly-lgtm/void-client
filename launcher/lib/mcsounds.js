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

module.exports = { load };
