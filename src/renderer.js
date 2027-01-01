const api = window.pdfApp;
const byId = (id) => document.getElementById(id);
const list = byId('file-list');
const viewer = byId('viewer');
const dropZone = byId('drop-zone');
const status = byId('status');
const files = [];
let activePreview = null;
let busy = false;
let ready = false;
let draggedId = null;
let fileDragDepth = 0;

const number = new Intl.NumberFormat('de-DE');
const sizeNumber = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
const pageLabel = (count) => `${number.format(count)} ${count === 1 ? 'Seite' : 'Seiten'}`;

function sizeLabel(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${sizeNumber.format(bytes / 1024)} KB`;
  return `${sizeNumber.format(bytes / 1024 ** 2)} MB`;
}

function showErrors(errors) {
  const container = byId('errors');
  container.replaceChildren(...errors.map((error) => {
    const message = document.createElement('p');
    message.textContent = error;
    return message;
  }));
  container.hidden = !errors.length;
}

function updateControls() {
  byId('workspace').setAttribute('aria-busy', busy);
  byId('pick').disabled = busy;
  byId('preview-button').disabled = busy || ready || files.length < 2;
  byId('save').disabled = busy || !ready;
  byId('list-area').hidden = !files.length;
  byId('summary').textContent = files.length
    ? `${number.format(files.length)} ${files.length === 1 ? 'Datei' : 'Dateien'} · ${pageLabel(files.reduce((sum, file) => sum + (file.edits?.total ?? file.pages), 0))}`
    : 'Noch keine Dateien';
  byId('preview-empty').hidden = ready;
  byId('preview-empty-description').textContent = files.length < 2
    ? 'Füge mindestens zwei PDF-Dateien hinzu.'
    : 'Klicke auf „Vorschau erstellen“.';
  for (const button of list.querySelectorAll('button')) {
    button.disabled = busy || button.dataset.edge === 'true';
  }
}

function clearPreview() {
  ready = false;
  activePreview = null;
  viewer.replaceChildren();
  byId('preview-progress').hidden = true;
  byId('preview-summary').textContent = 'Zeigt die zusammengefügte PDF';
}

async function invalidatePreview() {
  clearPreview();
  await api.discardPreview();
}

async function perform(action, progress = '', restoreFocus = null) {
  if (busy) return;
  const originalFocus = document.activeElement;
  busy = true;
  status.textContent = progress;
  showErrors([]);
  updateControls();
  try {
    await action();
    if (status.textContent === progress) status.textContent = '';
  } catch (error) {
    showErrors([error.message]);
    status.textContent = '';
  } finally {
    busy = false;
    updateControls();
    if (restoreFocus) {
      restoreFocus()?.focus();
    } else if (document.activeElement === document.body && originalFocus instanceof HTMLElement && !originalFocus.matches(':disabled') && originalFocus.isConnected) {
      originalFocus.focus();
    }
  }
}

function actionButton(symbol, label, action, atEdge, callback) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = symbol;
  button.title = label;
  button.setAttribute('aria-label', label);
  button.dataset.action = action;
  button.dataset.edge = atEdge;
  button.addEventListener('click', callback);
  return button;
}

function focusRow(id, preferred) {
  const row = [...list.children].find((item) => item.dataset.id === id);
  if (!row) return byId('pick');
  return row.querySelector(`[data-action="${preferred}"]:not(:disabled)`) ||
    row.querySelector('button:not(:disabled)');
}

function renderList() {
  hideFilename();
  const offset = list.scrollTop;
  list.replaceChildren(...files.map((file, index) => {
    const row = document.createElement('li');
    row.className = 'file-row';
    row.dataset.id = file.id;
    row.draggable = true;
    const position = document.createElement('span');
    position.className = 'file-number';
    position.textContent = number.format(index + 1);
    position.setAttribute('aria-hidden', 'true');
    const info = document.createElement('div');
    info.className = 'file-info';
    const name = document.createElement('button');
    name.type = 'button';
    name.className = 'file-name';
    name.textContent = file.name;
    name.addEventListener('click', () => jumpToFile(file));
    const meta = document.createElement('span');
    meta.className = 'file-meta';
    const edited = file.edits?.total ?? file.pages;
    const changed = file.edits && pageEditKeys.some((key) => file.edits[key] !== 0);
    meta.textContent = `${pageLabel(edited)}${changed ? ` · ursprünglich ${file.pages}` : ` · ${sizeLabel(file.size)}`}`;
    info.append(name, meta);
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(
      actionButton('Seiten', `Seiten bearbeiten: ${file.name}`, 'pages', false, () => openPageEditor(file)),
      actionButton('↑', `${file.name} nach oben`, 'up', index === 0, () => moveFile(index, index - 1, 'up')),
      actionButton('↓', `${file.name} nach unten`, 'down', index === files.length - 1, () => moveFile(index, index + 1, 'down')),
      actionButton('×', `${file.name} entfernen`, 'remove', false, () => removeFile(index))
    );
    row.append(position, info, actions);
    row.addEventListener('click', (event) => {
      if (!event.target.closest('button')) jumpToFile(file);
    });
    return row;
  }));
  list.scrollTop = offset;
}

async function add(action) {
  await perform(async () => {
    const result = await action();
    if (result.files.length) {
      files.push(...result.files);
      renderList();
      await invalidatePreview();
      status.textContent = `${result.files.length} ${result.files.length === 1 ? 'Datei' : 'Dateien'} hinzugefügt.`;
    }
    showErrors(result.errors);
  }, 'PDF-Dateien werden geprüft …');
}

function removeFile(index) {
  perform(async () => {
    const file = files[index];
    await api.removeFile(file.id);
    files.splice(index, 1);
    renderList();
    await invalidatePreview();
    status.textContent = `${file.name} entfernt.`;
  }, '', () => focusRow(files[Math.min(index, files.length - 1)]?.id, 'remove'));
}

function moveFile(from, to, preferred) {
  if (from < 0 || to < 0 || to >= files.length || from === to) return;
  const id = files[from].id;
  perform(async () => {
    const [file] = files.splice(from, 1);
    files.splice(to, 0, file);
    renderList();
    await invalidatePreview();
    status.textContent = `${file.name} steht jetzt an Position ${to + 1}.`;
  }, '', preferred ? () => focusRow(id, preferred) : null);
}

const pageDialog = byId('pages-dialog');
const pageForm = byId('pages-form');
const pageEditKeys = ['trimStart', 'trimEnd', 'blankStart', 'blankEnd'];
let editingFile;

function readPageEditForm() {
  return Object.fromEntries(pageEditKeys.map((key) => [key, pageForm.elements[key].valueAsNumber]));
}

function updatePageEditForm() {
  const input = readPageEditForm();
  const kept = editingFile.pages - input.trimStart - input.trimEnd;
  let message = '';
  if (pageEditKeys.some((key) => !pageForm.elements[key].validity.valid)) {
    message = 'Gib in jedem Feld eine gültige ganze Seitenzahl ein.';
  } else if (kept < 1) {
    message = 'Mindestens eine Originalseite muss verbleiben.';
  }
  byId('pages-error').textContent = message;
  byId('pages-error').hidden = !message;
  byId('pages-total').textContent = message ? '' :
    `Im Ergebnis: ${pageLabel(kept + input.blankStart + input.blankEnd)}`;
  return !message;
}

function openPageEditor(file) {
  hideFilename();
  editingFile = file;
  byId('pages-filename').textContent = file.name;
  for (const key of pageEditKeys) {
    const field = pageForm.elements[key];
    field.value = file.edits?.[key] ?? 0;
    if (key.startsWith('trim')) field.max = file.pages - 1;
  }
  updatePageEditForm();
  pageDialog.showModal();
}

pageForm.addEventListener('input', updatePageEditForm);
byId('pages-cancel').addEventListener('click', () => pageDialog.close());
pageForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!updatePageEditForm()) return;
  const file = editingFile;
  const input = readPageEditForm();
  pageDialog.close();
  if (pageEditKeys.every((key) => input[key] === (file.edits?.[key] ?? 0))) return;
  perform(async () => {
    file.edits = await api.editPages(file.id, input);
    clearPreview();
    renderList();
    status.textContent = 'Seiten aktualisiert. Erstelle die Vorschau erneut.';
  }, '', () => focusRow(file.id, 'pages'));
});

let previewSequence = 0;

async function showPreviewPage(url, page) {
  const frame = document.createElement('iframe');
  const fragment = `#page=${page}&toolbar=0&navpanes=0&view=FitH&preview=${++previewSequence}`;
  frame.title = 'Zusammengefügte PDF';
  frame.src = url + fragment;
  frame.classList.add('loading');
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  viewer.prepend(frame);
  try {
    if (!await api.waitForPreview(page, fragment)) {
      throw new Error('Die PDF-Vorschau konnte nicht geladen werden.');
    }
    frame.classList.remove('loading');
    frame.removeAttribute('tabindex');
    frame.removeAttribute('aria-hidden');
    for (const oldFrame of viewer.children) {
      if (oldFrame !== frame) oldFrame.remove();
    }
  } catch (error) {
    frame.remove();
    throw error;
  }
}

