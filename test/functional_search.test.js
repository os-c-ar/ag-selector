'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, createDocumentStub } = require('./helpers/load-scripts');

const ROOT = path.join(__dirname, '..');

test('Costeo sincroniza los campos de selección y conserva cambios manuales', () => {
  const document = createDocumentStub();
  for (const [id, value] of Object.entries({
    cotizacion: 'CA-170-26',
    tagAgitador: 'AG-101',
    proceso: 'Floculacion',
    agitadorSeleccionado: 'V3AL-29H108S',
  })) document.getElementById(id).value = value;
  for (const id of ['cst_cotizacion_no', 'cst_tag', 'cst_aplicacion', 'cst_codigo_equipo', 'cst_modelo']) {
    document.getElementById(id).value = '';
  }
  const offerPrice = document.getElementById('cst_precio_unitario_oferta');
  offerPrice.checkValidity = () => true;
  offerPrice.setCustomValidity = () => {};

  const app = loadScripts(['costeo.js'], { document });
  app.updateCostingFromSelection();

  assert.equal(document.getElementById('cst_cotizacion_no').value, 'CA-170-26');
  assert.equal(document.getElementById('cst_tag').value, 'AG-101');
  assert.equal(document.getElementById('cst_aplicacion').value, 'Floculacion');
  assert.equal(document.getElementById('cst_codigo_equipo').value, 'V3AL-29H108S');
  assert.equal(document.getElementById('cst_modelo').value, 'V3AL-29H108S');

  app._CST_SELECTION_SYNC = undefined;
  app.window._CST_SELECTION_SYNC = { manual: new Set(['cst_tag']), last: {} };
  document.getElementById('cst_tag').value = 'TAG-MANUAL';
  document.getElementById('tagAgitador').value = 'AG-202';
  app.updateCostingFromSelection();

  assert.equal(document.getElementById('cst_tag').value, 'TAG-MANUAL');
  assert.equal(document.getElementById('cst_cotizacion_no').value, 'CA-170-26');
});

test('Historial y partes de costeo exponen filtros de texto', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const records = fs.readFileSync(path.join(ROOT, 'records.js'), 'utf8');
  const parts = fs.readFileSync(path.join(ROOT, 'costeo_db.js'), 'utf8');

  assert.match(html, /id="recFilter"/);
  assert.match(html, /oninput="_recRenderTable\(\)"/);
  assert.match(records, /const visible = query \?/);

  assert.match(html, /id="cpFilter"/);
  assert.match(html, /oninput="_renderCostPartsTable\(\)"/);
  assert.match(parts, /const filterEl = document\.getElementById\('cpFilter'\)/);
});
