/* =====================================================
   NFS – Agitator Selector – Calculator
   Replicates: SELECCION DE AG - PRONACA.xlsm (Sheet1)
   ===================================================== */

'use strict';

// =====================================================
// DATA TABLES
// =====================================================

/**
 * Initial propeller catalog, used to seed NFS_PROPELLERS.
 * The live catalog is maintained by propellers.js.
 * Kp = Np = P_W / (rho_water * n_rps^3 * D_m^5), dimensionless.
 * Converted from legacy kW/(rpm^3 * mm^5): Kp = legacy * 2.16e20.
 * Reference water density: 1000 kg/m³; fluid density correction is applied later.
 * Nq  = Q_m3h / (60 * N_rpm * (D_mm/1000)^3) → Flow number
 * Usage:
 *   Power (kW)  = Kp * 1000 * (rpm/60)^3 * (D_mm/1000)^5 / 1000
 *   Flow (m³/h) = Nq * rpm * (D_mm/1000)^3 * 60
 */
const PROPELLERS = {
  'VR3A-020': { rpm: 364,  D: 200,  Kp: 0.9797112, Nq: 0.8585, type: 'TRIPALA'      },
  'VR3A-030': { rpm: 359,  D: 300,  Kp: 0.9797976, Nq: 0.8563, type: 'TRIPALA'      },
  'VR3A-040': { rpm: 359,  D: 400,  Kp: 1.126764, Nq: 0.9847, type: 'TRIPALA'      },
  'VR3A-050': { rpm: 99,   D: 500,  Kp: 0.9733608, Nq: 0.8573, type: 'TRIPALA'      },
  'VR3A-060': { rpm: 99,   D: 600,  Kp: 0.9733608, Nq: 0.8573, type: 'TRIPALA'      },
  'VR3A-070': { rpm: 99,   D: 700,  Kp: 0.9733608, Nq: 0.8573, type: 'TRIPALA'      },
  'VR3A-080': { rpm: 113,  D: 800,  Kp: 0.09131616, Nq: 0.3389, type: 'TRIPALA'      },
  'VR3A-100': { rpm: 113,  D: 1000, Kp: 0.09131616, Nq: 0.3389, type: 'TRIPALA'      },
  'VR3A-120': { rpm: 100,  D: 1200, Kp: 0.09201384, Nq: 0.3390, type: 'TRIPALA'      },
  'VR3A-150': { rpm: 90,   D: 1500, Kp: 0.09197064, Nq: 0.3390, type: 'TRIPALA'      },
  'VR3A-180': { rpm: 57,   D: 1800, Kp: 0.09197064, Nq: 0.3390, type: 'TRIPALA'      },


'VR3A-200': { rpm: 57,   D: 2000, Kp: 0.09197064, Nq: 0.3390, type: 'TRIPALA'      },
'VR3A-250': { rpm: 57,   D: 2500, Kp: 0.09197064, Nq: 0.3390, type: 'TRIPALA'      },
'VR3A-300': { rpm: 57,   D: 3000, Kp: 0.09197064, Nq: 0.3390, type: 'TRIPALA'      },




  'VR2A-020': { rpm: 103,  D: 200,  Kp: 1.853172, Nq: 0.9304, type: 'TURBINA'      },
  'VR2A-035': { rpm: 126,  D: 350,  Kp: 1.027944, Nq: 0.5368, type: 'TURBINA'      },
  'VR2A-050': { rpm: 100,  D: 500,  Kp: 0.6912, Nq: 0.3747, type: 'TURBINA'      },
  'VR2A-055': { rpm: 137,  D: 550,  Kp: 1.0181376, Nq: 0.5455, type: 'TURBINA'      },
  'VR2A-070': { rpm: 102,  D: 700,  Kp: 1.1989512, Nq: 0.6426, type: 'TURBINA'      },
  'VR2A-080': { rpm: 100,  D: 800,  Kp: 1.0480968, Nq: 0.5625, type: 'TURBINA'      },
  'VR4A-020': { rpm: 289,  D: 200,  Kp: 7.242912, Nq: 1.0741, type: 'GRAN CAUDAL'  },
  'VR4A-030': { rpm: 293,  D: 300,  Kp: 1.8552456, Nq: 1.0723, type: 'GRAN CAUDAL'  },
  'VR4A-040': { rpm: 158,  D: 400,  Kp: 2.0589336, Nq: 1.0713, type: 'GRAN CAUDAL'  },
  'VR4A-060': { rpm: 99,   D: 600,  Kp: 2.20428, Nq: 1.0748, type: 'GRAN CAUDAL'  },
  'VR4A-080': { rpm: 126,  D: 800,  Kp: 0.9226872, Nq: 1.0727, type: 'GRAN CAUDAL'  },
  'VR4A-100': { rpm: 69.3, D: 1000, Kp: 0.9994752, Nq: 1.0702, type: 'GRAN CAUDAL'  },
  'VR4A-120': { rpm: 63.7, D: 1200, Kp: 0.9403344, Nq: 1.0697, type: 'GRAN CAUDAL'  },
  'VR4A-140': { rpm: 53.3, D: 1400, Kp: 1.0211616, Nq: 1.0702, type: 'GRAN CAUDAL'  },
  'VR4A-160': { rpm: 47.7, D: 1600, Kp: 0.9964512, Nq: 1.0705, type: 'GRAN CAUDAL'  },
  'VR5-040':  { rpm: 70.3, D: 400,  Kp: 15.7248, Nq: 0.5742, type: 'FLOC. BIPALA' },
  'VR5-050':  { rpm: 56.3, D: 500,  Kp: 10.031688, Nq: 0.5684, type: 'FLOC. BIPALA' },
  'VR5-060':  { rpm: 49.3, D: 600,  Kp: 6.004152, Nq: 0.5713, type: 'FLOC. BIPALA' },
  'VR5-080':  { rpm: 35.2, D: 800,  Kp: 3.914568, Nq: 0.5734, type: 'FLOC. BIPALA' },
  'VR5-100':  { rpm: 28.7, D: 1000, Kp: 0.5482296, Nq: 0.5807, type: 'FLOC. BIPALA' },
  'VR5-120':  { rpm: 22.6, D: 1200, Kp: 1.9476936, Nq: 0.5761, type: 'FLOC. BIPALA' },
  'VR5-140':  { rpm: 18.7, D: 1400, Kp: 1.5907104, Nq: 0.5684, type: 'FLOC. BIPALA' },
  'VR5-160':  { rpm: 16.7, D: 1600, Kp: 1.1455344, Nq: 0.5726, type: 'FLOC. BIPALA' },
  'VR5-200':  { rpm: 15,   D: 2000, Kp: 0.5179896, Nq: 0.5632, type: 'FLOC. BIPALA' },
  'VR5-250':  { rpm: 11.6, D: 2500, Kp: 0.5455512, Nq: 0.5425, type: 'FLOC. BIPALA' },
  'VR5-300':  { rpm: 9.8,  D: 3000, Kp: 0.495828, Nq: 0.5669, type: 'FLOC. BIPALA' },
  'VR5-360':  { rpm: 8,    D: 3600, Kp: 0.5372352, Nq: 0.5693, type: 'FLOC. BIPALA' },
  'VR5-040-T':{ rpm: 72.6, D: 400,  Kp: 0.5512536, Nq: 0.5667, type: 'FLOC. TRIPALA'},
  'VR5-050-T':{ rpm: 53.7, D: 500,  Kp: 0.446364, Nq: 0.5661, type: 'FLOC. TRIPALA'},
  'VR5-060-T':{ rpm: 47,   D: 600,  Kp: 0.5350968, Nq: 0.5664, type: 'FLOC. TRIPALA'},
  'VR5-080-T':{ rpm: 35.2, D: 800,  Kp: 0.6045624, Nq: 0.5669, type: 'FLOC. TRIPALA'},
  'VR5-100-T':{ rpm: 27,   D: 1000, Kp: 0.5487048, Nq: 0.5673, type: 'FLOC. TRIPALA'},
  'VR5-120-T':{ rpm: 24.7, D: 1200, Kp: 0.5760504, Nq: 0.5670, type: 'FLOC. TRIPALA'},
  'VR5-140-T':{ rpm: 19.2, D: 1400, Kp: 0.567432, Nq: 0.5669, type: 'FLOC. TRIPALA'},
  'VR5-160-T':{ rpm: 16.7, D: 1600, Kp: 0.5749704, Nq: 0.5670, type: 'FLOC. TRIPALA'},
  'VR5-200-T':{ rpm: 15,   D: 2000, Kp: 0.5600016, Nq: 0.5669, type: 'FLOC. TRIPALA'},
  'VR5-250-T':{ rpm: 11.6, D: 2500, Kp: 0.5668056, Nq: 0.5670, type: 'FLOC. TRIPALA'},
  'VR5-300-T':{ rpm: 9.6,  D: 3000, Kp: 0.5626368, Nq: 0.5670, type: 'FLOC. TRIPALA'},
  'VR5-360-T':{ rpm: 8,    D: 3600, Kp: 0.5581656, Nq: 0.5670, type: 'FLOC. TRIPALA'},
  'N.A.':     { rpm: 0,    D: 0,    Kp: 0,           Nq: 0,      type: 'N.A.'         },
};

