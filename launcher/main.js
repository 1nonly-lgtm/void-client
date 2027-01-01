// Void Client – proces główny. Ciężkie moduły ładowane dopiero, gdy są potrzebne (szybki start).
const { app, BrowserWindow, ipcMain, shell, Tray, Menu, nativeImage, dialog, Notification } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.exit(0);
// Szybki start: launcher startuje z Windows ukryty w zasobniku, więc otwiera się od razu.
const START_HIDDEN = process.argv.includes('--hidden');

app.commandLine.appendSwitch('disable-features', 'HardwareMediaKeyHandling,MediaSessionService,SpareRendererForSitePerProcess');
const BETA = require('./package.json').voidBeta === true; // wersja testowa 2.0 – osobna instalacja i osobne aktualizacje
app.setAppUserModelId(BETA ? 'dev.oneonly.voidclient.testowa' : 'dev.oneonly.voidclient');

const settings = require('./lib/settings');

// Aplikacja „Void Client” na Discordzie – nazwa i logo w statusie graczy.
const DISCORD_APP_ID = '1569289556715634694';
let win = null;
let tray = null;
let running = null; // najnowsza gra: { proc, profile, mc, since } – od niej status Discorda
const games = new Map(); // wszystkie uruchomione gry (Opcje → Kilka gier naraz)
let gameSeq = 0;

function lazy(name) {
  return require('./lib/' + name);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180,
    height: 720,
    minWidth: 980,
    minHeight: 620,
    frame: false,
    show: false,
    backgroundColor: '#07040f',
    title: 'Void Client',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: true
    }
  });
  win.once('ready-to-show', () => { if (!START_HIDDEN) win.show(); else ensureTray(); });
  // Przy szybkim starcie zamknięcie okna tylko je chowa – ponowne otwarcie jest natychmiastowe.
  win.on('close', e => {
    if (!quitting && settings.get().quickStart) { e.preventDefault(); win.hide(); ensureTray(); discordUpdate(); }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
}

function send(channel, data) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, data);
}

let quitting = false;
app.on('before-quit', () => { quitting = true; });

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  if (tray && !settings.get().quickStart) { tray.destroy(); tray = null; }
  discordUpdate();
}

function ensureTray() {
  if (tray) { tray.setToolTip(running ? 'Void Client – gra uruchomiona' : 'Void Client'); return; }
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip(running ? 'Void Client – gra uruchomiona' : 'Void Client');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Pokaż Void Client', click: showWindow },
    { type: 'separator' },
    { label: 'Zamknij launcher', click: () => { quitting = true; app.quit(); } }
  ]));
  tray.on('click', showWindow);
}

function hideToTray() {
  if (!win) return;
  win.hide();
  ensureTray();
}

/** Szybki start: uruchamianie z Windows (ukryty) – włączane w Opcjach. */
function applyQuickStart() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  try { const s = settings.get(); app.setLoginItemSettings({ openAtLogin: !!(s.quickStart || s.autostart), args: ['--hidden'] }); } catch (e) { console.warn('Autostart:', e.message); }
}

// ───────── Discord ─────────

let discordTimer = null;

/** Buduje status z tego, co wiadomo: profil, wersja, serwer i FPS (te dwa wysyła mod Void Client). */
function discordUpdate() {
  clearTimeout(discordTimer);
  discordTimer = setTimeout(discordApply, 300); // kilka zmian naraz = jedna aktualizacja
}

