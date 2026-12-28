'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, createDocumentStub } = require('./helpers/load-scripts');

const ROOT = path.join(__dirname, '..');

test('R-UX-03 migra los modales principales a dialog con cierre nativo', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const ids = [
    'costPartsModal', 'materialsModal', 'partBomModal', 'dbLinkModal',
    'propellersModal', 'dbModal', 'recModal', 'clientsModal', 'staffModal',
  ];

  for (const id of ids) {
    assert.match(html, new RegExp(`<dialog id="${id}"[^>]*>`));
  }
  assert.doesNotMatch(html, /<div id="(costParts|materials|partBom|dbLink|propellers|db|rec|clients|staff)Modal"[^>]*class="[^"]*modal-overlay/);
  assert.match(html, /<dialog id="standardEditor"/);
  assert.match(html, /<dialog id="propellerEditor"/);
  assert.match(html, /<dialog id="processRecommendationsDialog"/);
});

test('R-UX-03 centraliza apertura y cierre de dialog', () => {
  const document = createDocumentStub();
  const dialog = document.getElementById('testDialog');
  dialog.open = false;
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
  const app = loadScripts(['persist.js'], { document });

  assert.equal(app.openNativeModal('testDialog'), true);
  assert.equal(dialog.open, true);
  app.closeNativeModal('testDialog');
  assert.equal(dialog.open, false);
});
