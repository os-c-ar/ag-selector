'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load-scripts');

const sandbox = loadScripts(['persist.js', 'costeo_db.js', 'costeo.js']);

test('_categoryLabel: resuelve la etiqueta legible de una categoría del catálogo de costeo', () => {
  // Códigos reales del catálogo (costeo_db.js), mirror de 'P. PARTES'!A610:A620
  assert.equal(sandbox._categoryLabel('MOTOREDUCTOR'), 'Motoreductor');
  assert.equal(sandbox._categoryLabel('PROPELAS'), 'Propelas');
});

test('_categoryLabel: si el código no existe en el catálogo, lo devuelve tal cual (fallback)', () => {
  assert.equal(sandbox._categoryLabel('CODIGO_INEXISTENTE'), 'CODIGO_INEXISTENTE');
});

test('_safeMargin: calcula el margen sumado para que (base+margen) represente pct% del precio final', () => {
  // base/(1-pct) - base: para base=100, pct=0.20 -> 100/0.8-100 = 25
  assert.equal(sandbox._safeMargin(100, 0.2), 25);
});

test('_safeMargin: pct fuera de (0,1) devuelve 0 en vez de dividir por cero o invertir el signo', () => {
  assert.equal(sandbox._safeMargin(100, 0), 0);
  assert.equal(sandbox._safeMargin(100, 1), 0);
  assert.equal(sandbox._safeMargin(100, 1.5), 0);
  assert.equal(sandbox._safeMargin(100, -0.1), 0);
});

test('_cstFieldNum: extrae un número finito de un campo de fila, o 0 si no es numérico', () => {
  assert.equal(sandbox._cstFieldNum({ qty: '3' }, 'qty'), 3);
  assert.equal(sandbox._cstFieldNum({ qty: 'abc' }, 'qty'), 0);
  assert.equal(sandbox._cstFieldNum({}, 'qty'), 0);
});

test('_cstMoneyFmt: formatea como entero con separador de miles es-CO', () => {
  assert.equal(sandbox._cstMoneyFmt(1234567), '1.234.567');
  assert.equal(sandbox._cstMoneyFmt(null), '0');
  assert.equal(sandbox._cstMoneyFmt(NaN), '0');
});