function discordApply() {
  const s = settings.get();
  const discord = lazy('discord');
  if (!s.discord) { discord.stop(); return; }
  discord.start(DISCORD_APP_ID);
  if (!running && win && !win.isVisible()) { discord.stop(); return; } // launcher czeka w tle – bez statusu
  if (!running) {
    const profile = s.profiles.find(p => p.id === s.selectedProfile) || s.profiles[0];
    discord.set({
      details: 'W menu launchera',
      state: `${profile.name} · ${profile.mc === 'latest' ? 'najnowsza' : profile.mc}`
    });
    return;
  }
  const st = running.status || {};
  let where;
  if (st.srv === 'sp') where = 'Świat jednoosobowy';
  else if (st.srv && st.srv !== 'mp') where = s.discordServer ? 'Serwer: ' + st.srv : 'Gra na serwerze';
  else if (st.srv === 'mp') where = 'Gra na serwerze';
  else where = 'W menu gry';
  const parts = [where];
  if (s.discordFps && st.fps > 0) parts.push(st.fps + ' FPS');
  discord.set({
    details: `Minecraft ${running.mc} · ${running.profile.name}`,
    state: parts.join(' · '),
    since: running.since
  });
}

// ───────── IPC ─────────

ipcMain.handle('settings:get', () => settings.publicView());
// Kosmetyki: po zmianie wysyłamy je na konto (z opóźnieniem, żeby klikanie po liście nie spamowało serwera).
let cosmeticsTimer = null;
function syncCosmetics() {
  clearTimeout(cosmeticsTimer);
  cosmeticsTimer = setTimeout(() => {
    const s = settings.get();
    if (!s.account) return;
    lazy('friends').saveCosmetics({ ...(s.cosmetics || {}), emoteSlots: s.emoteSlots || [] })
      .catch(e => console.warn('Kosmetyki na koncie:', e.message));
  }, 1500);
}

ipcMain.handle('settings:set', (_, patch) => {
  if (patch && ('cosmetics' in patch || 'emoteSlots' in patch)) syncCosmetics();
  const out = settings.update(patch);
  if (patch && 'autostart' in patch && !('quickStart' in patch)) applyQuickStart();
  if (patch && 'quickStart' in patch) {
    applyQuickStart();
    if (!patch.quickStart && tray && !running && win && win.isVisible()) { tray.destroy(); tray = null; }
  }
  if (patch && ['discord', 'selectedProfile', 'discordServer', 'discordFps', 'profiles'].some(k => k in patch)) discordUpdate();
  return out;
});

ipcMain.on('win:min', () => win && win.minimize());
ipcMain.on('win:close', () => { if (settings.get().quickStart && win) win.close(); else app.quit(); });

ipcMain.handle('versions:list', () => lazy('game').listVersions());

ipcMain.handle('auth:login', async () => { const a = await lazy('auth').login(); lazy('friends').reset(); setTimeout(friendsTick, 500); return a; });
ipcMain.handle('auth:logout', () => { lazy('auth').logout(); lazy('friends').reset(); setTimeout(friendsTick, 100); });
ipcMain.handle('skin:get', () => {
  const acc = settings.get().account;
  return acc ? lazy('skin').getSkin(acc.uuid) : null;
});
ipcMain.handle('skin:change', async (_, { slim }) => {
  const acc = settings.get().account;
  if (!acc) throw new Error('Najpierw zaloguj się kontem Microsoft');
  const pick = await dialog.showOpenDialog(win, {
    title: 'Wybierz skin (PNG 64×64)',
    filters: [{ name: 'Skin PNG', extensions: ['png'] }],
    properties: ['openFile']
  });
  if (pick.canceled || !pick.filePaths[0]) return null;
  const token = await lazy('auth').getAccessToken();
  return lazy('skin').uploadSkin(acc.uuid, pick.filePaths[0], slim, token);
});
// ───────── Biblioteka skinów (lib/skinlib.js) ─────────
ipcMain.handle('skins:list', () => lazy('skinlib').list());
ipcMain.handle('skins:addFile', async (_, { slim }) => {
  const pick = await dialog.showOpenDialog(win, { title: 'Dodaj skiny do biblioteki (PNG 64×64)', filters: [{ name: 'Skin PNG', extensions: ['png'] }], properties: ['openFile', 'multiSelections'] });
  if (pick.canceled) return { added: 0, errors: [] };
  let added = 0; const errors = [];
  for (const f of pick.filePaths.slice(0, 30)) { try { const r = lazy('skinlib').addFile(f, slim); if (!r.duplicate) added++; } catch (e) { errors.push(require('path').basename(f) + ': ' + e.message); } }
  return { added, errors };
});
ipcMain.handle('skins:addCurrent', async () => {
  const acc = settings.get().account;
  if (!acc) throw new Error('Najpierw zaloguj się kontem Microsoft');
  const cur = await lazy('skin').getSkin(acc.uuid);
  if (!cur || !cur.skin) throw new Error('Nie udało się pobrać obecnego skina');
  return lazy('skinlib').addDataUrl(cur.skin, 'Skin ' + new Date().toLocaleDateString('pl-PL'), cur.slim);
});
ipcMain.handle('skins:remove', (_, id) => lazy('skinlib').remove(id));
ipcMain.handle('skins:update', (_, { id, patch }) => lazy('skinlib').update(id, patch || {}));
ipcMain.handle('skins:apply', async (_, id) => {
  const acc = settings.get().account;
  if (!acc) throw new Error('Najpierw zaloguj się kontem Microsoft');
  const it = lazy('skinlib').get(id);
  const token = await lazy('auth').getAccessToken();
  return lazy('skin').uploadSkin(acc.uuid, it.file, it.slim, token);
});
ipcMain.handle('void:supported', (_, mc) => !!lazy('game').voidBuildFor(mc));

