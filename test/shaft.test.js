'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load-scripts');

const sandbox = loadScripts(['shaft.js']);

test('linInterp: interpola linealmente dentro del rango de la tabla', () => {
  const table = [[0, 0], [10, 100]];
  assert.equal(sandbox.linInterp(table, 5), 50);
});

test('linInterp: usa el primer/último valor en los bordes y extrapola fuera de rango', () => {
  const table = [[0, 0], [10, 100], [20, 150]];
  assert.equal(sandbox.linInterp(table, -5), 0, 'por debajo del mínimo devuelve el primer valor');
  // Extrapolación desde los 2 últimos puntos: pendiente (150-100)/(20-10)=5
  assert.equal(sandbox.linInterp(table, 25), 150 + 5 * 5);
});

test('linInterp: tabla vacía o de un solo punto', () => {
  assert.equal(sandbox.linInterp([], 5), 0);
  assert.equal(sandbox.linInterp([[3, 42]], 100), 42);
});

test('tubeData: SCH80 1" devuelve las dimensiones de la tabla de referencia', () => {
  const d = sandbox.tubeData(1, 'SCH80');
  assert.equal(d.Dext, 0.033410);
  assert.equal(d.Dint, 0.024308);
  assert.equal(d.Wtube, 3.237592);
});

test('tubeData: diámetro no tabulado cae de vuelta a la primera fila (comportamiento documentado de tubeRow)', () => {
  const d = sandbox.tubeData(999, 'SCH40');
  const first = sandbox.tubeData(1, 'SCH40');
  assert.deepEqual(d, first);
});

test('standardShaftSize: redondea hacia arriba al siguiente tamaño comercial en pulgadas', () => {
  assert.equal(sandbox.standardShaftSize(24), 1); // 1" = 25.4mm >= 24mm
  assert.equal(sandbox.standardShaftSize(25.4), 1);
  assert.equal(sandbox.standardShaftSize(25.5), 1.25);
  assert.equal(sandbox.standardShaftSize(300), 10, 'por encima del máximo tabulado devuelve el mayor tamaño');
});

test('solveShaftDiam: sin solución cuando el peso por longitud excede el límite de fluencia (C <= 0)', () => {
  // L*8000*g > sigy -> C <= 0
  const d = sandbox.solveShaftDiam(100, 10, 1e6, 1e6);
  assert.equal(d, 0);
});

test('solveShaftDiam: diámetro crece con el momento flector aplicado', () => {
  const sigy = 207e6; // SS 304
  const small = sandbox.solveShaftDiam(100, 20, 1, sigy);
  const large = sandbox.solveShaftDiam(1000, 20, 1, sigy);
  assert.ok(small > 0 && large > 0);
  assert.ok(large > small, 'a mayor momento flector, mayor diámetro requerido');
});

test('solveShaftDiam: converge a una raíz consistente con la ecuación de diseño', () => {
  // Verifica que el resultado satisface aproximadamente:
  // 32*Mbe/(pi*d^3) + 4*We*g/(pi*d^2) + L*8000*g = sigy
  const Mbe = 120, We = 15, L = 1.5, sigy = 207e6;
  const d_mm = sandbox.solveShaftDiam(Mbe, We, L, sigy);
  const d = d_mm / 1000;
  const g = 9.81;
  const lhs = 32 * Mbe / (Math.PI * d ** 3) + 4 * We * g / (Math.PI * d ** 2) + L * 8000 * g;
  assert.ok(Math.abs(lhs - sigy) / sigy < 1e-6, `residual relativo demasiado grande: ${(lhs - sigy) / sigy}`);
});
