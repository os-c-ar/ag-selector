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

test('el selector dibuja las tres variantes con linterna y etiqueta', () => {
  const { app, document, svg } = diagramFixture();
  for (const [type, motorBody] of [
    ['CONICO', 'x="-94" y="-75"'],
    ['COAXIAL', 'x="-17" y="-82"'],
    ['EJES_PARALELOS', 'x="-55" y="-82"'],
  ]) {
    document.getElementById('tipoMotorreductor').value = type;
    app.drawTankDiagram();
    assert.ok(svg.innerHTML.includes(motorBody), type);
    assert.match(svg.innerHTML, /M -12 -29 h24 l3 24 h-30 Z/);
    assert.match(svg.innerHTML, /15\.00 kW · 170 rpm/);
  }
});

test('las vistas rectangulares mantienen la linterna sobre el tanque y los títulos separados', () => {
  const { app, document, svg } = diagramFixture('RECTANGULAR');
  document.getElementById('tipoMotorreductor').value = 'CONICO';
  app.drawTankDiagram();

  assert.equal((svg.innerHTML.match(/M -12 -29 h24 l3 24 h-30 Z/g) || []).length, 2);
  assert.equal((svg.innerHTML.match(/15\.00 kW · 170 rpm/g) || []).length, 1);
  assert.match(svg.innerHTML, /y="27" text-anchor="middle"[\s\S]*?VISTA FRONTAL/);
  assert.match(svg.innerHTML, /transform="translate\([^ ]+ 130\)"/);
  assert.match(svg.attributes.viewBox, /^0 0 900 510$/);
});

test('el tanque cuadrado usa una sola vista con el motor seleccionado', () => {
  const { app, document, svg } = diagramFixture('RECTANGULAR', 2, 2);
  document.getElementById('tipoMotorreductor').value = 'EJES_PARALELOS';
  app.drawTankDiagram();

  assert.equal((svg.innerHTML.match(/M -12 -29 h24 l3 24 h-30 Z/g) || []).length, 1);
  assert.match(svg.innerHTML, /x="-55" y="-82"/);
  assert.match(svg.innerHTML, /Tanque rectangular \(planta cuadrada\)/);
});
