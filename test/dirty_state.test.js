'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, createDocumentStub } = require('./helpers/load-scripts');

const ROOT = path.join(__dirname, '..');

test('R-FUN-06 registra cambios y usa beforeunload para salir con datos pendientes', () => {
  const recordsSource = fs.readFileSync(path.join(ROOT, 'records.js'), 'utf8');
  assert.match(recordsSource, /window\.addEventListener\('beforeunload'/);
  assert.match(recordsSource, /_selectionDirty/);
});

test('R-FUN-06 ofrece Nueva selección sin recargar el navegador', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(html, /id="btnNewSelection"/);
  assert.match(html, /onclick="newSelection\(\)"/);

  const recordsSource = fs.readFileSync(path.join(ROOT, 'records.js'), 'utf8');
  assert.match(recordsSource, /function newSelection\(\)/);
  assert.doesNotMatch(recordsSource, /newSelection[\s\S]*location\.reload/);
});