function jumpToFile(file) {
  if (!ready || busy) return;
  const page = activePreview.starts[files.indexOf(file)];
  const progress = byId('preview-progress');
  perform(async () => {
    const timer = setTimeout(() => {
      byId('preview-progress-label').textContent = `Seite ${number.format(page)} wird geladen …`;
      progress.hidden = false;
    }, 180);
    try {
      if (!await api.scrollPreview(page)) await showPreviewPage(activePreview.url, page);
      status.textContent = `Beginn der Datei auf Seite ${number.format(page)}.`;
    } finally {
      clearTimeout(timer);
      progress.hidden = true;
    }
  });
}

byId('pick').addEventListener('click', () => add(api.pickFiles));
byId('preview-button').addEventListener('click', () => perform(async () => {
  const progress = byId('preview-progress');
  byId('preview-progress-label').textContent = 'Vorschau wird erstellt …';
  progress.hidden = false;
  try {
    const preview = await api.createPreview(files.map((file) => file.id));
    await showPreviewPage(preview.url, 1);
    byId('preview-summary').textContent = pageLabel(preview.pageCount);
    activePreview = preview;
    ready = true;
    status.textContent = 'Vorschau bereit.';
  } catch (error) {
    await invalidatePreview();
    throw error;
  } finally {
    progress.hidden = true;
  }
}, 'Vorschau wird erstellt …', () => ready ? byId('save') : byId('preview-button')));

