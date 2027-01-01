const { translate: t } = require('./locales.js');

const PAGE_EDIT_KEYS = ['trimStart', 'trimEnd', 'blankStart', 'blankEnd'];
const MAX_BLANK_PAGES_PER_EDGE = 10000;

function pageEdits(pages, input = {}, locale = 'de') {
  const edits = {};
  for (const key of PAGE_EDIT_KEYS) {
    const value = input?.[key] ?? 0;
    const limit = key.startsWith('blank') ? MAX_BLANK_PAGES_PER_EDGE : pages - 1;
    if (!Number.isSafeInteger(value) || value < 0 || value > limit) {
      throw new Error(t(locale, 'errorPages', { limit }));
    }
    edits[key] = value;
  }
  const kept = pages - edits.trimStart - edits.trimEnd;
  if (kept < 1) throw new Error(t(locale, 'errorKeepOne'));
  return { ...edits, total: kept + edits.blankStart + edits.blankEnd };
}

module.exports = { pageEdits, MAX_BLANK_PAGES_PER_EDGE };
