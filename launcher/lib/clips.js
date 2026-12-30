'use strict';
// Klipy „ostatnie 30 sekund”: ukryte okno (src/clip.html) nagrywa okno gry w pętli,
// a gra prosi o zapis linią „[VoidClip] save” w logu (klawisz w grze, domyślnie F8).
// Plik trafia do folderu clips w folderze gry (.webm – działa w Discordzie, przeglądarce, VLC).

const { BrowserWindow, desktopCapturer, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let rec = null;        // ukryte okno nagrywania
let ready = false;
let sourceId = null;
let findTimer = null;
let seconds = 30;
let reqSeq = 0;
const pending = new Map(); // reqId → { dir, resolve }

ipcMain.on('clip:ready', () => { ready = true; if (sourceId) rec.webContents.send('clip:source', { id: sourceId, secs: seconds }); });
ipcMain.on('clip:log', (_, m) => console.log('[Klipy]', m));
ipcMain.on('clip:lost', () => { sourceId = null; scheduleFind(3000); });
ipcMain.on('clip:done', (_, res) => {
  const p = pending.get(res && res.reqId);
  if (!p) return;
  pending.delete(res.reqId);
  if (res.error) { p.resolve({ error: res.error }); return; }
  try {
    const dir = path.join(p.dir, 'clips');
    fs.mkdirSync(dir, { recursive: true });
    const d = new Date(), z = n => String(n).padStart(2, '0');
    const file = path.join(dir, `Void-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}.webm`);
    fs.writeFileSync(file, Buffer.from(res.data));
    p.resolve({ file, secs: res.secs });
  } catch (e) {
    p.resolve({ error: e.message });
  }
});

// Okno gry: tytuł zaczyna się od „Minecraft” (każda wersja i loader). Gdy go nie ma – czekamy.
async function find() {
  if (!rec) return;
  try {
    const list = await desktopCapturer.getSources({ types: ['window'], thumbnailSize: { width: 0, height: 0 } });
    const game = list.find(s => /^Minecraft/i.test(s.name)) || list.find(s => /Minecraft/i.test(s.name));
    if (!game) { scheduleFind(4000); return; }
    if (game.id !== sourceId) {
      sourceId = game.id;
      if (ready) rec.webContents.send('clip:source', { id: sourceId, secs: seconds });
    }
    scheduleFind(15000); // co jakiś czas sprawdzamy, czy okno się nie zmieniło (np. pełny ekran)
  } catch (e) {
    console.warn('Klipy:', e.message);
    scheduleFind(8000);
  }
}
function scheduleFind(ms) { clearTimeout(findTimer); findTimer = setTimeout(find, ms); }

function start(opts = {}) {
  seconds = Math.max(10, Math.min(60, Number(opts.seconds) || 30));
  if (rec) { scheduleFind(500); return; }
  ready = false;
  rec = new BrowserWindow({
    show: false, width: 320, height: 200, skipTaskbar: true,
    webPreferences: { preload: path.join(__dirname, 'clip-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  rec.loadFile(path.join(__dirname, '..', 'src', 'clip.html'));
  rec.on('closed', () => { rec = null; ready = false; sourceId = null; });
  scheduleFind(5000); // gra potrzebuje chwili, żeby otworzyć okno
}

function stop() {
  clearTimeout(findTimer);
  sourceId = null;
  for (const p of pending.values()) p.resolve({ error: 'Nagrywanie zatrzymane' });
  pending.clear();
  if (rec) { try { rec.destroy(); } catch { /* ignore */ } rec = null; }
}

/** Zapis ostatnich sekund do <gameDir>/clips. */
function save(gameDir) {
  return new Promise(resolve => {
    if (!rec || !ready) { resolve({ error: 'Klipy są wyłączone' }); return; }
    const reqId = ++reqSeq;
    pending.set(reqId, { dir: gameDir, resolve });
    rec.webContents.send('clip:save', reqId);
    setTimeout(() => { if (pending.has(reqId)) { pending.delete(reqId); resolve({ error: 'Nie udało się zapisać klipu' }); } }, 20000);
  });
}

const active = () => !!rec;

module.exports = { start, stop, save, active };
