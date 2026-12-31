// Wersje gry, Java, Fabric i samo uruchamianie (minecraft-launcher-core).
const { app } = require('electron');
const fs = require('fs');
const path = require('path');
const { getJson, download, pool, exists } = require('./net');

const ROOT = path.join(app.getPath('appData'), require('../package.json').voidBeta === true ? '.voidclient-beta' : '.voidclient');
const MANIFEST = 'https://piston-meta.mojang.com/mc/game/version_manifest_v2.json';
const JAVA_ALL = 'https://launchermeta.mojang.com/v1/products/java-runtime/2ec0cc96c44e5a76b9c8b7c39df7210883d12871/all.json';
// Które wydanie moda Void Client pasuje do której wersji gry: [od (włącznie), do (bez), plik].
const VOID_BUILDS = [
  ['1.20', '1.20.2', '1.20.1'],
  ['1.20.2', '1.20.5', '1.20.4'],
  ['1.20.5', '1.21', '1.20.6'],
  ['1.21', '1.21.2', '1.21.1'],
  ['1.21.2', '1.21.5', '1.21.4'],
  ['1.21.5', '1.21.6', '1.21.5'],
  ['1.21.6', '1.21.9', '1.21.8'],
  ['1.21.9', '1.21.11', '1.21.10'],
  ['1.21.11', '1.22', '1.21.11'],
  ['26.1', '26.2', '26.1.2']
];

function cmpVersion(a, b) {
  const pa = String(a).split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

/** Nazwa pliku moda dla danej wersji gry albo null. */
function voidBuildFor(mc) {
  const hit = VOID_BUILDS.find(([from, to]) => cmpVersion(mc, from) >= 0 && cmpVersion(mc, to) < 0);
  return hit ? `voidclient-${hit[2]}.jar` : null;
}

// Flagi Javy pod płynność (G1GC, krótkie pauzy GC = mniej przycięć).
const JVM_FLAGS = [
  '-XX:+UseG1GC',
  '-XX:+ParallelRefProcEnabled',
  '-XX:MaxGCPauseMillis=40',
  '-XX:+UnlockExperimentalVMOptions',
  '-XX:+DisableExplicitGC',
  '-XX:G1NewSizePercent=30',
  '-XX:G1MaxNewSizePercent=40',
  '-XX:G1HeapRegionSize=8M',
  '-XX:G1ReservePercent=20',
  '-XX:G1HeapWastePercent=5',
  '-XX:G1MixedGCCountTarget=4',
  '-XX:InitiatingHeapOccupancyPercent=15',
  '-XX:G1MixedGCLiveThresholdPercent=90',
  '-XX:SurvivorRatio=32',
  '-XX:+PerfDisableSharedMem',
  '-XX:MaxTenuringThreshold=1'
];

/** Flagi JVM: G1 (domyślnie) albo ZGC generacyjny na Javie 21+ („Płynność bez przycięć”). */
function jvmArgs(s, vjson, mc) {
  const major = Number(vjson && vjson.javaVersion && vjson.javaVersion.majorVersion) || 8;
  const out = [];
  // Szybszy start gry: Java zapisuje wczytane klasy do pliku i przy następnym starcie bierze je gotowe
  // (CDS, Java 19+). Gdy plik nie pasuje – np. po aktualizacji Javy – tworzy go od nowa sama.
  if (s.fastBoot !== false && major >= 19) {
    const dir = path.join(ROOT, 'cache', 'cds');
    try { fs.mkdirSync(dir, { recursive: true }); } catch { /* ignore */ }
    out.push('-XX:+AutoCreateSharedArchive', '-XX:SharedArchiveFile=' + path.join(dir, `${String(mc).replace(/[^\w.-]/g, '_')}-j${major}.jsa`));
  }
  if (!s.jvmFlags) return out;
  if (s.smoothGC !== false && major >= 21) {
    const z = ['-XX:+UseZGC', '-XX:+AlwaysPreTouch', '-XX:+DisableExplicitGC', '-XX:+PerfDisableSharedMem'];
    if (major < 24) z.splice(1, 0, '-XX:+ZGenerational'); // od Javy 24 ZGC jest zawsze generacyjny
    return out.concat(z);
  }
  return out.concat(JVM_FLAGS);
}

/** Wersja testowa: przy pierwszym starcie profilu kopiuje folder gry ze zwykłego launchera
 *  (ustawienia gry, Void Client, światy, serwery, mody, shadery) – bez logów i raportów. */
function importStableInstance(id, dir, force = false) {
  if (require('../package.json').voidBeta !== true || (!force && fs.existsSync(dir))) return false;
  const old = path.join(app.getPath('appData'), '.voidclient', 'instances', id.replace(/[^a-z0-9_-]/gi, '_'));
  if (!fs.existsSync(old)) return false;
  try {
    fs.cpSync(old, dir, { recursive: true, force: true, filter: src => !/[\\/](logs|crash-reports)([\\/]|$)/.test(path.relative(old, src) ? '/' + path.relative(old, src) : '') });
    return true;
  } catch (e) { console.warn('Import profilu:', e.message); return false; }
}

const instanceDir = id => path.join(ROOT, 'instances', id.replace(/[^a-z0-9_-]/gi, '_'));

// ───────── Wersje ─────────

let manifestCache = null;
async function manifest() {
  if (manifestCache) return manifestCache;
  const cacheFile = path.join(ROOT, 'cache', 'version_manifest_v2.json');
  try {
    manifestCache = await getJson(MANIFEST);
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify(manifestCache));
  } catch (e) {
    if (!exists(cacheFile)) throw e; // brak internetu i brak kopii
    manifestCache = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  }
  return manifestCache;
}