/** Standard motor sizes in kW (descending). Motor is valid when motor*1.05 >= required power. */
const STANDARD_MOTORS = [
  160, 132, 110, 90, 75, 55, 45, 37, 30, 22,
  18.5, 15, 11, 9.2, 7.5, 5.5, 4, 3, 2.2, 1.5,
  1.1, 0.75, 0.55, 0.37, 0.25, 0.18, 0.12, 0.09
];

/* Process intensity data is now managed by NFS_DB (database.js). */

/** Maps propeller type label → list of model names */
const TYPE_MODELS = Object.create(null);
for (const [model, data] of Object.entries(PROPELLERS)) {
  if (!TYPE_MODELS[data.type]) TYPE_MODELS[data.type] = [];
  TYPE_MODELS[data.type].push(model);
}

// =====================================================
// HELPERS
// =====================================================

/**
 * Viscosity correction factor.
 * =IF(visc<10, 1, IF(visc<20, 1.05, 0.18612*LN(visc)+0.54256))
 */
function viscosityFactor(visc) {
  if (visc < 10) return 1;
  if (visc < 20) return 1.05;
  return 0.18612 * Math.log(visc) + 0.54256;
}

/**
 * Flow rate of one propeller at given rpm.
 * Q = Nq * rpm * (D_mm/1000)^3 * 60  [m³/h]
 */
function propellerFlow(Nq, rpm, D_mm) {
  return Nq * rpm * Math.pow(D_mm / 1000, 3) * 60;
}

/**
 * Power absorbed in water by one propeller.
 * P_kW = Kp * rho_water * n_rps^3 * D_m^5 / 1000.
 */
function propellerPower(Kp, rpm, D_mm) {
  const waterDensity = 1000; // kg/m³
  return Kp * waterDensity * Math.pow(rpm / 60, 3) * Math.pow(D_mm / 1000, 5) / 1000;
}

/**
 * Select the smallest standard motor where motor*1.05 >= powerRequired.
 * Replicates: INDEX(B198:B222, MATCH(power, A198:A222, -1))
 * where A = B * 1.05 (descending).
 */
function selectMotor(powerRequired) {
  for (let i = STANDARD_MOTORS.length - 1; i >= 0; i--) {
    if (STANDARD_MOTORS[i] * 1.05 >= powerRequired) return STANDARD_MOTORS[i];
  }
  return null;
}

/**
 * Get intensity range for a process from the live DB.
 */
function getIntensity(process) {
  return NFS_DB.getIntensity(process);
}

/**
 * Check if an agitation level value falls within a recommended range (e.g. "4 - 5").
 * Returns 'ok' | 'low' | 'high'
 */
function checkIntensity(value, rangeStr) {
  const m = rangeStr.match(/^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/);
  if (!m || isNaN(value)) return 'unknown';
  const lo = parseFloat(m[1]), hi = parseFloat(m[2]);
  if (value < lo) return 'low';
  if (value > hi) return 'high';
  return 'ok';
}