// ───────── Paczki zasobów profilu (lib/packs.js) ─────────
const packsBusy = id => [...games.values()].some(g => g.profile && g.profile.id === id);
ipcMain.handle('packs:list', (_, id) => ({ ...lazy('packs').list(lazy('game').instanceDir(id)), running: packsBusy(id) }));
ipcMain.handle('packs:set', (_, { profileId, enabled }) => {
  if (packsBusy(profileId)) throw new Error('Zamknij grę tego profilu – gra przy wyjściu nadpisze listę paczek');
  return lazy('packs').setEnabled(lazy('game').instanceDir(profileId), enabled);
});
ipcMain.handle('packs:trash', async (_, { profileId, file }) => {
  const path = require('path');
  if (typeof file !== 'string' || !file || file !== path.basename(file) || file.startsWith('.')) throw new Error('Zła nazwa paczki');
  const dir = lazy('game').instanceDir(profileId);
  const full = path.join(dir, 'resourcepacks', file);
  if (!require('fs').existsSync(full)) return { ok: true };
  await shell.trashItem(full); // do kosza – da się przywrócić
  if (!packsBusy(profileId)) {
    const p = lazy('packs');
    p.setEnabled(dir, p.list(dir).enabled.filter(x => x !== 'file/' + file));
  }
  return { ok: true };
});
ipcMain.handle('packs:folder', (_, id) => {
  const dir = require('path').join(lazy('game').instanceDir(id), 'resourcepacks');
  require('fs').mkdirSync(dir, { recursive: true });
  return shell.openPath(dir);
});

ipcMain.handle('profile:folder', (_, id) => {
  const dir = lazy('game').instanceDir(id);
  require('fs').mkdirSync(dir, { recursive: true });
  return shell.openPath(dir);
});

