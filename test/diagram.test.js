'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts, createDocumentStub } = require('./helpers/load-scripts');

function diagramFixture(tankType = 'CIRCULAR', width = 2, length = 3) {
  const document = createDocumentStub();
  const svg = document.getElementById('tankDiagram');
  svg.attributes = {};
  svg.setAttribute = (name, value) => { svg.attributes[name] = value; };
  document.querySelector = selector =>
    selector.includes('tipoTanque') ? { value: tankType } : null;
  for (const [id, value] of Object.entries({
    alturaUtil: '2', alturaTotal: '2.5', ancho: String(width), longitud: String(length),
    motorCercano: '15.00', rpm: '170',
  })) document.getElementById(id).value = value;

  const app = loadScripts(['diagram.js'], {
    document,
    globals: {
      getAgitatorGeometry: () => ({ length: 2, clearance: 0.3, positions: [null, null, null, null] }),
      readCircularTankShape: () => ({ diamTop: 2, diamBottom: 2, bodyConico: false, fondo: 'PLANO' }),
      tankDiameterProfile: () => [{ h: 0, d: 2 }, { h: 2.5, d: 2 }],
      diameterAtHeight: profile => profile[0].d,
    },
  });
  return { app, document, svg };
}

test('la linterna es independiente del tipo de motorreductor', () => {
  const { app, document, svg } = diagramFixture();
  for (const type of ['CONICO', 'COAXIAL', 'EJES_PARALELOS']) {
    document.getElementById('tipoMotorreductor').value = type;
    for (const selected of [false, true]) {
      document.getElementById('cod_linterna').value = selected ? 'Con linterna' : 'Sin linterna';
      app.drawTankDiagram();
      assert.equal(svg.innerHTML.includes('data-component="linterna"'), selected, type);
      assert.match(svg.innerHTML, /data-component="pletina"/);
      assert.match(svg.innerHTML, /data-component="acople"/);
      assert.match(svg.innerHTML, /15\.00 kW · 170 rpm/);
    }
  }
});

test('la velocidad directa representa un motor con torreta, no un reductor', () => {
  const { app, document, svg } = diagramFixture();
  document.getElementById('tipoMotorreductor').value = 'CONICO';
  document.getElementById('cod_velocidad').value = 'VELOCIDAD DIRECTA';
  document.getElementById('cod_linterna').value = 'Con linterna';
  app.drawTankDiagram();
  assert.match(svg.innerHTML, /data-component="torreta"/);
  assert.match(svg.innerHTML, /data-component="linterna"/);
  assert.doesNotMatch(svg.innerHTML, /x="40" y="-45"/);
  document.getElementById('cod_linterna').value = 'Sin linterna';
  app.drawTankDiagram();
  assert.match(svg.innerHTML, /data-component="torreta"/);
  assert.doesNotMatch(svg.innerHTML, /data-component="linterna"/);
});

test('las vistas rectangulares mantienen la linterna sobre el tanque y los títulos separados', () => {
  const { app, document, svg } = diagramFixture('RECTANGULAR');
  document.getElementById('tipoMotorreductor').value = 'CONICO';
  document.getElementById('cod_linterna').value = 'Con linterna';
  app.drawTankDiagram();

  assert.equal((svg.innerHTML.match(/data-component="linterna"/g) || []).length, 2);
  assert.equal((svg.innerHTML.match(/15\.00 kW · 170 rpm/g) || []).length, 1);
  assert.match(svg.innerHTML, /y="15" text-anchor="middle"[\s\S]*?VISTA FRONTAL/);
  assert.match(svg.innerHTML, /transform="translate\([^ ]+ 150\)"/);
  assert.match(svg.attributes.viewBox, /^0 0 900 530$/);
});

test('el tanque cuadrado usa una sola vista con el motor seleccionado', () => {
  const { app, document, svg } = diagramFixture('RECTANGULAR', 2, 2);
  document.getElementById('tipoMotorreductor').value = 'EJES_PARALELOS';
  app.drawTankDiagram();

  assert.equal((svg.innerHTML.match(/data-component="accionamiento"/g) || []).length, 1);
  assert.match(svg.innerHTML, /x="5" y="-83"/);
  assert.match(svg.innerHTML, /Tanque rectangular \(planta cuadrada\)/);
});