/** Format number to N decimal places, or '–' if NaN/null */
function fmt(val, dec = 2) {
  if (val === null || val === undefined || isNaN(val) || !isFinite(val)) return '–';
  return parseFloat(val.toFixed(dec)).toLocaleString('es-CO', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
}

function fmtSci(val) {
  if (!val || isNaN(val)) return '–';
  return val.toExponential(4);
}

// =====================================================
// POPULATE DROPDOWNS
// =====================================================

function populateModelDropdown(selectEl, typeLabel) {
  const current = selectEl.value;
  selectEl.innerHTML = '';
  if (typeLabel === 'N.A.') {
    const opt = document.createElement('option');
    opt.value = 'N.A.'; opt.textContent = 'N.A.';
    selectEl.appendChild(opt);
    return;
  }
  const models = TYPE_MODELS[typeLabel] || [];
  models.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name; opt.textContent = name;
    if (name === current) opt.selected = true;
    selectEl.appendChild(opt);
  });
  // Default first option
  if (!models.includes(current) && models.length) selectEl.value = models[0];
}

function onTipoChange(n) {
  const tipoEl  = document.getElementById('tipo' + n);
  const modelEl = document.getElementById('modelo' + n);
  populateModelDropdown(modelEl, tipoEl.value);
  calculate();
}

function refreshPropellerCatalogSelectors() {
  for (const type of Object.keys(TYPE_MODELS)) delete TYPE_MODELS[type];
  for (const [model, data] of Object.entries(PROPELLERS)) {
    if (!TYPE_MODELS[data.type]) TYPE_MODELS[data.type] = [];
    TYPE_MODELS[data.type].push(model);
  }
  const missing = [];
  for (let n = 1; n <= 4; n++) {
    const typeEl = document.getElementById('tipo' + n);
    const modelEl = document.getElementById('modelo' + n);
    const model = modelEl.value;
    const type = PROPELLERS[model]?.type || typeEl.value;
    typeEl.replaceChildren();
    for (const name of Object.keys(TYPE_MODELS)) {
      typeEl.add(new Option(name, name));
    }
    typeEl.value = TYPE_MODELS[type] ? type : 'N.A.';
    if (model && !PROPELLERS[model]) {
      missing.push(model);
      typeEl.value = 'N.A.';
    }
    populateModelDropdown(modelEl, typeEl.value);
    if (PROPELLERS[model]) modelEl.value = model;
  }
  if (missing.length) {
    alert('Los siguientes modelos no existen en la base cargada y se cambiaron a N.A.: ' +
      [...new Set(missing)].join(', ') + '. Revise la selección antes de continuar.');
  }
}

// =====================================================
// MAIN CALCULATION
// =====================================================

let NFS_CALC_STATE = null;

function getCalculationState() {
  if (!NFS_CALC_STATE) throw new Error('Los resultados de selección no están disponibles. Recalcule la selección.');
  return NFS_CALC_STATE;
}

function getCalculationDisplayResults() {
  const s = getCalculationState();
  const positive = (value, decimals) => value > 0 ? fmt(value, decimals) : '–';
  return {
    areaSuperficial: fmt(s.areaSuperficial, 2),
    volumenUtil: fmt(s.volumenUtil, 2),
    diametroEquiv: s.tipoTanque === 'CIRCULAR' ? '' : fmt(s.diametroEquiv, 2),
    factorViscosidad: fmt(s.factorViscosidad, 4),
    intensidadRecomendada: s.intensidadRecomendada,
    numPropelas: Number.isFinite(s.numPropelas) ? fmt(s.numPropelas, 0) : '–',
    rpmRef: s.rpmRef > 0 ? s.rpmRef.toFixed(1) : '–',
    rpmMax: s.rpmRef > 0 ? (s.rpmRef * 1.1).toFixed(1) : '–',
    caudal1: positive(s.caudales[0], 1),
    caudal2: positive(s.caudales[1], 1),
    caudal3: positive(s.caudales[2], 1),
    caudal4: positive(s.caudales[3], 1),
    vueltas: fmt(s.vueltas, 2),
    potAgua1: fmt(s.potenciasAgua[0], 4),
    potAgua2: fmt(s.potenciasAgua[1], 4),
    potAgua3: fmt(s.potenciasAgua[2], 4),
    potAgua4: fmt(s.potenciasAgua[3], 4),
    potAguaTotal: fmt(s.potAguaTotal, 4),
    longitudEje: fmt(s.longitudEje, 3),
    nivelAgitacion: fmt(s.nivelAgitacion, 3),
    estadoAgitacion: s.estadoAgitacion,
    potenciaRequerida: fmt(s.potenciaRequerida, 2),
    motorCercano: s.motorCercano !== null ? s.motorCercano.toFixed(2) : '–',
  };
}

function updateGeneralInfoSummary() {
  document.querySelectorAll('.general-info-summary output').forEach(output => {
    const source = output.getAttribute('for');
    const empty = source === 'cliente' || source === 'elaboro' ? 'Sin seleccionar' : '—';
    output.textContent = document.getElementById(source).value.trim() || empty;
  });
}