ipcMain.handle('open:url', (_, url) => {
  if (/^https:\/\//.test(url)) shell.openExternal(url);
});

function profileById(id) {
  const s = settings.get();
  const p = s.profiles.find(x => x.id === id);
  if (!p) throw new Error('Nie znaleziono profilu');
  return p;
}

async function profileMc(p) {
  return p.mc === 'latest' ? (await lazy('game').listVersions()).latest : p.mc;
}

ipcMain.handle('modrinth:search', async (_, { query, type, profileId, offset }) => {
  const p = profileById(profileId);
  return lazy('modrinth').search({ query, type, mc: await profileMc(p), loader: p.loader, offset });
});

ipcMain.handle('modrinth:install', async (_, { projectId, type, profileId, title }) => {
  const p = profileById(profileId);
  return lazy('modrinth').install({
    projectId, type, title, mc: await profileMc(p), loader: p.loader, instanceDir: lazy('game').instanceDir(p.id)
  });
});

ipcMain.handle('modrinth:installed', (_, profileId) => lazy('modrinth').listInstalled(lazy('game').instanceDir(profileId)));
ipcMain.handle('local:add', (_, { profileId, paths }) => {
  const p = profileById(profileId);
  const list = (Array.isArray(paths) ? paths : []).filter(x => typeof x === 'string' && x).slice(0, 50);
  return lazy('local').add(list, p, lazy('game').instanceDir(p.id), lazy('modrinth'));
});
ipcMain.handle('modrinth:remove', (_, { projectId, profileId }) => lazy('modrinth').remove(projectId, lazy('game').instanceDir(profileId)));

ipcMain.handle('game:launch', async (_, arg) => {
  const s = settings.get();
  const profileId = typeof arg === 'string' ? arg : arg && arg.profileId;
  if (games.size && !s.multiGame) throw new Error('Gra już działa. Kilka gier naraz włączysz w Opcjach.');
  if (games.size >= 4) throw new Error('Naraz mogą działać maksymalnie 4 gry');
  const profile = profileById(profileId);
  const first = games.size === 0;
  const emit = d => send('game:progress', d);
  const g = { profile, status: {} }; // ta gra – jej status czytamy z jej logu
  const { proc, mc } = await lazy('game').launch(profile, s, emit, line => {
    const running = g; // zmienna lokalna: status tej konkretnej gry
    if (!running.proc) return;
    // Mod Void Client co 5 s wypisuje: [VoidStatus] srv=<adres|sp|mp|> fps=<liczba>
    // Klawisz klipu w grze – zapis ostatnich 30 s (lib/clips.js). Błąd trafia do pliku, który gra czyta.
    if (line.includes('[VoidClip] save')) {
      const dir = lazy('game').instanceDir(profile.id);
      const fail = msg => { try { const fs = require('fs'); fs.mkdirSync(path.join(dir, 'clips'), { recursive: true }); fs.writeFileSync(path.join(dir, 'clips', 'last-error.txt'), msg); } catch { /* ignore */ } };
      if (!lazy('clips').active()) fail('Klipy są wyłączone – włącz je w launcherze: Opcje → Klipy (ostatnie 30 s)');
      else lazy('clips').save(dir).then(r => { if (r.error) fail(r.error); else send('clip:saved', { file: r.file, secs: r.secs }); });
      return;
    }
    let m = /\[VoidStatus\] srv=(\S*) fps=(\d+)/.exec(line);
    if (m) {
      const prev = running.status || {};
      running.status = { srv: m[1], fps: Number(m[2]) };
      running.modStatus = true;
      if (prev.srv !== m[1] || settings.get().discordFps) discordUpdate();
      return;
    }
    if (running.modStatus) return;
    // Bez moda (np. vanilla) – serwer z logu gry
    m = /Connecting to ([^,\s]+),?\s*(\d+)?/.exec(line);
    if (m) { running.status = { srv: m[1] }; discordUpdate(); return; }
    if (/Starting integrated minecraft server/i.test(line)) { running.status = { srv: 'sp' }; discordUpdate(); return; }
    if (/Stopping server|Disconnected from|lost connection/i.test(line)) { running.status = {}; discordUpdate(); }
  });

  // Wyższy priorytet procesu gry w Windows = mniej przycięć, gdy w tle coś działa.
  if (s.highPriority !== false) try {
    const os = require('os');
    os.setPriority(proc.pid, os.constants.priority.PRIORITY_ABOVE_NORMAL);
  } catch { /* brak uprawnień – gra działa normalnie */ }

  Object.assign(g, { proc, mc, since: Date.now() });
  const gid = ++gameSeq;
  games.set(gid, g);
  running = g;
  if (s.clips) try { lazy('clips').start({ seconds: s.clipSeconds }); } catch (e) { console.warn('Klipy:', e.message); }
  if (first && settings.get().spotify !== false) try { lazy('media').start(); } catch (e) { console.warn('Spotify:', e.message); }
  send('game:state', { state: 'running', since: games.values().next().value.since, count: games.size });
  discordUpdate();
  setTimeout(friendsTick, 1000);

  if (first && (s.afterLaunch === 'hide' || (s.afterLaunch === 'close' && s.clips))) hideToTray(); // klipy nagrywa launcher – nie zamykamy go
  else if (first && s.afterLaunch === 'close' && !s.multiGame) setTimeout(() => app.quit(), 1500);

  const launchedAt = Date.now();
  proc.on('close', code => {
    games.delete(gid);
    try { lazy('packs').applyPending(lazy('game').instanceDir(profile.id)); } catch { /* nic */ }
    running = [...games.values()].pop() || null;
    let crash = null;
    if (code && code !== 0) {
      try { crash = lazy('crash').analyze(lazy('game').instanceDir(profile.id), launchedAt); } catch (e) { console.warn('Crash:', e.message); }
    }
    if (running) { // inne gry dalej działają
      send('game:state', { state: 'running', since: games.values().next().value.since, count: games.size, code, crash, profileId: profile.id });
      discordUpdate();
      return;
    }
    try { lazy('media').stop(); } catch { /* ignore */ }
    try { lazy('clips').stop(); } catch { /* ignore */ }
    send('game:state', { state: 'closed', code, crash, profileId: profile.id });
    discordUpdate();
    setTimeout(friendsTick, 1000);
    if (settings.get().afterLaunch === 'hide') showWindow();
    else if (tray) ensureTray();
  });
  return { ok: true };
});

// ───────── Aktualizacje (z wydań na GitHubie) ─────────

let updateReady = false;
let updateFile = null; // pobrany instalator nowej wersji

function setupUpdates() {
  if (!app.isPackaged) return;
  let autoUpdater;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch {
    return;
  }
  autoUpdater.autoDownload = true;
  if (BETA) { autoUpdater.allowPrerelease = true; autoUpdater.channel = 'beta'; } // beta bierze tylko wydania testowe
  // Bez cichej instalacji przy zamykaniu – na części komputerów Windows prosi wtedy o zgodę
  // i cicha instalacja po cichu się wysypuje. Instalator uruchamiamy sami (niżej).
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.on('update-available', info => send('update:state', { state: 'downloading', version: info.version }));
  autoUpdater.on('download-progress', p => send('update:state', { state: 'downloading', percent: Math.round(p.percent) }));
  autoUpdater.on('update-downloaded', info => {
    updateReady = true;
    updateFile = info.downloadedFile || null;
    send('update:state', { state: 'ready', version: info.version });
  });
  autoUpdater.on('error', e => console.warn('Aktualizacja niedostępna:', e && e.message));
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, 60 * 60 * 1000); // co godzinę, jeśli launcher jest długo otwarty
}

