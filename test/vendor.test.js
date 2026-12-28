'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts } = require('./helpers/load-scripts');

const ROOT = path.join(__dirname, '..');

test('NFS_VENDOR centraliza las tres librerías con copias locales e integridad SRI', () => {
  const app = loadScripts(['persist.js']);
  const libs = app.NFS_VENDOR.LIBRARIES;

  assert.deepEqual(Object.keys(libs).sort(), ['exceljs', 'pizzip', 'xlsx']);
  for (const spec of Object.values(libs)) {
    assert.match(spec.cdn, /^https:\/\/cdn\.jsdelivr\.net\//);
    assert.match(spec.integrity, /^sha384-/);
  }

  const expectedFiles = {
    pizzip: 'pizzip-3.1.6.min.js',
    xlsx: 'xlsx-0.18.5.full.min.js',
    exceljs: 'exceljs-4.4.0.min.js',
  };

  for (const [key, filename] of Object.entries(expectedFiles)) {
    const file = path.join(ROOT, 'FILES', 'VENDOR', filename);
    assert.ok(fs.existsSync(file), filename);
    const digest = crypto.createHash('sha384').update(fs.readFileSync(file)).digest('base64');
    assert.equal(libs[key].integrity, 'sha384-' + digest, filename);
  }
});