function calculate() {
  NFS_CALC_STATE = null;
  updateGeneralInfoSummary();
  /* ── 1. Tank ── */
  const tankType = document.querySelector('input[name="tipoTanque"]:checked').value;
  const alturaUtil  = parseFloat(document.getElementById('alturaUtil').value)  || 0;
  const alturaTotal = parseFloat(document.getElementById('alturaTotal').value) || 0;
  const coneNote  = document.getElementById('coneDimensionsNote');
  const torisNote = document.getElementById('torisphericalDimensionsNote');
  const bodyNote  = document.getElementById('bodyConicalNote');

  let tankDiameter;        // nominal/top diameter – used for labels and the rectangular Rp ratio
  let tankProfile = null;  // circular tank diameter-vs-height profile (null for rectangular tanks)
  let areaSuperficial, volumenUtil, diametroEquiv = NaN;

  if (tankType === 'CIRCULAR') {
    const shape = readCircularTankShape();
    tankDiameter = shape.diamTop;
    tankProfile = tankDiameterProfile(shape, alturaTotal);
    const liquidDiameter = diameterAtHeight(tankProfile, Math.min(Math.max(alturaUtil, 0), alturaTotal));
    areaSuperficial = Math.pow(liquidDiameter, 2) * 0.7854;          // π/4 * D² at the liquid surface
    volumenUtil = tankVolumeAtHeight(tankProfile, alturaUtil);

    let valid = alturaUtil <= alturaTotal;
    coneNote.classList.add('hidden');
    torisNote.classList.add('hidden');
    bodyNote.classList.add('hidden');

    if (shape.bodyConico) {
      valid = valid && shape.diamTop > 0 && shape.diamBottom >= 0 && shape.diamBottom < shape.diamTop;
      bodyNote.classList.toggle('hidden', valid);
      bodyNote.textContent = valid ? '' :
        'Revise las dimensiones: el diámetro inferior debe ser menor que el diámetro superior y la altura útil no puede superar la altura total.';
    } else if (shape.fondo === 'CONICO') {
      valid = valid && shape.shapeHeight > 0 && shape.shapeHeight <= alturaTotal &&
        shape.shapeBottomDiam >= 0 && shape.shapeBottomDiam < shape.diamTop;
      coneNote.classList.toggle('hidden', valid);
      coneNote.textContent = valid ? '' :
        'Revise las dimensiones: la altura del cono debe ser mayor que 0 y no superar la altura total, la altura útil no puede superar la altura total y el diámetro del fondo debe ser menor que el diámetro del tanque.';
    } else if (shape.fondo === 'TORISFERICO') {
      valid = valid && shape.shapeHeight > 0 && shape.shapeHeight <= alturaTotal &&
        shape.shapeHeight <= shape.diamTop / 2 + 1e-9;
      torisNote.classList.toggle('hidden', valid);
      torisNote.textContent = valid ? '' :
        'Revise las dimensiones: la altura del fondo toriesférico debe ser mayor que 0, no superar la mitad del diámetro ni la altura total, y la altura útil no puede superar la altura total.';
    }
    if (!valid) volumenUtil = NaN;
  } else {
    const ancho   = parseFloat(document.getElementById('ancho').value)   || 0;
    const longitud = parseFloat(document.getElementById('longitud').value) || 0;
    const dEquiv  = Math.sqrt(ancho * longitud * 4 / Math.PI);           // equiv diameter
    diametroEquiv = dEquiv;
    tankDiameter  = dEquiv;
    areaSuperficial = ancho * longitud;                                   // actual rectangular area
    volumenUtil = areaSuperficial * alturaUtil;
    coneNote.classList.add('hidden');
    torisNote.classList.add('hidden');
    bodyNote.classList.add('hidden');
  }

  /* ── 2. Fluid ── */
  const proceso   = document.getElementById('proceso').value;
  updateProcessRecommendationsIndicator();
  const viscosidad = parseFloat(document.getElementById('viscosidad').value) || 1;
  const densidad   = parseFloat(document.getElementById('densidad').value)   || 1;
  const fVisc      = viscosityFactor(viscosidad);
  const bafles     = document.querySelector('input[name="bafles"]:checked').value === 'SI';
  const intensity  = getIntensity(proceso);

  document.getElementById('viscosityEstimateNote').classList.toggle('hidden', viscosidad <= 2000);
  document.getElementById('intensidadRecomendada2').value = intensity;

  /* ── 3. Propellers ── */
  const rpm = parseFloat(document.getElementById('rpm').value) || 0;

  const props = [1, 2, 3, 4].map(n => {
    const tipoEl  = document.getElementById('tipo' + n);
    const modelEl = document.getElementById('modelo' + n);
    const tipo    = tipoEl ? tipoEl.value : 'N.A.';
    const modelo  = modelEl ? modelEl.value : 'N.A.';
    const data    = PROPELLERS[modelo] || PROPELLERS['N.A.'];
    return { tipo, modelo, data };
  });

  // Number of required propellers (based on propeller #1 diameter)
  const D1_mm = props[0].data.D;
  const D1_m  = D1_mm / 1000;
  let numPropelasReq = NaN;
  if (D1_mm > 0 && alturaUtil > 0) {
    numPropelasReq = (alturaUtil - 1.5 * D1_m) / D1_m;
  }

  // Propeller positions (height from tank bottom), needed to evaluate the
  // tank diameter actually facing each propeller when the body/bottom tapers.
  const geometry = getAgitatorGeometry();

  // Per-propeller outputs
  props.forEach((p, idx) => {
    const n    = idx + 1;
    const data = p.data;
    const D_mm = data.D;
    const D_m  = D_mm / 1000;
    const Kp   = data.Kp;
    const Nq   = data.Nq;

    const propHeight = geometry.positions[idx];
    const effectiveTankDiameter = (tankProfile && Number.isFinite(propHeight))
      ? diameterAtHeight(tankProfile, Math.min(Math.max(propHeight, 0), alturaTotal))
      : tankDiameter;
    const Rp   = (effectiveTankDiameter > 0 && D_mm > 0) ? D_m / effectiveTankDiameter : 0;

    document.getElementById('diam' + n).value = D_mm > 0 ? String(D_mm) : '–';
    document.getElementById('rp' + n).value   = Rp > 0 ? fmt(Rp, 4) : '–';
    document.getElementById('kp' + n).value   = Kp > 0 ? fmt(Kp, 4) : '–';
    document.getElementById('nq' + n).value   = Nq > 0 ? fmt(Nq, 4) : '–';

    // Local agitation index = Q_local / (area * 108)
    let idxLocal = '–';
    if (D_mm > 0 && rpm > 0 && areaSuperficial > 0) {
      const Qlocal = propellerFlow(Nq, rpm, D_mm);
      idxLocal = fmt(Qlocal / (areaSuperficial * 108), 3);
    }
    document.getElementById('idxLocal' + n).value = idxLocal;
  });

  // RPM reference / max for propeller 1
  const rpmRef = props[0].data.rpm;
  const rpmWarning = document.getElementById('rpmWarningNote');
  const exceedsMaxRpm = rpmRef > 0 && rpm > rpmRef * 1.1;
  rpmWarning.classList.toggle('hidden', !exceedsMaxRpm);
  rpmWarning.textContent = exceedsMaxRpm
    ? `Las rpm seleccionadas superan en más de 10% las rpm de referencia (${rpmRef.toFixed(1)}) para esta propela, usar con precaución`
    : '';

  // ── Flows ──
  // Q1 = full flow of propeller 1
  // Q_total_N = Q1 + 0.25*Q2 + 0.25*Q3 + 0.25*Q4  (secondary propellers = 25% contribution)
  const flows = props.map(p => {
    if (p.data.D === 0 || rpm === 0) return 0;
    return propellerFlow(p.data.Nq, rpm, p.data.D);
  });

  const caudal1 = flows[0];
  const caudal2 = caudal1 + 0.25 * flows[1];
  const caudal3 = caudal2 + 0.25 * flows[2];
  const caudal4 = caudal3 + 0.25 * flows[3];

  // Vueltas/h = caudal4 / volumen
  const vueltas = (volumenUtil > 0 && caudal4 > 0) ? caudal4 / volumenUtil : NaN;

  // ── Powers ──
  const powers = props.map(p => {
    if (p.data.D === 0 || rpm === 0) return 0;
    return propellerPower(p.data.Kp, rpm, p.data.D);
  });

  const potAguaTotal = powers.reduce((a, b) => a + b, 0);

  /* ── 4. Results ── */

  // Shaft length: totalHeight – pct * D1_m
  const updatedGeometry = updateAgitatorGeometry();
  const longitudEje = updatedGeometry.length;

  // Agitation level: totalFlow / (area * 108)
  const nivelAgitacion = (areaSuperficial > 0 && caudal4 > 0)
    ? caudal4 / (areaSuperficial * 108)
    : NaN;
  const nivelEl = document.getElementById('nivelAgitacion');

  // Color-code agitation level vs recommended range
  let estadoAgitacion = '–';
  nivelEl.classList.remove('status-ok', 'status-warn', 'status-error');
  if (!isNaN(nivelAgitacion) && intensity !== '–') {
    const status = checkIntensity(nivelAgitacion, intensity);
    if (status === 'ok')   nivelEl.classList.add('status-ok');
    if (status === 'low')  nivelEl.classList.add('status-warn');
    if (status === 'high') nivelEl.classList.add('status-error');
    estadoAgitacion =
      status === 'ok'   ? '✔ DENTRO DEL RANGO RECOMENDADO' :
      status === 'low'  ? '⚠ POR DEBAJO DEL RANGO RECOMENDADO' :
                          '⚠ POR ENCIMA DEL RANGO RECOMENDADO';
  }

  // Required power:
  // =IF(bafles, potAguaTotal*fVisc*densidad*1.4*1.3, potAguaTotal*fVisc*densidad*1.3)
  const potenciaRequerida = bafles
    ? potAguaTotal * fVisc * densidad * 1.4 * 1.3
    : potAguaTotal * fVisc * densidad * 1.3;

  // Standard motor selection
  const motor = (typeof getAppliedStandard === 'function' && getAppliedStandard())
    ? getAppliedStandard().product.power : selectMotor(potenciaRequerida);
  NFS_CALC_STATE = Object.freeze({
    tipoTanque: tankType, areaSuperficial, volumenUtil, diametroEquiv,
    factorViscosidad: fVisc, intensidadRecomendada: intensity, numPropelas: numPropelasReq,
    rpm, rpmRef, caudales: Object.freeze([caudal1, caudal2, caudal3, caudal4]),
    vueltas, potenciasAgua: Object.freeze(powers), potAguaTotal,
    diametros: Object.freeze(props.map(p => p.data.D)),
    brazos: Object.freeze(updatedGeometry.arms.slice()),
    posiciones: Object.freeze(updatedGeometry.positions.slice()), despeje: updatedGeometry.clearance,
    longitudEje, nivelAgitacion, estadoAgitacion,
    potenciaRequerida, motorCercano: motor,
  });
  let completed = false;
  try {
    for (const [id, value] of Object.entries(getCalculationDisplayResults())) {
      document.getElementById(id).value = value;
    }

    /* ── Summary ── */
    document.getElementById('sumCaudal').textContent     = caudal4 > 0 ? fmt(caudal4, 1) : '–';
    document.getElementById('sumIntensidad').textContent = !isNaN(nivelAgitacion) ? fmt(nivelAgitacion, 1) : '–';
    document.getElementById('sumRenovaciones').textContent = !isNaN(vueltas) ? fmt(vueltas, 1) : '–';
    document.getElementById('sumPotencia').textContent   = fmt(potenciaRequerida, 1);

    /* ── Reference table highlight ── */
    document.querySelectorAll('#refTableBody tr').forEach(tr => {
      const proc = tr.dataset.proceso;
      tr.classList.toggle('active-row', proc === proceso);
    });

    /* ── Tank diagram ── */
    if (typeof drawTankDiagram === 'function') drawTankDiagram();
    if (typeof drawTankTopView === 'function') drawTankTopView();

    /* ── Coding section ── */
    if (typeof updateCodingFromCalc === 'function') updateCodingFromCalc();
    if (typeof updateCostingFromSelection === 'function') updateCostingFromSelection();
    if (typeof refreshStandardApplication === 'function') refreshStandardApplication(potenciaRequerida);
    /* calculateShaft() (shaft.js) no se invoca: su pestaña está oculta y sus
       resultados no alimentan ninguna exportación/memoria de cálculo vigente
       (ver R-FUN-04 en el historial). og_shaft.js (calculateOG) es el cálculo
       de eje activo. */
    if (typeof calculateOG === 'function') calculateOG();
    if (typeof calculateGradientTab1 === 'function') calculateGradientTab1();
    completed = true;
  } finally {
    if (!completed) NFS_CALC_STATE = null;
  }
}