const RELEASES = 'https://github.com/1nonly-lgtm/void-client/releases/latest';

/**
 * Uruchamia zwykły instalator (z paskiem postępu) i zamyka launcher.
 * „start” przez cmd = Windows sam obsłuży pytanie o zgodę (UAC), a 2 s opóźnienia
 * dają launcherowi czas na zamknięcie, zanim instalator zacznie podmieniać pliki.
 * Po instalacji instalator sam włącza nową wersję.
 */
ipcMain.handle('update:install', () => {
  if (!updateReady || running) return false;
  const fs = require('fs');
  if (!updateFile || !fs.existsSync(updateFile)) {
    shell.openExternal(RELEASES);
    return 'manual';
  }
  try {
    const { spawn } = require('child_process');
    // ping = ok. 2 s czekania (timeout nie działa bez konsoli); /s + verbatim = poprawne cudzysłowy przy spacjach w ścieżce
    const cmd = `"ping -n 3 127.0.0.1 >nul & start "" "${updateFile}""`;
    const child = spawn('cmd.exe', ['/d', '/s', '/c', cmd], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
      windowsVerbatimArguments: true
    });
    child.unref();
  } catch (e) {
    console.warn('Nie udało się uruchomić instalatora', e);
    shell.openExternal(RELEASES);
    return 'manual';
  }
  try { lazy('discord').stop(); } catch { /* ignore */ }
  setTimeout(() => app.exit(0), 300);
  return true;
});

ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('app:beta', () => BETA);
ipcMain.handle('import:stable', () => {
  if (running) throw new Error('Zamknij grę przed przenoszeniem ustawień');
  const ids = settings.importStableNow();
  const game = lazy('game');
  const copied = ids.filter(id => game.importStableInstance(id, game.instanceDir(id), true)).length;
  return { profiles: ids.length, copied, settings: settings.publicView() };
});
// Lekarz gry (lib/doctor.js): przegląd profilu i naprawy jednym kliknięciem.
ipcMain.handle('doctor:check', async (_, profileId) => {
  const p = profileById(profileId);
  return lazy('doctor').checkup(lazy('game').instanceDir(p.id), await profileMc(p), settings.get(), lazy('game').ROOT);
});
ipcMain.handle('doctor:fix', async (_, { profileId, action, arg } = {}) => {
  const p = profileById(profileId);
  const dir = lazy('game').instanceDir(p.id);
  const { shell } = require('electron');
  switch (action) {
    case 'ram': settings.update({ ram: Math.max(2, Math.min(32, Number(arg) || 4)) }); return 'Ustawiono ' + settings.get().ram + ' GB RAM-u';
    case 'ramUp': settings.update({ ram: Math.min(Math.max(2, Math.floor(require('os').totalmem() / 1024 ** 3) - 2), (Number(settings.get().ram) || 4) + 2) }); return 'Gra ma teraz ' + settings.get().ram + ' GB RAM-u';
    case 'disable': return 'Wyłączono ' + lazy('crash').disable(dir, arg);
    case 'install': {
      const names = await lazy('modrinth').install({ projectId: String(arg), type: 'mod', mc: await profileMc(p), loader: p.loader, instanceDir: dir });
      return 'Pobrano: ' + names.join(', ');
    }
    case 'clean': return 'Zwolniono ' + lazy('doctor').clean(lazy('game').ROOT, dir) + ' MB';
    case 'folder': { const f = require('path').resolve(dir, String(arg || '.')); require('fs').mkdirSync(f, { recursive: true }); shell.openPath(f); return null; }
    case 'url': if (/^https:\/\/(www\.)?(nvidia|amd|intel)\./.test(String(arg))) shell.openExternal(String(arg)); return null;
    default: throw new Error('Nieznana naprawa');
  }
});
ipcMain.handle('crash:disable', (_, { profileId, file }) => lazy('crash').disable(lazy('game').instanceDir(profileById(profileId).id), file));

