'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts } = require('./helpers/load-scripts');

const ROOT = path.join(__dirname, '..');

test('NFS_UTIL lee arrays legados y envoltorios versionados', () => {
  const app = loadScripts(['persist.js']);
  const legacy = [{ id: 1 }, { id: 2 }];
  assert.equal(
    JSON.stringify(app.NFS_UTIL.parseVersionedItems(JSON.stringify(legacy))),
    JSON.stringify(legacy),
  );
  assert.equal(
    JSON.stringify(app.NFS_UTIL.parseVersionedItems(JSON.stringify({ version: 1, updatedAt: '2026-12-28', items: legacy }))),
    JSON.stringify(legacy),
  );
  assert.throws(
    () => app.NFS_UTIL.parseVersionedItems(JSON.stringify({ version: 2, items: legacy })),
    /Formato de base JSON/,
  );
});

test('NFS_UTIL genera el envoltorio versionado requerido', () => {
  const app = loadScripts(['persist.js']);
  const text = app.NFS_UTIL.serializeVersionedItems([{ id: 7 }]);
  const parsed = JSON.parse(text);

  assert.equal(parsed.version, 1);
  assert.ok(parsed.updatedAt);
  assert.deepEqual(parsed.items, [{ id: 7 }]);
});

test('las tres bases físicas usan el formato versionado y conservan sus elementos', () => {
  const counts = {
    'registros.json': 8,
    'materiales.json': 523,
    'partes_costeo.json': 554,
  };

  for (const [name, expectedCount] of Object.entries(counts)) {
    const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, 'FILES', 'DATABASE', name), 'utf8'));
    assert.equal(parsed.version, 1, name);
    assert.equal(parsed.items.length, expectedCount, name);
  }
});
