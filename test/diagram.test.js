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
      getCalculationState: () => {
        const raw = document.getElementById('motorCercano').value;
        return {
          motorCercano: raw && Number.isFinite(Number(raw)) ? Number(raw) : null,
          rpm: Number(document.getElementById('rpm').value),
          diametros: [1, 2, 3, 4].map(n => Number(document.getElementById('diam' + n).value) || 0),
          longitudEje: 2, despeje: 0.3, posiciones: [null, null, null, null],
        };
      },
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
  assert.match(svg.innerHTML, /transform="translate\([^ ]+ 150\) scale\(/);
  const [left, top, width, height] = svg.attributes.viewBox.split(' ').map(Number);
  assert.ok(left <= 0 && top <= 0 && left + width >= 900 && top + height >= 530);
});

test('el tanque cuadrado usa una sola vista con el motor seleccionado', () => {
  const { app, document, svg } = diagramFixture('RECTANGULAR', 2, 2);
  document.getElementById('tipoMotorreductor').value = 'EJES_PARALELOS';
  app.drawTankDiagram();

  assert.equal((svg.innerHTML.match(/data-component="accionamiento"/g) || []).length, 1);
  assert.match(svg.innerHTML, /x="5" y="-83"/);
  assert.match(svg.innerHTML, /Tanque rectangular \(planta cuadrada\)/);
});

test('el diámetro del motor sigue la escala del tanque y la potencia de referencia', () => {
  const { app, document, svg } = diagramFixture('RECTANGULAR', 2, 2);
  const scaleFor = (size, power, type) => {
    document.getElementById('ancho').value = String(size);
    document.getElementById('longitud').value = String(size);
    document.getElementById('alturaTotal').value = String(size);
    document.getElementById('motorCercano').value = String(power);
    document.getElementById('tipoMotorreductor').value = type;
    app.drawTankDiagram();
    return Number(svg.innerHTML.match(/data-component="motorreductor" transform="translate\([^)]*\) scale\(([^)]+)\)"/)[1]);
  };
  const small = scaleFor(2, 15, 'COAXIAL');
  const large = scaleFor(10, 15, 'COAXIAL');
  assert.ok(Math.abs(small / large - 5) < 1e-10);
  const tankScale = Math.min(323 / 2, 340 / (2 * 1.9));
  assert.ok(Math.abs(small * 34 - tankScale * 0.314) < 1e-10);
  const lowerPower = scaleFor(10, 0.75, 'COAXIAL');
  assert.ok(Math.abs(large / lowerPower - 0.314 / 0.167) < 1e-10);
  const conical = scaleFor(10, 15, 'CONICO');
  assert.ok(Math.abs(conical * 36 - large * 34) < 1e-10);
});

test('potencia ausente o fuera del rango no inventa un tamaño de motor', () => {
  const { app, document, svg } = diagramFixture();
  for (const value of ['–', '', '161']) {
    document.getElementById('motorCercano').value = value;
    app.drawTankDiagram();
    assert.doesNotMatch(svg.innerHTML, /data-component="motorreductor"/);
    assert.match(svg.innerHTML, /Motor: tamaño no disponible/);
  }
  document.getElementById('cod_linterna').value = 'Con linterna';
  app.drawTankDiagram();
  assert.match(svg.innerHTML, /Motor con linterna: tamaño no disponible/);
});

test('ambas vistas rectangulares emplean exactamente la misma escala de motor', () => {
  const { app, svg } = diagramFixture('RECTANGULAR');
  app.drawTankDiagram();
  const scales = [...svg.innerHTML.matchAll(/data-component="motorreductor" transform="translate\([^)]*\) scale\(([^)]+)\)"/g)];
  assert.equal(scales.length, 2);
  assert.equal(scales[0][1], scales[1][1]);
});

test('el viewBox amplía el espacio cuando el motor supera la zona superior', () => {
  const { app, document, svg } = diagramFixture('RECTANGULAR', 0.3, 0.4);
  document.getElementById('alturaTotal').value = '0.5';
  document.getElementById('alturaUtil').value = '0.4';
  document.getElementById('motorCercano').value = '160';
  document.getElementById('cod_linterna').value = 'Con linterna';
  app.drawTankDiagram();
  const [x, y, width, height] = svg.attributes.viewBox.split(' ').map(Number);
  assert.ok(y < 0);
  assert.ok(x <= 0);
  assert.ok(width >= 900);
  assert.ok(height > 530);
});