// ───────── Start ─────────

app.on('second-instance', showWindow);
// ───────── Znajomi z Void Client ─────────
// Co minutę: „jestem online” (i czy gram), potem lista znajomych. Gdy znajomy odpali grę – powiadomienie.

let friends = [];
let friendsError = '';
const playingBefore = new Map();
let friendsTimer = null;

async function friendsTick() {
  clearTimeout(friendsTimer);
  friendsTimer = setTimeout(friendsTick, 60 * 1000);
  if (!settings.get().account) { friends = []; friendsError = ''; send('friends:update', { list: [], error: '' }); return; }
  try {
    const f = lazy('friends');
    await f.heartbeat(!!running);
    friends = await f.list();
    friendsError = '';
    for (const fr of friends) {
      const was = playingBefore.get(fr.uuid);
      if (fr.playing && was === false && Notification.isSupported()) {
        new Notification({ title: 'Void Client', body: fr.name + ' właśnie odpalił Minecrafta', icon: path.join(__dirname, 'build', 'icon.png'), silent: false }).show();
      }
      playingBefore.set(fr.uuid, !!fr.playing);
    }
  } catch (e) {
    friendsError = e.message || String(e);
  }
  send('friends:update', { list: friends, error: friendsError });
}

ipcMain.handle('friends:list', () => ({ list: friends, error: friendsError }));
ipcMain.handle('friends:refresh', async () => { await friendsTick(); return { list: friends, error: friendsError }; });
ipcMain.handle('friends:add', async (_, name) => { const n = await lazy('friends').add(name); friendsTick(); return n; });
ipcMain.handle('friends:remove', async (_, uuid) => { await lazy('friends').remove(uuid); friendsTick(); });