function collectSelectionExportInputErrors() {
  const errors = [];
  const read = (id, label, allowZero = false) => {
    const raw = String(document.getElementById(id).value).trim();
    const n = raw === '' ? NaN : Number(raw);
    if (!Number.isFinite(n) || (allowZero ? n < 0 : n <= 0)) {
      errors.push(`${label}: ingrese un número ${allowZero ? 'no negativo' : 'mayor que cero'}.`);
      return null;
    }
    return n;
  };
  const total = read('alturaTotal', 'Altura total');
  const useful = read('alturaUtil', 'Altura útil');
  if (total !== null && useful !== null && useful > total) {
    errors.push('La altura útil no puede superar la altura total.');
  }
  const tank = document.querySelector('input[name="tipoTanque"]:checked')?.value;
  if (tank === 'RECTANGULAR') {
    read('ancho', 'Ancho del tanque');
    read('longitud', 'Longitud del tanque');
  } else if (tank === 'CIRCULAR') {
    if (document.getElementById('cuerpoConico').checked) {
      const top = read('diametroSuperior', 'Diámetro superior');
      const bottom = read('diametroInferior', 'Diámetro inferior', true);
      if (top !== null && bottom !== null && bottom >= top) {
        errors.push('El diámetro inferior debe ser menor que el diámetro superior.');
      }
    } else {
      const diameter = read('diametro', 'Diámetro del tanque');
      const bottomType = document.querySelector('input[name="fondoTanque"]:checked')?.value;
      if (bottomType === 'CONICO') {
        const height = read('alturaCono', 'Altura del cono');
        const bottom = read('diametroFondoCono', 'Diámetro del fondo del cono', true);
        if (height !== null && total !== null && height > total) errors.push('La altura del cono no puede superar la altura total.');
        if (bottom !== null && diameter !== null && bottom >= diameter) errors.push('El diámetro del fondo del cono debe ser menor que el diámetro del tanque.');
      } else if (bottomType === 'TORISFERICO') {
        const height = read('alturaTorisferico', 'Altura del fondo toriesférico');
        if (height !== null && total !== null && height > total) errors.push('La altura del fondo toriesférico no puede superar la altura total.');
        if (height !== null && diameter !== null && height > diameter / 2 + 1e-9) errors.push('La altura del fondo toriesférico no puede superar la mitad del diámetro.');
      } else if (bottomType !== 'PLANO') {
        errors.push('Seleccione un fondo de tanque válido.');
      }
    }
  } else {
    errors.push('Seleccione un perfil de tanque válido.');
  }

  read('viscosidad', 'Viscosidad');
  read('densidad', 'Densidad');
  read('rpm', 'Velocidad de rotación');
  read('og_sigmaS', 'Esfuerzo admisible de corte');
  read('og_sigmaT', 'Esfuerzo admisible de tensión');
  const mode = document.getElementById('shaftLengthMode').value;
  if (mode === 'manual') read('shaftLengthManual', 'Longitud manual del eje');
  else if (mode !== 'auto') errors.push('Seleccione un modo válido de longitud del eje.');
  for (let n = 1; n <= 4; n++) {
    const model = document.getElementById('modelo' + n).value;
    const type = document.getElementById('tipo' + n).value;
    if (n > 1 && model === 'N.A.' && type === 'N.A.') continue;
    const data = Object.hasOwn(PROPELLERS, model) ? PROPELLERS[model] : null;
    if (!data || model === 'N.A.' || type !== data.type ||
        ['D', 'Kp', 'Nq', 'rpm'].some(key => !Number.isFinite(data[key]) || data[key] <= 0)) {
      errors.push(`Propela ${n}: seleccione un modelo con datos técnicos válidos.`);
      continue;
    }
    read(n === 1 ? 'pctFondo' : 'pctSeparacion' + n, `Posición de la propela ${n}`, true);
    read('og_fH' + n, `Factor de carga de la propela ${n}`, true);
  }
  return errors;
}

