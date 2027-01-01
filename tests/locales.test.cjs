const assert = require('node:assert/strict');
const { test } = require('node:test');
const { catalogs, translate } = require('../src/locales.js');

test('English and German provide every interface translation', () => {
  const englishKeys = Object.keys(catalogs.en).filter((key) => key !== 'guideDocument').sort();
  const germanKeys = Object.keys(catalogs.de).filter((key) => key !== 'guideDocument').sort();
  assert.deepEqual(germanKeys, englishKeys);
  for (const language of ['en', 'de']) {
    for (const key of englishKeys) {
      assert.equal(typeof catalogs[language][key], 'string', `${language} is missing ${key}`);
      assert.ok(catalogs[language][key].length, `${language} has an empty translation for ${key}`);
    }
  }
});

test('translation interpolation and locale fallback are stable', () => {
  assert.equal(translate('en', 'errorPages', { limit: 7 }), 'Enter whole page numbers between 0 and 7.');
  assert.equal(translate('de', 'saved', { name: 'merged.pdf', directory: 'Documents' }),
    '„merged.pdf“ wurde in „Documents“ gespeichert.');
  assert.equal(translate('fr', 'appName'), 'PDF Combiner');
});

test('German PDF guide is available from the localized content', () => {
  assert.match(catalogs.de.guideDocument, /## Datenschutz und Sicherheit/);
  assert.match(catalogs.de.guideDocument, /lokal verarbeitet/);
});