byId('save').addEventListener('click', () => perform(async () => {
  const saved = await api.savePreview();
  if (!saved) return;
  if (saved.warning) showErrors([saved.warning]);
  status.textContent = `„${saved.name}“ wurde in „${saved.directory}“ gespeichert.`;
}, 'Speicherdialog geöffnet …'));

const help = byId('help-dialog');
byId('help').addEventListener('click', () => help.showModal());
api.version().then((version) => { byId('version').textContent = `Version ${version}`; }).catch(() => {});

function isFileDrop(event) {
  return event.dataTransfer.types.includes('Files');
}

document.addEventListener('dragenter', (event) => {
  if (!isFileDrop(event)) return;
  event.preventDefault();
  fileDragDepth += 1;
  dropZone.classList.toggle('active', !busy);
});
document.addEventListener('dragleave', (event) => {
  if (!isFileDrop(event)) return;
  fileDragDepth = Math.max(0, fileDragDepth - 1);
  if (!fileDragDepth) dropZone.classList.remove('active');
});
document.addEventListener('dragover', (event) => {
  event.preventDefault();
  if (isFileDrop(event)) event.dataTransfer.dropEffect = busy ? 'none' : 'copy';
});
document.addEventListener('drop', (event) => {
  event.preventDefault();
  fileDragDepth = 0;
  dropZone.classList.remove('active');
  if (busy || !isFileDrop(event)) return;
  const paths = api.pathsForFiles([...event.dataTransfer.files]);
  if (paths.length) add(() => api.dropFiles(paths));
  else showErrors(['Bitte lokale PDF-Dateien aus dem Explorer ablegen.']);
});

function clearDropMarkers() {
  for (const row of list.children) row.classList.remove('before', 'after');
}

function dropTarget(event) {
  const row = event.target.closest('.file-row');
  if (!row || row.dataset.id === draggedId) return null;
  const rect = row.getBoundingClientRect();
  return { row, after: event.clientY > rect.top + rect.height / 2 };
}

list.addEventListener('dragstart', (event) => {
  const row = event.target.closest('.file-row');
  if (busy || !row || event.target.closest('.row-actions button')) {
    event.preventDefault();
    return;
  }
  draggedId = row.dataset.id;
  row.classList.add('dragging');
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', draggedId);
});
list.addEventListener('dragover', (event) => {
  if (!draggedId || isFileDrop(event)) return;
  event.preventDefault();
  clearDropMarkers();
  const target = dropTarget(event);
  event.dataTransfer.dropEffect = target ? 'move' : 'none';
  if (target) target.row.classList.add(target.after ? 'after' : 'before');
});
list.addEventListener('dragleave', (event) => {
  if (!list.contains(event.relatedTarget)) clearDropMarkers();
});
list.addEventListener('drop', (event) => {
  if (!draggedId || isFileDrop(event)) return;
  event.preventDefault();
  clearDropMarkers();
  const target = dropTarget(event);
  if (!target) return;
  const from = files.findIndex((file) => file.id === draggedId);
  const anchor = files.findIndex((file) => file.id === target.row.dataset.id);
  const slot = anchor + Number(target.after);
  moveFile(from, slot - Number(from < slot));
});
document.addEventListener('dragend', () => {
  draggedId = null;
  for (const row of list.children) row.classList.remove('dragging', 'before', 'after');
});

