const { contextBridge, ipcRenderer, webUtils } = require('electron');

const call = async (channel, payload) => {
  try {
    return await ipcRenderer.invoke(channel, payload);
  } catch (e) {
    throw new Error(String(e.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''));
  }
};

contextBridge.exposeInMainWorld('api', {
  getSettings: () => call('settings:get'),
  setSettings: patch => call('settings:set', patch),
  minimize: () => ipcRenderer.send('win:min'),
  close: () => ipcRenderer.send('win:close'),
  versions: () => call('versions:list'),
  login: () => call('auth:login'),
  logout: () => call('auth:logout'),
  skin: () => call('skin:get'),
  changeSkin: slim => call('skin:change', { slim }),
  voidSupported: mc => call('void:supported', mc),
  launch: profileId => call('game:launch', profileId),
  search: opts => call('modrinth:search', opts),
  install: opts => call('modrinth:install', opts),
  installed: profileId => call('modrinth:installed', profileId),
  remove: opts => call('modrinth:remove', opts),
  // przeciągnięte pliki: ścieżka na dysku (Electron 32+ nie ma już File.path)
  pathFor: file => { try { return webUtils.getPathForFile(file); } catch { return ''; } },
  addLocal: (profileId, paths) => call('local:add', { profileId, paths }),
  openFolder: profileId => call('profile:folder', profileId),
  openUrl: url => call('open:url', url),
  onProgress: cb => ipcRenderer.on('game:progress', (_, d) => cb(d)),
  onState: cb => ipcRenderer.on('game:state', (_, d) => cb(d)),
  onUpdate: cb => ipcRenderer.on('update:state', (_, d) => cb(d)),
  installUpdate: () => call('update:install'),
  version: () => call('app:version'),
  friends: () => call('friends:list'),
  refreshFriends: () => call('friends:refresh'),
  addFriend: name => call('friends:add', name),
  removeFriend: uuid => call('friends:remove', uuid),
  disableMod: (profileId, file) => call('crash:disable', { profileId, file }),
  beta: () => call('app:beta'),
  importStable: () => call('import:stable'),
  onFriends: cb => ipcRenderer.on('friends:update', (_, d) => cb(d)),
  chatInbox: () => call('chat:inbox'),
  mcSounds: () => call('sfx:mc'),
  mcEvents: list => call('sfx:mcEvents', list),
  skinsList: () => call('skins:list'),
  skinsAddFile: slim => call('skins:addFile', { slim }),
  skinsAddCurrent: () => call('skins:addCurrent'),
  skinsRemove: id => call('skins:remove', id),
  skinsUpdate: (id, patch) => call('skins:update', { id, patch }),
  skinsApply: id => call('skins:apply', id),
  packsList: profileId => call('packs:list', profileId),
  packsSet: (profileId, enabled) => call('packs:set', { profileId, enabled }),
  packsTrash: (profileId, file) => call('packs:trash', { profileId, file }),
  packsFolder: profileId => call('packs:folder', profileId),
  doctorCheck: profileId => call('doctor:check', profileId),
  doctorFix: (profileId, action, arg) => call('doctor:fix', { profileId, action, arg }),
  chatList: (uuid, after) => call('chat:list', { uuid, after }),
  chatSend: (uuid, body) => call('chat:send', { uuid, body }),
  onChatInbox: cb => ipcRenderer.on('chat:inbox', (_, d) => cb(d)),
  onChatOpen: cb => ipcRenderer.on('chat:open', (_, d) => cb(d))
});