async function listVersions() {
  const m = await manifest();
  return { latest: m.latest.release, releases: m.versions.filter(v => v.type === 'release').map(v => v.id) };
}

async function resolveMc(mc) {
  return mc === 'latest' ? (await manifest()).latest.release : mc;
}

async function versionJson(mc) {
  const file = path.join(ROOT, 'versions', mc, `${mc}.json`);
  if (exists(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const entry = (await manifest()).versions.find(v => v.id === mc);
  if (!entry) throw new Error(`Nie ma wersji ${mc}`);
  const json = await getJson(entry.url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(json));
  return json;
}

// ───────── Java (oficjalne paczki od Mojang) ─────────

async function ensureJava(component, emit) {
  const dir = path.join(ROOT, 'runtime', component);
  const javaw = path.join(dir, 'bin', 'javaw.exe');
  if (exists(path.join(dir, '.ok')) && exists(javaw)) return javaw;

  emit({ text: 'Pobieranie Javy…', cur: 0, total: 1 });
  const all = await getJson(JAVA_ALL);
  const platform = process.arch === 'arm64' ? 'windows-arm64' : process.arch === 'ia32' ? 'windows-x86' : 'windows-x64';
  const entry = all[platform] && all[platform][component] && all[platform][component][0];
  if (!entry) throw new Error(`Brak Javy (${component}) dla tego systemu`);
  const man = await getJson(entry.manifest.url);
  const files = Object.entries(man.files).filter(([, f]) => f.type === 'file');
  let done = 0;
  await pool(files, 16, async ([rel, f]) => {
    const dest = path.join(dir, rel);
    if (!exists(dest)) await download(f.downloads.raw.url, dest, f.downloads.raw.sha1);
    done++;
    if (done % 8 === 0 || done === files.length) emit({ text: 'Pobieranie Javy…', cur: done, total: files.length });
  });
  fs.writeFileSync(path.join(dir, '.ok'), entry.version.name || 'ok');
  return javaw;
}

// ───────── Fabric ─────────

async function ensureFabric(mc) {
  const versionsDir = path.join(ROOT, 'versions');
  try {
    const loaders = await getJson(`https://meta.fabricmc.net/v2/versions/loader/${mc}`);
    const pick = loaders.find(l => l.loader.stable) || loaders[0];
    if (!pick) throw new Error(`Fabric nie wspiera wersji ${mc}`);
    const id = `fabric-loader-${pick.loader.version}-${mc}`;
    const file = path.join(versionsDir, id, `${id}.json`);
    if (!exists(file)) {
      const profile = await getJson(`https://meta.fabricmc.net/v2/versions/loader/${mc}/${pick.loader.version}/profile/json`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(profile));
    }
    return id;
  } catch (e) {
    // offline – użyj już pobranego Fabrica
    const local = exists(versionsDir) && fs.readdirSync(versionsDir).filter(d => d.startsWith('fabric-loader-') && d.endsWith('-' + mc)).sort().pop();
    if (local) return local;
    throw e;
  }
}

function voidModSource(file) {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'resources', 'mods', file)
    : path.join(__dirname, '..', 'resources', 'mods', file);
}

function syncVoidMod(dir, enabled, mc) {
  const dest = path.join(dir, 'mods', 'voidclient.jar');
  const file = enabled ? voidBuildFor(mc) : null;
  if (!file) {
    fs.rmSync(dest, { force: true });
    return false;
  }
  const src = voidModSource(file);
  if (!exists(src)) {
    console.warn('Brak pliku moda', file);
    return false;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  // mały plik – kopiujemy, gdy się różni (druga gra z tego samego profilu ma ten plik otwarty i Windows nie da go nadpisać)
  try {
    if (exists(dest) && fs.readFileSync(dest).equals(fs.readFileSync(src))) return true;
  } catch { /* porównanie się nie udało – kopiujemy */ }
  try {
    fs.copyFileSync(src, dest);
  } catch (e) {
    if (!exists(dest)) throw e;
    console.warn('Mod Void Client w użyciu – zostaje obecny plik:', e.message);
  }
  return true;
}

// ───────── Start gry ─────────

const STEP_NAMES = {
  assets: 'Pobieranie zasobów gry…',
  'assets-copy': 'Kopiowanie zasobów…',
  natives: 'Pobieranie natywnych bibliotek…',
  classes: 'Pobieranie bibliotek…',
  'classes-custom': 'Pobieranie bibliotek Fabric…',
  'classes-maven-custom': 'Pobieranie bibliotek Fabric…'
};

/**
 * @param profile profil z ustawień
 * @param s ustawienia
 * @param emit callback postępu: {text, cur, total}
 * @param onLine callback linii logu gry
 */
// Ustawienia grafiki pod FPS – raz na profil z trybem FPS (potem gracz zmienia je w grze, jak chce).
const FPS_OPTIONS = {
  renderDistance: '8',
  simulationDistance: '6',
  graphicsMode: '0',          // Szybka
  ao: 'false',                // bez gładkiego oświetlenia
  renderClouds: '"false"',
  particles: '2',             // minimalne
  entityShadows: 'false',
  biomeBlendRadius: '0',
  mipmapLevels: '0',
  enableVsync: 'false',
  maxFps: '260',              // bez limitu
  entityDistanceScaling: '0.75'
};

const MAX_OPTIONS = { ...FPS_OPTIONS, renderDistance: '6', simulationDistance: '5', entityDistanceScaling: '0.5', maxFps: '260' };

function applyFpsPreset(dir, preset = 'balanced') {
  if (preset === 'quality') return;
  const FPS_OPTIONS_ = preset === 'max' ? MAX_OPTIONS : FPS_OPTIONS;
  const marker = path.join(dir, preset === 'max' ? '.void-fps-preset-max' : '.void-fps-preset');
  if (fs.existsSync(marker)) return;
  try {
    const file = path.join(dir, 'options.txt');
    // plik tworzy gra przy pierwszym uruchomieniu (z numerem wersji) – dopiero wtedy go uzupełniamy
    if (!fs.existsSync(file)) return;
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean);
    const seen = new Set();
    const out = lines.map(l => {
      const k = l.slice(0, l.indexOf(':'));
      if (k in FPS_OPTIONS_) { seen.add(k); return k + ':' + FPS_OPTIONS_[k]; }
      return l;
    });
    for (const [k, v] of Object.entries(FPS_OPTIONS_)) if (!seen.has(k)) out.push(k + ':' + v);
    fs.writeFileSync(file, out.join('\n') + '\n');
    fs.writeFileSync(marker, new Date().toISOString());
  } catch (e) {
    console.warn('Nie udało się ustawić grafiki pod FPS:', e.message);
  }
}

async function launch(profile, s, emit, onLine) {
  emit({ text: 'Logowanie…' });
  const authorization = await require('./auth').getLaunchAuth();

  const mc = await resolveMc(profile.mc);
  emit({ text: 'Sprawdzanie wersji ' + mc + '…' });
  const vjson = await versionJson(mc);
  const javaPath = await ensureJava((vjson.javaVersion && vjson.javaVersion.component) || 'jre-legacy', emit);

  const dir = instanceDir(profile.id);
  importStableInstance(profile.id, dir);
  fs.mkdirSync(dir, { recursive: true });
  // kosmetyki i koło emotek – mod Void Client czyta je przy starcie (config/void-cosmetics.json).
  // Zmiany zrobione w grze (menu → Wygląd → Kosmetyki) najpierw wracają do ustawień launchera.
  try {
    const gameFile = path.join(dir, 'config', 'void-cosmetics-game.json');
    if (fs.existsSync(gameFile)) {
      const g = JSON.parse(fs.readFileSync(gameFile, 'utf8'));
      const patch = {};
      if (g.cosmetics && typeof g.cosmetics === 'object') patch.cosmetics = g.cosmetics;
      if (Array.isArray(g.emoteSlots) && g.emoteSlots.length === 24) patch.emoteSlots = g.emoteSlots;
      require('./settings').update(patch); // zmienia też obiekt s (to te same ustawienia)
      fs.rmSync(gameFile, { force: true });
    }
  } catch (e) { console.warn('Kosmetyki z gry:', e.message); }
  try {
    fs.mkdirSync(path.join(dir, 'config'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'config', 'void-cosmetics.json'), JSON.stringify({
      cosmetics: s.cosmetics || {}, emoteSlots: s.emoteSlots || [], spotify: s.spotify !== false, hud60: s.hud60 !== false
    }, null, 2));
  } catch (e) { console.warn('Kosmetyki:', e.message); }

  let custom;
  if (profile.loader === 'fabric') {
    emit({ text: 'Przygotowanie Fabric…' });
    custom = await ensureFabric(mc);
    const withVoid = syncVoidMod(dir, profile.voidMod, mc);
    const modrinth = require('./modrinth');
    // Nieba Void Client rysuje mod Nuit (na 1.21.10 jego port Horizon) – instaluje się sam razem z Void Client
    const sky = mc === '1.21.10' ? 'horizon-port' : 'nuit';
    const pack = profile.optimize ? modrinth.FPS_PACK.slice() : withVoid ? ['fabric-api'] : [];
    if (withVoid) pack.push(sky);
    // Fast IP Ping: bez wolnego sprawdzania nazwy serwera po IP – wejście na serwer i lista serwerów szybciej o 1–5 s
    if ((withVoid || profile.optimize) && !pack.includes('fast-ip-ping')) pack.push('fast-ip-ping');
    // Kilka gier naraz: w kolejnej grze zmieniasz konto bez restartu (też konto non-premium na serwery offline)
    if (s.multiGame && (withVoid || profile.optimize) && !pack.includes('in-game-account-switcher')) pack.push('in-game-account-switcher');
    // Mody z przełączników w Opcjach: Replay = ReplayMod, HUD w 60 klatkach = Exordium. Wyłączenie je usuwa.
    // OuyCgP8t = ItemPhysic Lite (przedmioty leżą płasko na ziemi)
    const OPTIONAL = { replaymod: !!s.replay, exordium: !!s.hud60, OuyCgP8t: s.itemPhysics !== false };
    const idx = modrinth.readIndex(dir);
    for (const [slug, on] of Object.entries(OPTIONAL)) {
      if (on) pack.push(slug);
      else for (const [id, v] of Object.entries(idx)) if (v.slug === slug && !v.skip) await modrinth.remove(id, dir).catch(() => {});
    }
    if (pack.length) await modrinth.ensurePack(pack, { mc, loader: 'fabric', instanceDir: dir, onStep: text => emit({ text }) });
  }

  if (profile.optimize) applyFpsPreset(dir, s.perfPreset);
  try { require('./packs').applyPending(dir); } catch { /* paczki – przy następnym starcie */ }

  const { Client } = require('minecraft-launcher-core');
  const launcher = new Client();
  const ram = Math.max(1, Math.min(32, Number(s.ram) || 4));

  launcher.on('progress', e => emit({ text: STEP_NAMES[e.type] || 'Pobieranie plików…', cur: e.task, total: e.total }));
  launcher.on('data', chunk => {
    const text = String(chunk);
    // Zabezpieczenie: gdyby pamięć podręczna klas (Szybszy start gry) nie pasowała do tej instalacji
    // i Java odmówiła startu – wyłączamy ją, a kolejne uruchomienie przejdzie normalnie.
    if (s.fastBoot !== false && /\[cds\].*error|Cannot have non-empty directory in paths/i.test(text)) {
      try { require('./settings').update({ fastBoot: false }); } catch { /* ignore */ }
    }
    if (onLine) for (const line of text.split(/\r?\n/)) if (line) onLine(line);
  });
  launcher.on('debug', line => { if (/error/i.test(String(line))) console.warn(String(line)); });

  emit({ text: 'Uruchamianie gry…' });
  const proc = await launcher.launch({
    authorization,
    root: ROOT,
    version: { number: mc, type: 'release', ...(custom ? { custom } : {}) },
    memory: { max: ram + 'G', min: Math.min(2, ram) + 'G' },
    javaPath,
    customArgs: jvmArgs(s, vjson, mc),
    window: s.windowMode === 'full' ? { fullscreen: true } : { width: 1280, height: 720 },
    overrides: {
      gameDirectory: dir,
      cwd: dir, // logi gry (logs/latest.log) mają trafiać do folderu profilu, a nie do głównego folderu launchera
      maxSockets: 32,
      detached: s.afterLaunch === 'close'
    }
  });
  if (!proc) throw new Error('Gra się nie uruchomiła – sprawdź połączenie i spróbuj ponownie');
  return { proc, mc };
}

module.exports = { ROOT, instanceDir, listVersions, launch, voidBuildFor, importStableInstance };
