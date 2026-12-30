// Logowanie kontem Microsoft (msmc). Token odświeżania szyfrowany przez Windows (safeStorage).
const { safeStorage } = require('electron');
const settings = require('./settings');

let AuthClass = null;
function manager() {
  if (!AuthClass) AuthClass = require('msmc').Auth; // ładowane dopiero przy logowaniu – szybszy start
  return new AuthClass('select_account');
}

function encrypt(text) {
  if (safeStorage.isEncryptionAvailable()) return 'enc:' + safeStorage.encryptString(text).toString('base64');
  return 'raw:' + Buffer.from(text).toString('base64');
}

function decrypt(stored) {
  const [kind, payload] = [stored.slice(0, 4), stored.slice(4)];
  const buf = Buffer.from(payload, 'base64');
  return kind === 'enc:' ? safeStorage.decryptString(buf) : buf.toString();
}

function remember(xbox, mc) {
  const account = { name: mc.profile.name, uuid: mc.profile.id, refresh: encrypt(xbox.save()) };
  settings.setAccount(account);
  return { name: account.name, uuid: account.uuid };
}

function friendly(err) {
  const msg = String(err && (err.message || err.ts || err) || '');
  if (/error\.gui\.closed|closed/i.test(msg)) return new Error('Logowanie anulowane');
  if (/NotOwned|own|profile/i.test(msg)) return new Error('To konto nie ma kupionego Minecrafta (Java Edition)');
  return new Error('Logowanie nie powiodło się: ' + msg);
}

/** Dodatkowe konto do kolejnej gry (Opcje → Kilka gier naraz). */
async function loginAlt() {
  try {
    const xbox = await manager().launch('electron', { width: 520, height: 680, resizable: false, title: 'Void Client – drugie konto Microsoft' });
    const mc = await xbox.getMinecraft();
    const s = settings.get();
    if (s.account && s.account.uuid === mc.profile.id) throw new Error('To jest Twoje główne konto – zaloguj się innym');
    const alt = { name: mc.profile.name, uuid: mc.profile.id, refresh: encrypt(xbox.save()) };
    settings.setAlts([...(s.alts || []).filter(a => a.uuid !== alt.uuid), alt]);
    return { name: alt.name, uuid: alt.uuid };
  } catch (e) {
    if (/główne konto/.test(e.message || '')) throw e;
    throw friendly(e);
  }
}

function removeAlt(uuid) {
  settings.setAlts((settings.get().alts || []).filter(a => a.uuid !== uuid));
}

async function login() {
  try {
    const xbox = await manager().launch('electron', { width: 520, height: 680, resizable: false, title: 'Void Client – logowanie Microsoft' });
    const mc = await xbox.getMinecraft();
    return remember(xbox, mc);
  } catch (e) {
    throw friendly(e);
  }
}

function logout() {
  settings.setAccount(null);
}

/** Zwraca dane logowania dla minecraft-launcher-core, odświeżając token. */
async function getLaunchAuth(uuid) {
  const s = settings.get();
  const alt = uuid && (!s.account || uuid !== s.account.uuid) ? (s.alts || []).find(a => a.uuid === uuid) : null;
  if (uuid && !alt && (!s.account || uuid !== s.account.uuid)) throw new Error('Nie ma już tego konta – dodaj je ponownie w Opcjach');
  const acc = alt || s.account;
  if (!acc || !acc.refresh) throw new Error('Najpierw zaloguj się kontem Microsoft (prawy górny róg)');
  try {
    const xbox = await manager().refresh(decrypt(acc.refresh));
    const mc = await xbox.getMinecraft();
    if (alt) settings.setAlts((settings.get().alts || []).map(a => a.uuid === alt.uuid ? { name: mc.profile.name, uuid: mc.profile.id, refresh: encrypt(xbox.save()) } : a));
    else remember(xbox, mc);
    return mc.mclc();
  } catch (e) {
    throw new Error('Sesja wygasła – zaloguj się ponownie. (' + (e.message || e) + ')');
  }
}

/** Aktualny token Minecrafta (np. do zmiany skina). */
async function getAccessToken() {
  const auth = await getLaunchAuth();
  return auth.access_token;
}

module.exports = { login, loginAlt, removeAlt, logout, getLaunchAuth, getAccessToken };
