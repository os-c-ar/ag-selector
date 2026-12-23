'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts, createDocumentStub } = require('./helpers/load-scripts');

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

function calculationFixture() {
  const document = createDocumentStub();
  document.querySelector = selector => {
    if (selector.includes('tipoTanque')) return { value: 'RECTANGULAR' };
    if (selector.includes('bafles')) return { value: 'NO' };
    return null;
  };
  const geometry = { length: 2.12345, clearance: 0.37655, positions: [0.4, 1.0, null, null], arms: [2.12345, 1.52345, 0, 0] };
  const app = loadScripts(['persist.js', 'calculator.js', 'shaft.js', 'og_shaft.js', 'gradient.js', 'records.js', 'offer.js'], {
    document,
    globals: {
      NFS_DB: { getIntensity: () => '4 - 5' },
      updateProcessRecommendationsIndicator() {},
      getAgitatorGeometry: () => geometry,
      updateAgitatorGeometry: () => geometry,
      captureAgitatorPositions: () => ({}),
      STANDARD_PRODUCT_FIELDS: [],
    },
  });
  for (const [id, value] of Object.entries({
    alturaUtil: '1.2345', alturaTotal: '2.5', ancho: '1.2345', longitud: '1.3456',
    viscosidad: '1', densidad: '1', rpm: '1',
    pctFondo: '90', pctSeparacion2: '100', shaftLengthMode: 'auto',
    tipo1: 'TURBINA', modelo1: 'VR2A-055', tipo2: 'TURBINA', modelo2: 'VR2A-050',
    tipo3: 'N.A.', modelo3: 'N.A.', tipo4: 'N.A.', modelo4: 'N.A.',
    og_fH1: '2', og_fH2: '2', og_sigmaS: '41.4', og_sigmaT: '60', grad1_mu: '0.001',
  })) document.getElementById(id).value = value;
  document.getElementById('og_material').options = [{ text: 'SS 316' }];
  return { app, document };
}

test('el gradiente y el eje usan valores sin redondear aunque la potencia visible sea cero', () => {
  const { app, document } = calculationFixture();
  app.calculate();
  const state = app.getCalculationState();
  assert.equal(document.getElementById('potenciaRequerida').value, '0,00');
  assert.equal(document.getElementById('potAgua1').value, '0,0000');
  assert.ok(state.potenciaRequerida > 0);
  assert.ok(Number(document.getElementById('grad1_G').value) > 0);
  assert.ok(app.ogParseNum(document.getElementById('og_Mmax').value) > 0);
  const expectedG = Math.sqrt(state.potenciaRequerida * 1000 / (0.001 * state.volumenUtil));
  assert.equal(document.getElementById('grad1_G').value, expectedG.toFixed(1));
});

test('la presentación y los documentos usan el nuevo cálculo sin releer resultados modificados del DOM', () => {
  const { app, document } = calculationFixture();
  app.calculate();
  const first = app.getCalculationState();
  document.getElementById('potenciaRequerida').value = '999,00';
  document.getElementById('volumenUtil').value = '999,00';
  document.getElementById('diam1').value = '999';
  const record = app.gatherSelectionData();
  const offer = app._offerCurrentData();
  assert.equal(record.resultados.potenciaRequerida, app.fmt(first.potenciaRequerida, 2));
  assert.equal(offer.volumenUtil, app.fmt(first.volumenUtil, 2));
  assert.equal(record.propelas[0].diametro, '550');
  document.getElementById('rpm').value = '120';
  app.calculate();
  assert.notEqual(app.getCalculationState().potenciaRequerida, first.potenciaRequerida);
  assert.equal(app._offerCurrentData().potenciaRequerida, document.getElementById('potenciaRequerida').value);
});

test('una geometría inválida reemplaza el volumen previo y no deja un gradiente obsoleto', () => {
  const { app, document } = calculationFixture();
  app.calculate();
  assert.notEqual(document.getElementById('grad1_G').value, '–');
  document.querySelector = selector => {
    if (selector.includes('tipoTanque')) return { value: 'CIRCULAR' };
    if (selector.includes('bafles')) return { value: 'NO' };
    return null;
  };
  app.readCircularTankShape = () => ({ diamTop: 2, bodyConico: false, fondo: 'CONICO', shapeHeight: 4, shapeBottomDiam: 0 });
  app.tankDiameterProfile = () => [];
  app.diameterAtHeight = () => 2;
  app.tankVolumeAtHeight = () => 1;
  app.calculate();
  assert.ok(Number.isNaN(app.getCalculationState().volumenUtil));
  assert.equal(document.getElementById('volumenUtil').value, '–');
  assert.equal(document.getElementById('grad1_G').value, '–');
  assert.equal(app.gatherSelectionData().resultados.volumenUtil, '–');
});

test('si falla el recálculo no se conserva accesible el estado anterior', () => {
  const { app } = calculationFixture();
  app.calculate();
  app.NFS_DB.getIntensity = () => { throw new Error('Error de prueba'); };
  assert.throws(() => app.calculate(), /Error de prueba/);
  assert.throws(() => app.getCalculationState(), /no están disponibles/);
});

test('si falla un módulo posterior se invalida la instantánea parcialmente aplicada', () => {
  const { app } = calculationFixture();
  app.calculate();
  app.drawTankDiagram = () => { throw new Error('Error de diagrama'); };
  assert.throws(() => app.calculate(), /Error de diagrama/);
  assert.throws(() => app.getCalculationState(), /no están disponibles/);
});

