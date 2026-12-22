'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load-scripts');

// calculator.js only needs `document.addEventListener` at load time (for the
// DOMContentLoaded listener at the bottom of the file); none of the pure
// helpers below touch the DOM.
const sandbox = loadScripts(['calculator.js']);

test('viscosityFactor: < 10 cP -> factor 1 (sin corrección)', () => {
  assert.equal(sandbox.viscosityFactor(5), 1);
  assert.equal(sandbox.viscosityFactor(9.99), 1);
});

test('viscosityFactor: 10–20 cP -> factor fijo 1.05', () => {
  assert.equal(sandbox.viscosityFactor(10), 1.05);
  assert.equal(sandbox.viscosityFactor(19.99), 1.05);
});

test('viscosityFactor: >= 20 cP -> fórmula logarítmica 0.18612*LN(visc)+0.54256', () => {
  const visc = 100;
  const expected = 0.18612 * Math.log(visc) + 0.54256;
  assert.equal(sandbox.viscosityFactor(visc), expected);
});

test('propellerFlow: Q = Nq * rpm * (D_mm/1000)^3 * 60', () => {
  // VR3A-020 reference row: Nq=0.8585, rpm=364, D=200mm
  const q = sandbox.propellerFlow(0.8585, 364, 200);
  const expected = 0.8585 * 364 * Math.pow(0.2, 3) * 60;
  assert.equal(q, expected);
  assert.ok(q > 0, 'el caudal debe ser positivo para entradas positivas');
});

test('propellerPower: P_kW = Kp * rho_agua * (rpm/60)^3 * (D_mm/1000)^5 / 1000', () => {
  // VR3A-020 reference row: Kp=0.9797112, rpm=364, D=200mm
  const p = sandbox.propellerPower(0.9797112, 364, 200);
  const expected = 0.9797112 * 1000 * Math.pow(364 / 60, 3) * Math.pow(0.2, 5) / 1000;
  assert.equal(p, expected);
});

test('selectMotor: elige el motor estándar más pequeño que cubre la potencia requerida con 5% de margen', () => {
  // 7.5 * 1.05 = 7.875 >= 7.6, y el motor inmediatamente menor (5.5) no alcanza (5.775 < 7.6)
  assert.equal(sandbox.selectMotor(7.6), 7.5);
  // Exactamente en el límite: 30 * 1.05 = 31.5
  assert.equal(sandbox.selectMotor(31.5), 30);
  // Potencia mayor que el motor más grande disponible (160kW): no hay motor que cumpla
  assert.equal(sandbox.selectMotor(1000), null);
});

test('checkIntensity: clasifica un valor contra un rango "lo - hi"', () => {
  assert.equal(sandbox.checkIntensity(4.5, '4 - 5'), 'ok');
  assert.equal(sandbox.checkIntensity(3, '4 - 5'), 'low');
  assert.equal(sandbox.checkIntensity(6, '4 - 5'), 'high');
  assert.equal(sandbox.checkIntensity(NaN, '4 - 5'), 'unknown');
  assert.equal(sandbox.checkIntensity(4.5, 'n/a'), 'unknown');
});

test('fmt: formatea a N decimales (locale es-CO, coma decimal) y usa "–" para valores no numéricos', () => {
  assert.equal(sandbox.fmt(3.14159, 2), '3,14');
  assert.equal(sandbox.fmt(NaN), '–');
  assert.equal(sandbox.fmt(null), '–');
  assert.equal(sandbox.fmt(undefined), '–');
});

test('collectEngineeringWarnings: sin advertencias activas, devuelve lista vacía', () => {
  const d = sandbox.document;
  d.getElementById('rpmWarningNote').classList.add('hidden');
  d.getElementById('nivelAgitacion').classList.remove('status-warn', 'status-error');
  d.getElementById('motorCercano').value = '7.50';
  // Sin elementos og_shearOK_*, no se evalúa la condición del eje.
  assert.equal(sandbox.collectEngineeringWarnings().length, 0);
});

test('collectEngineeringWarnings: detecta RPM por encima de la máxima recomendada', () => {
  const d = sandbox.document;
  const note = d.getElementById('rpmWarningNote');
  note.classList.remove('hidden');
  note.textContent = 'Las rpm seleccionadas superan en más de 10% las rpm de referencia (120.0) para esta propela, usar con precaución';
  const warnings = sandbox.collectEngineeringWarnings();
  assert.ok(warnings.some(w => w.includes('superan en más de 10%')));
  note.classList.add('hidden'); // restaurar para el resto de pruebas
});

test('collectEngineeringWarnings: detecta nivel de agitación fuera de rango (status-warn/status-error)', () => {
  const d = sandbox.document;
  const nivelEl = d.getElementById('nivelAgitacion');
  nivelEl.classList.add('status-error');
  d.getElementById('estadoAgitacion').value = '⚠ POR ENCIMA DEL RANGO RECOMENDADO';
  const warnings = sandbox.collectEngineeringWarnings();
  assert.ok(warnings.some(w => w.includes('POR ENCIMA DEL RANGO RECOMENDADO')));
  nivelEl.classList.remove('status-error'); // restaurar
});

test('collectEngineeringWarnings: detecta potencia requerida mayor al motor estándar más grande (motorCercano = "–")', () => {
  const d = sandbox.document;
  d.getElementById('motorCercano').value = '–';
  const warnings = sandbox.collectEngineeringWarnings();
  assert.ok(warnings.some(w => w.includes('supera el motor estándar')));
  d.getElementById('motorCercano').value = '7.50'; // restaurar
});

test('confirmExportWithWarnings: sin advertencias no pregunta nada y continúa (true)', () => {
  assert.equal(sandbox.confirmExportWithWarnings([]), true);
});

test('confirmExportWithWarnings: con advertencias, delega en confirm() del navegador', () => {
  let askedMessage = null;
  sandbox.confirm = (msg) => { askedMessage = msg; return false; };
  const result = sandbox.confirmExportWithWarnings(['RPM fuera de rango']);
  assert.equal(result, false);
  assert.ok(askedMessage.includes('RPM fuera de rango'));
});
