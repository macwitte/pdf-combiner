const { contextBridge, ipcRenderer, webUtils } = require('electron');

async function invoke(channel, ...args) {
  const response = await ipcRenderer.invoke(channel, ...args);
  if (!response.ok) throw new Error(response.message);
  return response.value;
}

contextBridge.exposeInMainWorld('pdfApp', {
  pickFiles: () => invoke('files:pick'),
  pathsForFiles: (files) => files.map((file) => webUtils.getPathForFile(file)).filter(Boolean),
  dropFiles: (paths) => invoke('files:drop', paths),
  editPages: (id, edits) => invoke('files:edit-pages', id, edits),
  removeFile: (id) => invoke('files:remove', id),
  createPreview: (ids) => invoke('preview:create', ids),
  scrollPreview: (page) => invoke('preview:scroll', page),
  waitForPreview: (page, fragment) => invoke('preview:wait', page, fragment),
  discardPreview: () => invoke('preview:discard'),
  savePreview: () => invoke('preview:save'),
  version: () => invoke('app:version'),
  setLanguage: (language) => invoke('app:set-language', language)
});