test('la validación respeta la geometría activa y admite posiciones o factores iguales a cero', () => {
  const { app, document } = calculationFixture();
  document.getElementById('pctFondo').value = '0';
  document.getElementById('og_fH1').value = '0';
  document.getElementById('diametro').value = '';
  assert.deepEqual(Array.from(app.collectSelectionExportInputErrors()), []);
  app.calculate();
  assert.deepEqual(Array.from(app.collectSelectionExportResultErrors()), []);
});

test('la validación detecta entradas inválidas y dimensiones incompatibles', () => {
  const { app, document } = calculationFixture();
  document.getElementById('alturaUtil').value = '3';
  document.getElementById('densidad').value = '0';
  document.getElementById('rpm').value = '';
  document.getElementById('pctSeparacion2').value = '-1';
  document.getElementById('og_sigmaS').value = '0';
  const errors = Array.from(app.collectSelectionExportInputErrors()).join('\n');
  for (const label of ['altura útil', 'Densidad', 'Velocidad', 'Posición de la propela 2', 'Esfuerzo admisible de corte']) {
    assert.ok(errors.includes(label), label);
  }
});

test('la validación cónica acepta un vértice y rechaza diámetros o alturas incompatibles', () => {
  const { app, document } = calculationFixture();
  document.querySelector = selector => {
    if (selector.includes('tipoTanque')) return { value: 'CIRCULAR' };
    if (selector.includes('fondoTanque')) return { value: 'CONICO' };
    return null;
  };
  document.getElementById('diametro').value = '2';
  document.getElementById('alturaCono').value = '1';
  document.getElementById('diametroFondoCono').value = '0';
  assert.deepEqual(Array.from(app.collectSelectionExportInputErrors()), []);
  document.getElementById('alturaCono').value = '3';
  document.getElementById('diametroFondoCono').value = '2';
  const errors = Array.from(app.collectSelectionExportInputErrors()).join('\n');
  assert.match(errors, /altura del cono no puede superar/i);
  assert.match(errors, /diámetro del fondo del cono debe ser menor/i);
});

test('el cuerpo cónico y el fondo toriesférico validan solo sus dimensiones activas', () => {
  const { app, document } = calculationFixture();
  document.querySelector = selector => {
    if (selector.includes('tipoTanque')) return { value: 'CIRCULAR' };
    if (selector.includes('fondoTanque')) return { value: 'TORISFERICO' };
    return null;
  };
  document.getElementById('cuerpoConico').checked = true;
  document.getElementById('diametroSuperior').value = '2';
  document.getElementById('diametroInferior').value = '0';
  assert.deepEqual(Array.from(app.collectSelectionExportInputErrors()), []);
  document.getElementById('diametroInferior').value = '2';
  assert.match(Array.from(app.collectSelectionExportInputErrors()).join('\n'), /diámetro inferior debe ser menor/i);
  document.getElementById('cuerpoConico').checked = false;
  document.getElementById('diametro').value = '2';
  document.getElementById('alturaTorisferico').value = '1';
  assert.deepEqual(Array.from(app.collectSelectionExportInputErrors()), []);
  document.getElementById('alturaTorisferico').value = '1.1';
  assert.match(Array.from(app.collectSelectionExportInputErrors()).join('\n'), /mitad del diámetro/i);
});

test('la validación impide una propela sin datos y detecta posiciones fuera del tanque', () => {
  const { app, document } = calculationFixture();
  document.getElementById('tipo1').value = 'N.A.';
  document.getElementById('modelo1').value = 'N.A.';
  assert.match(Array.from(app.collectSelectionExportInputErrors()).join('\n'), /Propela 1/);
  document.getElementById('tipo1').value = 'TURBINA';
  document.getElementById('modelo1').value = 'VR2A-055';
  app.getAgitatorGeometry = app.updateAgitatorGeometry = () => ({
    length: 2, clearance: 0.5, positions: [0.5, 3, null, null], arms: [2, -0.5, 0, 0],
  });
  app.calculate();
  assert.match(Array.from(app.collectSelectionExportResultErrors()).join('\n'), /fuera del tanque/);
});

test('la validación impide exportar esfuerzos de eje no finitos', () => {
  const { app, document } = calculationFixture();
  app.calculate();
  document.getElementById('og_fH1').value = '1e308';
  app.calculateOG();
  assert.match(Array.from(app.collectSelectionExportResultErrors()).join('\n'), /esfuerzo del eje.*no son finitos/i);
});

test('el bloqueo duro precede a la confirmación y no recalcula la selección', () => {
  const { app } = calculationFixture();
  let confirms = 0, costCalculations = 0;
  app.collectCosteoExportInputErrors = () => [];
  app.collectCosteoExportResultErrors = () => [];
  app.collectEngineeringWarnings = () => ['Advertencia'];
  app.confirmExportWithWarnings = () => { confirms++; return false; };
  app.calculateCosteo = () => { costCalculations++; };
  app.alert = () => {};
  app.calculate();
  app.document.getElementById('rpm').value = '';
  assert.equal(app.prepareExportWithValidation('oferta'), false);
  assert.equal(confirms, 0);
  assert.equal(costCalculations, 0);
  app.document.getElementById('rpm').value = '1';
  assert.equal(app.prepareExportWithValidation('oferta'), false);
  assert.equal(confirms, 1);
  assert.equal(costCalculations, 1);
});