// ───────── Czat ze znajomymi ─────────
// Co kilka sekund sprawdzamy nieprzeczytane wiadomości (licznik przy znajomym, powiadomienie w Windows).
let inbox = [];
let inboxSeen = 0;   // najwyższe id, o którym już powiadomiliśmy
let chatTimer = null;
async function chatTick() {
  clearTimeout(chatTimer);
  const visible = !!(win && win.isVisible() && !win.isMinimized());
  chatTimer = setTimeout(chatTick, visible ? 6000 : 15000);
  if (!settings.get().account) { inbox = []; return; }
  try {
    inbox = await lazy('friends').msgInbox();
  } catch { return; } // brak sieci albo czat jeszcze niewłączony na serwerze
  const fresh = inbox.filter(m => m.id > inboxSeen);
  if (inboxSeen && fresh.length && !games.size && !(win && win.isFocused())) {
    const m = fresh[fresh.length - 1];
    try {
      const { Notification } = require('electron');
      if (Notification.isSupported()) {
        const n = new Notification({ title: m.name + ' – Void Client', body: String(m.body).slice(0, 140), silent: false });
        n.on('click', () => { showWindow(); send('chat:open', m.sender); });
        n.show();
      }
    } catch { /* bez powiadomienia */ }
  }
  if (inbox.length) inboxSeen = Math.max(inboxSeen, ...inbox.map(m => m.id));
  else if (!inboxSeen) inboxSeen = 1;
  send('chat:inbox', inbox);
}
ipcMain.handle('chat:inbox', () => inbox);
// Dźwięki w stylu Minecrafta – z plików gry na dysku (lib/mcsounds.js). Null, gdy gry jeszcze nie było.
ipcMain.handle('sfx:mc', () => {
  const s = lazy('mcsounds').load(lazy('game').ROOT);
  if (!s) return null;
  const out = {};
  for (const [k, b] of Object.entries(s)) out[k] = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  return out;
});
ipcMain.handle('sfx:mcEvents', (_, list) => {
  const s = lazy('mcsounds').events(lazy('game').ROOT, Array.isArray(list) ? list : []);
  const out = {};
  for (const [k, b] of Object.entries(s)) out[k] = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  return out;
});
ipcMain.handle('chat:list', async (_, { uuid, after } = {}) => {
  const msgs = await lazy('friends').msgList(uuid, after);
  inbox = inbox.filter(m => m.sender !== uuid);
  send('chat:inbox', inbox);
  return msgs;
});
ipcMain.handle('chat:send', async (_, { uuid, body } = {}) => lazy('friends').msgSend(uuid, body));

app.whenReady().then(() => {
  createWindow();
  applyQuickStart();
  // Discord startuje po pokazaniu okna, żeby nie spowalniać uruchamiania.
  setTimeout(discordUpdate, 1500);
  // Sprawdzanie aktualizacji w tle, gdy okno już działa.
  setTimeout(setupUpdates, 4000);
  setTimeout(friendsTick, 2500);
  setTimeout(chatTick, 4000);
});
app.on('window-all-closed', () => {
  if (!running && !settings.get().quickStart) app.quit();
});
app.on('before-quit', () => {
  try { lazy('discord').stop(); } catch { /* ignore */ }
});
