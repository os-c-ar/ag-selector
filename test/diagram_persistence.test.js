'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScripts, createDocumentStub } = require('./helpers/load-scripts');

test('guardar y recuperar la selección conserva el tipo y restaura antiguos como coaxial', () => {
  const document = createDocumentStub();
  const app = loadScripts(['persist.js', 'records.js'], { document, globals: {
    STANDARD_PRODUCT_FIELDS: [],
    captureAgitatorPositions: () => ({}),
    restoreAgitatorPositions: () => {},
    getCalculationState: () => ({ diametros: [0, 0, 0, 0] }),
    getCalculationDisplayResults: () => ({}),
  } });
  document.getElementById('tipoMotorreductor').value = 'CONICO';
  document.getElementById('cod_linterna').value = 'Con linterna';
  const record = app.gatherSelectionData();
  document.getElementById('tipoMotorreductor').value = 'EJES_PARALELOS';
  document.getElementById('cod_linterna').value = 'Sin linterna';
  app.restoreSelectionData(record);
  assert.equal(document.getElementById('tipoMotorreductor').value, 'CONICO');
  assert.equal(document.getElementById('cod_linterna').value, 'Con linterna');
  delete record.tipoMotorreductor;
  app.restoreSelectionData(record);
  assert.equal(document.getElementById('tipoMotorreductor').value, 'COAXIAL');
});

test('los estándares antiguos sin tipo de motorreductor siguen siendo válidos', () => {
  const app = loadScripts(['persist.js', 'standard_agitators.js'], { globals: {
    NFS_COST_CATEGORIES: [],
  } });
  const fields = Object.fromEntries(vm.runInContext('STANDARD_PRODUCT_FIELDS', app).map(id => [id, '']));
  delete fields.tipoMotorreductor;
  const row = {
    id: 'legacy', model: 'A', description: 'Estándar', active: true,
    minLength: 1, maxLength: 2, price: 0, currency: 'COP', technical: '', commercial: '',
    materials: [], services: [],
    product: {
      models: ['P1', 'N.A.', 'N.A.', 'N.A.'], power: 1, rpm: 100, mount: 'VERTICAL',
      construction: 'MACIZO', percentages: [0, 0, 0, 0], fields,
      propellerData: { P1: { D: 1, rpm: 1, Kp: 1, Nq: 1, peso: 1, type: 'T', codType: 'T' } },
    },
  };
  const result = app.validateStandard(row);
  assert.equal(result.product.fields.tipoMotorreductor, 'COAXIAL');
  assert.equal(row.product.fields.tipoMotorreductor, undefined);
  row.product.fields.tipoMotorreductor = 'CONICO';
  assert.equal(app.validateStandard(row).product.fields.tipoMotorreductor, 'CONICO');
});