function collectSelectionExportResultErrors() {
  const s = getCalculationState();
  const errors = [];
  if (!Number.isFinite(s.areaSuperficial) || s.areaSuperficial <= 0) errors.push('El área superficial calculada no es válida.');
  if (!Number.isFinite(s.volumenUtil) || s.volumenUtil <= 0) errors.push('El volumen útil calculado no es válido.');
  if (!Number.isFinite(s.potenciaRequerida) || s.potenciaRequerida <= 0) errors.push('La potencia requerida calculada no es válida.');
  if (!OG_LAST_RESULT || ![OG_LAST_RESULT.TQmax, OG_LAST_RESULT.Mmax, OG_LAST_RESULT.dsShear_m,
    OG_LAST_RESULT.dsTensile_m, ...OG_LAST_RESULT.pipeStresses].every(Number.isFinite)) {
    errors.push('Los resultados de esfuerzo del eje no están disponibles o no son finitos.');
  }
  const total = Number(document.getElementById('alturaTotal').value);
  if (!Number.isFinite(s.longitudEje) || s.longitudEje <= 0 ||
      s.posiciones.some(position => position !== null &&
        (!Number.isFinite(position) || position < 0 || position > total))) {
    errors.push('Revise la longitud y las posiciones: hay datos inválidos o propelas fuera del tanque.');
  }
  return errors;
}

function prepareExportWithValidation(type) {
  const errors = [...collectSelectionExportInputErrors(), ...collectCosteoExportInputErrors()];
  if (!errors.length) {
    calculateCosteo();
    errors.push(...collectSelectionExportResultErrors(), ...collectCosteoExportResultErrors(type));
  }
  if (errors.length) {
    alert('No se puede generar el documento. Corrija los siguientes datos:\n\n' +
      errors.map(error => '- ' + error).join('\n'));
    return false;
  }
  return confirmExportWithWarnings(collectEngineeringWarnings());
}

/**
 * R-FUN-02: recopila las advertencias de ingeniería "activas" que ya calcula
 * `calculate()`/`calculateOG()` y que hoy solo se ven si el usuario revisa
 * cada pestaña. Se usa como compuerta blanda antes de exportar Oferta Word
 * y Presupuesto Excel (ver `confirmExportWithWarnings`), para exigir una
 * confirmación consciente en vez de exportar en silencio con un diseño que
 * ya se sabe fuera de rango.
 * @returns {string[]} lista de advertencias activas (vacía si no hay ninguna).
 */
