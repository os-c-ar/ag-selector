'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadScripts, createDocumentStub } = require('./helpers/load-scripts');

// og_shaft.js depends on shaft.js (SIGMA_Y, TUBE_SCH40/80, setPass) and
// calculator.js (fmt); loaded together in one sandbox, in the same order as
// index.html.
const document = createDocumentStub();
const sandbox = loadScripts(['calculator.js', 'shaft.js', 'og_shaft.js'], { document });

test('ogMaterialLimits: reproduce los límites de esfuerzo de acero SS 316 de la hoja "Eje" del Excel original', () => {
  // Cálculo del eje agitador_.xlsx → hoja "Eje ", filas 41 y 52:
  // Ơs = 41 400 000 N/m² (41.4 MPa), Ơt = 60 000 000 N/m² (60 MPa)
  const limits = sandbox.ogMaterialLimits('SS 316');
  assert.equal(limits.sigmaS, 41.4);
  assert.equal(limits.sigmaT, 60);
});

test('ogFmtInch: formatea pulgadas decimales a notación fraccionaria', () => {
  assert.equal(sandbox.ogFmtInch(1), '1"');
  assert.equal(sandbox.ogFmtInch(1.25), '1¼"');
  assert.equal(sandbox.ogFmtInch(0.5), '½"');
  assert.equal(sandbox.ogFmtInch(1.5), '1½"');
});

test('ogParseNum: acepta formato es-CO (1.234,56) y en-US (1,234.56) y limpia valores vacíos', () => {
  assert.equal(sandbox.ogParseNum('1.234,56'), 1234.56);
  assert.equal(sandbox.ogParseNum('1,234.56'), 1234.56);
  assert.equal(sandbox.ogParseNum('0,5'), 0.5);
  assert.equal(sandbox.ogParseNum(''), 0);
  assert.equal(sandbox.ogParseNum('–'), 0);
  assert.equal(sandbox.ogParseNum(undefined), 0);
});

test('ogPipeSizes: filtra la tabla de tubos comerciales hasta 8" nominal', () => {
  const sizes = Array.from(sandbox.ogPipeSizes('SCH40'), r => r[0]);
  assert.deepEqual(sizes, [1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8]);
});

test('calculateOG: reproduce TQmax/Mmax/ds del caso de referencia de "Cálculo del eje agitador_.xlsx"', () => {
  // Caso de la hoja "Eje ": P=0.75kW, N=90rpm, una sola propela activa
  // (L1=2.5m, fH1=2, D1=1000mm), material SS 316 (Ơs=41.4MPa, Ơt=60MPa).
  document.getElementById('motorCercano').value = '0.75';
  document.getElementById('rpm').value = '90';
  document.getElementById('potAgua1').value = '0.308'; // kW (sólo define el peso relativo entre propelas)
  document.getElementById('diam1').value = '1000';      // mm
  document.getElementById('og_L1').value = '2.5';
  document.getElementById('og_fH1').value = '2';
  document.getElementById('og_sigmaS').value = '41.4';
  document.getElementById('og_sigmaT').value = '60';
  document.getElementById('og_schedule').value = 'SCH40';
  const materialSelect = document.getElementById('og_material');
  materialSelect.options = [{ text: 'SS 316' }];
  materialSelect.selectedIndex = 0;
  sandbox.referenceState = {
    motorCercano: 0.75, potAguaTotal: 0.308, rpm: 90,
    potenciasAgua: [0.308, 0, 0, 0], diametros: [1000, 0, 0, 0],
    brazos: [2.5, 0, 0, 0],
  };
  vm.runInContext('NFS_CALC_STATE = referenceState', sandbox);

  sandbox.calculateOG();

  // Excel: TQ max = 79.57747154594767 N·m (filas 7/42/53 de la hoja "Eje ")
  assert.equal(document.getElementById('og_TQmax').value, '79,577');
  // Excel: Mmax = 120 N·m (fila 35/43/54)
  assert.equal(document.getElementById('og_Mmax').value, '120,00');
  // Excel: ds (shear) = 0.026067464667738703 m (fila 44)
  assert.equal(document.getElementById('og_dsShear_m').value, '0,02607');
  // Excel: ds (tensile) = 0.028192552981071883 m (fila 55)
  assert.equal(document.getElementById('og_dsTensile_m').value, '0,02819');
});