updateControls();

const workspace = byId('workspace');
const splitter = byId('splitter');
const filesPanel = byId('files-panel');
const filenameTooltip = byId('filename-tooltip');
let resizePointer = null;
let tooltipTarget = null;

function splitPercentage() {
  return filesPanel.offsetWidth / workspace.clientWidth * 100;
}

function updateSeparator() {
  if (!splitter.offsetWidth) return;
  const style = getComputedStyle(workspace);
  const width = workspace.clientWidth;
  const filesMin = parseFloat(style.getPropertyValue('--files-min'));
  const previewMin = parseFloat(style.getPropertyValue('--preview-min'));
  splitter.setAttribute('aria-valuemin', Math.round(filesMin / width * 100));
  splitter.setAttribute('aria-valuemax', Math.round((width - splitter.offsetWidth - previewMin) / width * 100));
  splitter.setAttribute('aria-valuenow', Math.round(splitPercentage()));
}

function resizeSplit(percentage) {
  workspace.style.setProperty('--files-share', `${Math.max(0, Math.min(100, percentage))}%`);
  updateSeparator();
}

splitter.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || resizePointer !== null) return;
  hideFilename();
  splitter.focus();
  resizePointer = { id: event.pointerId, offset: event.clientX - splitter.getBoundingClientRect().left };
  splitter.setPointerCapture(event.pointerId);
  workspace.classList.add('resizing');
  event.preventDefault();
});
splitter.addEventListener('pointermove', (event) => {
  if (resizePointer?.id !== event.pointerId) return;
  const width = event.clientX - resizePointer.offset - workspace.getBoundingClientRect().left;
  resizeSplit(width / workspace.clientWidth * 100);
});
splitter.addEventListener('lostpointercapture', (event) => {
  if (resizePointer?.id !== event.pointerId) return;
  resizePointer = null;
  workspace.classList.remove('resizing');
});
splitter.addEventListener('keydown', (event) => {
  const current = splitPercentage();
  const step = (event.shiftKey ? 80 : 24) / workspace.clientWidth * 100;
  const sizes = { ArrowLeft: current - step, ArrowRight: current + step, Home: 0, End: 100 };
  if (!Object.hasOwn(sizes, event.key)) return;
  event.preventDefault();
  resizeSplit(sizes[event.key]);
});
splitter.addEventListener('dblclick', () => {
  workspace.style.removeProperty('--files-share');
  updateSeparator();
});

function hideFilename() {
  tooltipTarget = null;
  filenameTooltip.hidden = true;
}

function showFilename(target) {
  if (!target || target === tooltipTarget || resizePointer !== null) return;
  tooltipTarget = target;
  filenameTooltip.textContent = target.textContent;
  filenameTooltip.hidden = false;
  const anchor = target.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = filenameTooltip;
  const left = Math.max(8, Math.min(anchor.left, document.documentElement.clientWidth - width - 8));
  const top = anchor.bottom + 5 + height <= window.innerHeight - 8
    ? anchor.bottom + 5
    : Math.max(8, anchor.top - height - 5);
  filenameTooltip.style.left = `${left}px`;
  filenameTooltip.style.top = `${top}px`;
}

list.addEventListener('pointerover', (event) => showFilename(event.target.closest('.file-name')));
list.addEventListener('pointerout', (event) => {
  if (event.target === tooltipTarget) hideFilename();
});
list.addEventListener('focusin', (event) => showFilename(event.target.closest('.file-name')));
list.addEventListener('focusout', (event) => {
  if (event.target === tooltipTarget) hideFilename();
});
list.addEventListener('dragstart', hideFilename);
list.addEventListener('scroll', hideFilename);
window.addEventListener('scroll', hideFilename);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') hideFilename();
});
new ResizeObserver(() => {
  hideFilename();
  updateSeparator();
}).observe(workspace);