function collectEngineeringWarnings() {
  const warnings = [];

  // RPM seleccionadas por encima de la RPM máxima recomendada (ver `calculate()`).
  const rpmNote = document.getElementById('rpmWarningNote');
  if (rpmNote && !rpmNote.classList.contains('hidden') && rpmNote.textContent.trim()) {
    warnings.push(rpmNote.textContent.trim());
  }

  // Nivel de agitación fuera del rango recomendado para el proceso.
  const nivelEl = document.getElementById('nivelAgitacion');
  if (nivelEl && (nivelEl.classList.contains('status-warn') || nivelEl.classList.contains('status-error'))) {
    const estado = document.getElementById('estadoAgitacion');
    warnings.push(`Nivel de agitación: ${estado ? estado.value : 'fuera del rango recomendado'}`);
  }

  // Potencia requerida mayor a la del motor estándar más grande disponible
  // (`selectMotor()`/`motorCercano` queda en '–' cuando no hay motor que cubra).
  const motorEl = document.getElementById('motorCercano');
  if (motorEl && motorEl.value === '–') {
    warnings.push('La potencia requerida supera el motor estándar más grande disponible.');
  }

  // Eje fuera de rango: ningún tamaño comercial (1" a 8", SCH40/SCH80) del
  // eje tubular cumple simultáneamente los criterios de corte y tensión
  // calculados en `calculateOG()`.
  const shearCells = document.querySelectorAll('[id^="og_shearOK_"]');
  if (shearCells.length) {
    const anyOk = [...shearCells].some(cell => {
      const sizeId = cell.id.replace('og_shearOK_', '');
      const tensCell = document.getElementById('og_tensOK_' + sizeId);
      return cell.value === 'SI' && tensCell && tensCell.value === 'SI';
    });
    if (!anyOk) {
      warnings.push('Ningún tamaño comercial de eje (1" a 8") cumple simultáneamente los criterios de corte y tensión; revise el diseño del eje.');
    }
  }

  return warnings;
}

/**
 * Muestra el resumen de advertencias activas y pide confirmación antes de
 * continuar con la exportación. Si no hay advertencias, no interrumpe nada.
 * @param {string[]} warnings  resultado de `collectEngineeringWarnings()`.
 * @returns {boolean} true si se debe continuar con la exportación.
 */
function confirmExportWithWarnings(warnings) {
  if (!warnings.length) return true;
  const msg = 'Se detectaron las siguientes advertencias de ingeniería activas:\n\n'
    + warnings.map(w => `- ${w}`).join('\n')
    + '\n\n¿Desea continuar con la exportación de todas formas?';
  return confirm(msg);
}

/**
 * Shows/hides the tank input groups according to the current cross-section
 * profile (circular/rectangular), main body geometry (cilíndrico/cónico) and
 * bottom shape (plano/cónico/toriesférico). Shared by the UI listeners and by
 * records.js when restoring a saved selection.
 */
function updateTankFieldVisibility() {
  const isRect = document.getElementById('tipoRectangular').checked;
  const bodyConico = !isRect && document.getElementById('cuerpoConico').checked;
  const fondo = document.querySelector('input[name="fondoTanque"]:checked')?.value || 'PLANO';

  document.getElementById('inputsRectangular').classList.toggle('hidden', !isRect);
  document.getElementById('bodyGeometryFields').classList.toggle('hidden', isRect);
  document.getElementById('inputsCircular').classList.toggle('hidden', isRect || bodyConico);
  document.getElementById('inputsCircularConico').classList.toggle('hidden', isRect || !bodyConico);
  document.getElementById('bottomTypeFields').classList.toggle('hidden', isRect || bodyConico);
  document.getElementById('coneDimensions').classList.toggle('hidden',
    isRect || bodyConico || fondo !== 'CONICO');
  document.getElementById('torisphericalDimensions').classList.toggle('hidden',
    isRect || bodyConico || fondo !== 'TORISFERICO');
}

// =====================================================
// INITIALISATION
// =====================================================

function buildReferenceTable() {
  const tbody = document.getElementById('refTableBody');
  tbody.innerHTML = '';
  NFS_DB.getProcesos().forEach(p => {
    const tr = document.createElement('tr');
    tr.dataset.proceso = p.label;
    tr.innerHTML = `<td>${NFS_UTIL.escapeHtml(p.label)}</td><td><span class="intensity-badge">${NFS_UTIL.escapeHtml(p.intensidad)}</span></td>`;
    tbody.appendChild(tr);
  });
}

function buildProcesoSelect() {
  const sel = document.getElementById('proceso');
  const prev = sel.value;
  sel.innerHTML = '';
  NFS_DB.getProcesos().forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.label;
    opt.textContent = p.label;
    sel.appendChild(opt);
  });
  /* Restore previous selection when possible */
  if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
  updateProcessRecommendationsIndicator();
}

function initModelDropdowns() {
  [1, 2, 3, 4].forEach(n => {
    const tipoEl  = document.getElementById('tipo' + n);
    const modelEl = document.getElementById('modelo' + n);
    if ((n === 1 || n === 2) && PROPELLERS['VR2A-055']) {
      tipoEl.value = PROPELLERS['VR2A-055'].type;
    }
    populateModelDropdown(modelEl, tipoEl.value);
    // Set defaults from the original Excel example: props 1 & 2 → VR2A-055
    if ((n === 1 || n === 2) && PROPELLERS['VR2A-055']) {
      modelEl.value = 'VR2A-055';
    }
  });
}

function applyProcessRecommendations() {
  const selected = document.getElementById('proceso').value;
  const process = NFS_DB.getProcesos().find(p => p.label === selected);
  const missing = [];
  for (const key of ['viscosidad', 'densidad']) {
    const value = process?.[key];
    const input = document.getElementById(key);
    const number = Number(value);
    if (value !== null && value !== undefined && value !== '' && Number.isFinite(number) &&
        number >= Number(input.min)) {
      input.value = String(number);
    } else {
      missing.push(key);
    }
  }
  document.getElementById('processRecommendationsNote').textContent = missing.length
    ? `Sin valor típico de ${missing.join(' y ')} para este proceso; se conserva el valor actual. Puede definirlo en Base de datos.`
    : 'Viscosidad y densidad inicializadas con los valores típicos del proceso. Puede editarlas.';
  calculate();
}

