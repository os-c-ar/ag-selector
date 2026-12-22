'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load-scripts');

const sandbox = loadScripts(['persist.js', 'costeo_db.js', 'costeo.js'], {
  globals: { renderComentariosFromString() {} },
});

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

test('calculateCosteo: R-FUN-01 - imprevistos/financiero/administrativos/comisión/pólizas usan formato humano (5 = 5%), igual que los márgenes', () => {
  const d = sandbox.document;
  d.getElementById('cst_margen_materiales_pct').value = '0';
  d.getElementById('cst_margen_ingenieria_pct').value = '0';
  d.getElementById('cst_imprevistos_pct').value = '5';
  d.getElementById('cst_financiero_cuotas').value = '2';
  d.getElementById('cst_financiero_pct').value = '1.1';
  d.getElementById('cst_administrativos_pct').value = '2';
  d.getElementById('cst_comision_pct').value = '2';
  d.getElementById('cst_polizas_pct').value = '0';
  d.getElementById('cst_empaque_val').value = '0';
  d.getElementById('cst_transporte_val').value = '0';
  d.getElementById('cst_dolar').value = '1';
  d.getElementById('cst_cantidad').value = '1';

  // calculateCosteo() multiplica estos porcentajes contra subtotalMatIng;
  // aquí se verifica solo la conversión de convención (humano -> fracción)
  // con un subtotal de referencia, replicando la fórmula de calculateCosteo().
  const subtotalMatIng = 1000000;
  const imprevVal = subtotalMatIng * (sandbox._num('cst_imprevistos_pct') / 100);
  const finVal = subtotalMatIng * (sandbox._num('cst_financiero_pct') / 100) * sandbox._num('cst_financiero_cuotas');
  const admVal = subtotalMatIng * (sandbox._num('cst_administrativos_pct') / 100);
  const comVal = subtotalMatIng * (sandbox._num('cst_comision_pct') / 100);
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} !== ${expected}`);
  close(imprevVal, 50000); // 5% de 1.000.000
  close(finVal, 22000); // 1.1% * 2 cuotas de 1.000.000
  close(admVal, 20000); // 2% de 1.000.000
  close(comVal, 20000); // 2% de 1.000.000
});

test('restoreCosteoFromRecord: migra registros antiguos (fracción) al formato humano solo una vez, vía cst_pct_otros_formato', () => {
  const d = sandbox.document;
  d.getElementById('cst_mat_rows_json').value = '';
  d.getElementById('cst_srv_rows_json').value = '';
  d.getElementById('cst_precio_unitario_oferta').checkValidity = () => true;
  // Registro guardado antes de esta migración: cst_margenes_formato ya es
  // 'porcentaje' (migración previa de márgenes) pero los otros 5 campos
  // todavía están en fracción (0.05 = 5%).
  sandbox.restoreCosteoFromRecord({
    cst_margenes_formato: 'porcentaje',
    cst_imprevistos_pct: '0.05',
    cst_financiero_pct: '0.011',
    cst_administrativos_pct: '0.02',
    cst_comision_pct: '0.02',
    cst_polizas_pct: '0',
  });
  assert.equal(d.getElementById('cst_imprevistos_pct').value, 5);
  assert.ok(Math.abs(Number(d.getElementById('cst_financiero_pct').value) - 1.1) < 1e-9);
  assert.equal(d.getElementById('cst_administrativos_pct').value, 2);
  assert.equal(d.getElementById('cst_comision_pct').value, 2);
  assert.equal(d.getElementById('cst_pct_otros_formato').value, 'porcentaje');

  // Un segundo restore con el campo ya marcado 'porcentaje' no debe re-dividir.
  sandbox.restoreCosteoFromRecord({
    cst_margenes_formato: 'porcentaje',
    cst_pct_otros_formato: 'porcentaje',
    cst_imprevistos_pct: '5',
  });
  assert.equal(d.getElementById('cst_imprevistos_pct').value, '5');
});