function attachListeners() {
  document.getElementById('proceso').addEventListener('change', applyProcessRecommendations);
  const ids = [
    'tipoCircular', 'tipoRectangular',
    'cuerpoCilindrico', 'cuerpoConico',
    'fondoPlano', 'fondoConico', 'fondoTorisferico',
    'diametro', 'diametroSuperior', 'diametroInferior', 'ancho', 'longitud',
    'alturaUtil', 'alturaTotal', 'alturaCono', 'diametroFondoCono', 'alturaTorisferico',
    'baflesSi', 'baflesNo',
    'proceso',
    'viscosidad', 'densidad',
    'rpm', 'pctFondo',
  ];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', calculate);
    if (el) el.addEventListener('change', calculate);
  });

  // Tank type / body geometry / bottom shape toggles: show/hide dimension inputs
  document.querySelectorAll('input[name="tipoTanque"]').forEach(el => {
    el.addEventListener('change', () => {
      if (document.getElementById('tipoRectangular').checked) {
        document.getElementById('cuerpoCilindrico').checked = true;
        document.getElementById('fondoPlano').checked = true;
      }
      updateTankFieldVisibility();
      calculate();
    });
  });
  document.querySelectorAll('input[name="geometriaCuerpo"]').forEach(el => {
    el.addEventListener('change', () => {
      if (document.getElementById('cuerpoConico').checked) {
        document.getElementById('fondoPlano').checked = true;
      }
      updateTankFieldVisibility();
      calculate();
    });
  });
  document.querySelectorAll('input[name="fondoTanque"]').forEach(el => {
    el.addEventListener('change', () => {
      updateTankFieldVisibility();
      calculate();
    });
  });

  document.querySelectorAll('input[name="paramCirculacion"]').forEach(el => {
    el.addEventListener('change', calculate);
  });

  // Model selects
  [1, 2, 3, 4].forEach(n => {
    document.getElementById('modelo' + n).addEventListener('change', calculate);
  });

  const actionsMenu = document.getElementById('actionsMenu');
  if (actionsMenu) {
    actionsMenu.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        actionsMenu.removeAttribute('open');
      });
    });

    document.addEventListener('click', ev => {
      if (!actionsMenu.contains(ev.target)) {
        actionsMenu.removeAttribute('open');
      }
    });

    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') {
        actionsMenu.removeAttribute('open');
      }
    });
  }

  document.querySelectorAll('.meta-header-details').forEach(metaMenu => {
    document.addEventListener('click', ev => {
      if (!metaMenu.contains(ev.target)) metaMenu.removeAttribute('open');
    });
    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') metaMenu.removeAttribute('open');
    });
  });
}

function setDefaultDate() {
  const d = new Date();
  const iso = d.toISOString().split('T')[0];
  document.getElementById('fecha').value = iso;
}

/* =====================================================
   CONSIDERACIONES TÉCNICAS PARTICULARES (dynamic lines)
   Each line is a single-text-input row; the hidden
   #comentarios textarea stays in sync (joined by "\n")
   so every other module (records, offer, exports) keeps
   reading/writing a single "comentarios" string.
   Functions take optional (listId, lineClass, hiddenId)
   so the same logic drives both the client-facing list
   (#comentariosList) and the internal-only list
   (#comentariosInternasList).
   ===================================================== */
function _comentariosSyncHidden(lineClass, hiddenId) {
  lineClass = lineClass || 'input-comentario-line';
  hiddenId  = hiddenId  || 'comentarios';
  const hidden = document.getElementById(hiddenId);
  if (!hidden) return;
  const lines = [...document.querySelectorAll('.' + lineClass)].map(i => i.value);
  hidden.value = lines.join('\n');
}

function addComentarioField(value, listId, lineClass, hiddenId) {
  listId    = listId    || 'comentariosList';
  lineClass = lineClass || 'input-comentario-line';
  hiddenId  = hiddenId  || 'comentarios';
  const list = document.getElementById(listId);
  if (!list) return;
  list.dataset.lineClass = lineClass;
  list.dataset.hiddenId  = hiddenId;
  const row = document.createElement('div');
  row.className = 'comentario-row';
  row.innerHTML =
    `<input type="text" class="${lineClass}" placeholder="Ingresar consideración técnica..." />` +
    '<button type="button" class="btn-db btn-db-del" onclick="removeComentarioField(this)">🗑</button>';
  const input = row.querySelector('.' + lineClass);
  if (hiddenId === 'cst_comerciales' || hiddenId === 'cst_comerciales_internas') {
    input.placeholder = 'Ingresar consideración comercial...';
  }
  input.value = value || '';
  input.addEventListener('input', () => _comentariosSyncHidden(lineClass, hiddenId));
  list.appendChild(row);
  _comentariosSyncHidden(lineClass, hiddenId);
  return input;
}

function removeComentarioField(btn) {
  const row  = btn.closest('.comentario-row');
  const list = row.closest('.comentarios-list');
  const lineClass = (list && list.dataset.lineClass) || 'input-comentario-line';
  const hiddenId  = (list && list.dataset.hiddenId)  || 'comentarios';
  row.remove();
  if (list && !list.children.length) addComentarioField('', list.id, lineClass, hiddenId);
  _comentariosSyncHidden(lineClass, hiddenId);
}

/** Rebuilds the dynamic lines from a stored "comentarios" string (newline-separated). */
function renderComentariosFromString(str, listId, lineClass, hiddenId) {
  listId    = listId    || 'comentariosList';
  lineClass = lineClass || 'input-comentario-line';
  hiddenId  = hiddenId  || 'comentarios';
  const list = document.getElementById(listId);
  if (!list) return;
  list.innerHTML = '';
  const lines = String(str || '').split('\n').filter(l => l.trim() !== '');
  if (!lines.length) {
    addComentarioField('', listId, lineClass, hiddenId);
    addComentarioField('', listId, lineClass, hiddenId);
    return;
  }
  lines.forEach(l => addComentarioField(l, listId, lineClass, hiddenId));
}

document.addEventListener('DOMContentLoaded', () => {
  NFS_DB.load();
  setDefaultDate();
  buildProcesoSelect();
  buildReferenceTable();
  initModelDropdowns();
  attachListeners();
  updateTankFieldVisibility();
  for (const id of ['cliente', 'contactoCliente', 'ciudadCliente', 'telefonoCliente', 'celularCliente', 'correoCliente',
    'elaboro', 'cargoElaboro', 'extensionElaboro', 'celularElaboro', 'correoElaboro']) {
    document.getElementById(id).addEventListener('input', updateGeneralInfoSummary);
    document.getElementById(id).addEventListener('change', updateGeneralInfoSummary);
  }
  renderComentariosFromString('');
  renderComentariosFromString('', 'comentariosInternasList', 'input-comentario-interna-line', 'comentariosInternas');
  applyProcessRecommendations();
});
