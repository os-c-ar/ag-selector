/* =====================================================
   NFS – Selection Records Module
   • Saves selection history to localStorage
  • Exports to Excel 2003 XML (.xml) – no external lib
  • Imports from NFS-generated .xml files
   ===================================================== */

'use strict';

// =====================================================
// RECORDS STORAGE  (localStorage)
// =====================================================
const NFS_RECORDS = (function () {
  const KEY = 'nfs_selections_v1';
  const HANDLE_KEY = 'records';
  let _list = [];

  function _persist() {
    try { localStorage.setItem(KEY, NFS_UTIL.serializeVersionedItems(_list)); } catch (e) {}
  }

  /* Shared write-path adapter (R-ARQ-03): see persist.js createSyncedStore. */
  const _syncStore = createSyncedStore({
    serialize: () => NFS_UTIL.serializeVersionedItems(_list),
    onConflict(externalText) {
      try {
        const parsed = externalText.trim() ? NFS_UTIL.parseVersionedItems(externalText) : [];
        _list = parsed;
      } catch (_) { /* keep current in-memory data if the external file is invalid */ }
      _persist();
      if (typeof _recRenderTable === 'function') _recRenderTable();
      if (typeof _recRenderBadge === 'function') _recRenderBadge();
    },
  });

  function _afterMutate() {
    _persist();
    _syncStore.write().then(() => {
      if (_syncStore.getFileHandle() && !_syncStore.getFileError()) _recFlashSaved();
      _recUpdateFileStatus();
    });
  }

  function _load() {
    try {
      const raw = localStorage.getItem(KEY);
      _list = raw ? NFS_UTIL.parseVersionedItems(raw) : [];
    } catch (e) { _list = []; }
  }

  return {
    init()      { _load(); },
    getAll()    { return [..._list].reverse(); },   // newest first
    getById(id) { return _list.find(r => r.id === id); },
    count()     { return _list.length; },

    add(data) {
      const id = Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      _list.push({ id, fechaRegistro: new Date().toLocaleString('es-CO'), ...data });
      _afterMutate();
      return id;
    },

    update(id, data) {
      const i = _list.findIndex(r => r.id === id);
      if (i === -1) return false;
      _list[i] = { ..._list[i], ...data };
      _afterMutate();
      return true;
    },

    remove(id) {
      _list = _list.filter(r => r.id !== id);
      _afterMutate();
    },

    exportJSON() { return NFS_UTIL.serializeVersionedItems(_list); },

    importObject(arr) {
      if (!Array.isArray(arr)) return false;
      _list = arr;
      _afterMutate();
      return true;
    },
    importJSON(text) {
      const items = NFS_UTIL.parseVersionedItems(text);
      _list = items;
      _afterMutate();
    },

    setFileHandle(h) { _syncStore.setFileHandle(h); },
    getFileHandle()  { return _syncStore.getFileHandle(); },
    handleKey: HANDLE_KEY,
    markSynced(text) { _syncStore.markSynced(text); },
    getFileError()   { return _syncStore.getFileError(); },
  };
})();

/* Tracks whether the current form is editing an existing history record */
let _activeRecordId = null;
let _selectionDirty = false;
let _selectionBaseline = null;
let _suppressSelectionDirty = false;

function _selectionStateSignature() {
  if (typeof gatherSelectionData === 'function') {
    try { return JSON.stringify(gatherSelectionData()); }
    catch (_) {}
  }
  const state = {};
  document.querySelectorAll('.main-content input, .main-content select, .main-content textarea').forEach(el => {
    if (!el.id) return;
    state[el.id] = el.type === 'checkbox' || el.type === 'radio'
      ? (el.checked ? el.value : null)
      : el.value;
  });
  return JSON.stringify(state);
}

function _markSelectionClean() {
  _selectionBaseline = _selectionStateSignature();
  _selectionDirty = false;
  _updateDirtySelectionUI();
}

function _markSelectionDirty() {
  if (_suppressSelectionDirty) return;
  const current = _selectionStateSignature();
  _selectionDirty = _selectionBaseline !== null && current !== _selectionBaseline;
  _updateDirtySelectionUI();
}

function isSelectionDirty() {
  return _selectionDirty;
}

function _updateDirtySelectionUI() {
  const btn = document.getElementById('btnSaveSelection');
  if (btn && _activeRecordId) {
    btn.textContent = _selectionDirty ? '✏ Actualizar selección *' : '✏ Actualizar selección';
  }
}

function _setSaveButtonMode() {
  const btn = document.getElementById('btnSaveSelection');
  const floatingBtn = document.getElementById('btnFloatingSaveSelection');
  const label = _activeRecordId ? '✏ Actualizar selección' : '💾 Guardar selección';
  if (btn) btn.textContent = label;
  if (floatingBtn) {
    floatingBtn.textContent = label;
    floatingBtn.title = _activeRecordId
      ? 'Actualizar la selección cargada en el historial'
      : 'Guardar la selección actual en el historial';
  }
  const copyButton = document.getElementById('btnSaveAsNewSelection');
  if (copyButton) copyButton.classList.toggle('hidden', !_activeRecordId);
}

function _setActiveRecord(idOrNull) {
  _activeRecordId = idOrNull || null;
  _setSaveButtonMode();
  _updateDirtySelectionUI();
}

// =====================================================
// GATHER  – read every editable field + computed results
// =====================================================
function gatherSelectionData() {
  const calc = getCalculationState();
  const v  = id => { const el = document.getElementById(id); return el ? el.value : ''; };
  const rb = name => { const el = document.querySelector(`input[name="${name}"]:checked`); return el ? el.value : ''; };
  const tx = id => { const el = document.getElementById(id); return el ? el.textContent.trim() : ''; };
  const collectByPrefix = prefix => {
    const out = {};
    document.querySelectorAll(`[id^="${prefix}"]`).forEach(el => {
      if ('value' in el) out[el.id] = el.value;
    });
    return out;
  };

  return {
    // Header
    fecha:      v('fecha'),
    cotizacion: v('cotizacion'),
    cliente:    v('cliente'),
    contactoCliente: v('contactoCliente'),
    ciudadCliente:   v('ciudadCliente'),
    telefonoCliente: v('telefonoCliente'),
    celularCliente:  v('celularCliente'),
    correoCliente:   v('correoCliente'),
    elaboro:    v('elaboro'),
    cargoElaboro: v('cargoElaboro'),
    extensionElaboro: v('extensionElaboro'),
    celularElaboro: v('celularElaboro'),
    correoElaboro: v('correoElaboro'),

    // Tank identifiers
    nombreTanque: v('nombreTanque'),
    tagTanque:    v('tagTanque'),
    tagAgitador:  v('tagAgitador'),

    // 1. Tank
    tipoTanque:       rb('tipoTanque'),
    geometriaCuerpo:  rb('geometriaCuerpo'),
    diametro:         v('diametro'),
    diametroSuperior: v('diametroSuperior'),
    diametroInferior: v('diametroInferior'),
    ancho:            v('ancho'),
    longitud:         v('longitud'),
    fondoTanque:      rb('fondoTanque'),
    alturaCono:       v('alturaCono'),
    diametroFondoCono: v('diametroFondoCono'),
    alturaTorisferico: v('alturaTorisferico'),
    alturaUtil:       v('alturaUtil'),
    alturaTotal:      v('alturaTotal'),
    bafles:           rb('bafles'),
    paramCirculacion: rb('paramCirculacion'),

    // 2. Fluid
    proceso:    v('proceso'),
    viscosidad: v('viscosidad'),
    densidad:   v('densidad'),

    // 3. Propellers
    rpm:      v('rpm'),
    pctFondo: v('pctFondo'),
    agitatorPositions: captureAgitatorPositions(),
    agitatorProductFields: Object.fromEntries(STANDARD_PRODUCT_FIELDS.map(id => [id, v(id)])),
    standardApplication: typeof captureStandardApplication === 'function' ? captureStandardApplication() : null,
    propelas: [1, 2, 3, 4].map(n => ({
      tipo:     v('tipo' + n),
      modelo:   v('modelo' + n),
      diametro: calc.diametros[n - 1] > 0 ? String(calc.diametros[n - 1]) : '–',
    })),

    // 4. Final fields
    agitadorSeleccionado:     v('agitadorSeleccionado'),
    motoreductorSeleccionado: v('motoreductorSeleccionado'),
    tipoMotorreductor:        v('tipoMotorreductor'),
    comentarios:              v('comentarios'),
    comentariosInternas:      v('comentariosInternas'),

    // Coding section
    cod_tipo1:     v('cod_tipo1'),
    cod_num1:      v('cod_num1'),
    cod_diam1:     v('cod_diam1'),
    cod_tipo2:     v('cod_tipo2'),
    cod_num2:      v('cod_num2'),
    cod_diam2:     v('cod_diam2'),
    cod_velocidad: v('cod_velocidad'),
    cod_motor:     v('cod_motor'),
    cod_linterna:  v('cod_linterna'),
    cod_sello:     v('cod_sello'),
    cod_material:  v('cod_material'),
    cod_adicional: v('cod_adicional'),
    codigoAgitador: tx('cod_resultado'),
    costeoFields: collectByPrefix('cst_'),

    // Computed results (display-only in records; not re-applied on restore)
    resultados: getCalculationDisplayResults(),
  };
}

// =====================================================
// RESTORE  – populate every form field from a record
// =====================================================
function restoreSelectionData(rec) {
  if (!rec) return;
  _suppressSelectionDirty = true;
  if (typeof restoreStandardApplication === 'function') restoreStandardApplication(rec.standardApplication || null);
  restoreAgitatorPositions(rec.agitatorPositions, rec.pctFondo);
  if (!rec.standardApplication && rec.agitatorProductFields) {
    for (const id of STANDARD_PRODUCT_FIELDS) {
      if (typeof rec.agitatorProductFields[id] === 'string') {
        document.getElementById(id).value = rec.agitatorProductFields[id];
      }
    }
  }

  const sv = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
  const sr = (name, val) => {
    document.querySelectorAll(`input[name="${name}"]`).forEach(el => { if (el.value === val) el.checked = true; });
  };

  // Header
  sv('fecha',      rec.fecha);
  sv('cotizacion', rec.cotizacion);
  sv('cliente',    rec.cliente);
  sv('contactoCliente', rec.contactoCliente);
  sv('ciudadCliente',   rec.ciudadCliente);
  sv('telefonoCliente', rec.telefonoCliente);
  sv('celularCliente',  rec.celularCliente);
  sv('correoCliente',   rec.correoCliente);
  sv('elaboro',    rec.elaboro);
  sv('cargoElaboro', rec.cargoElaboro);
  sv('extensionElaboro', rec.extensionElaboro);
  sv('celularElaboro', rec.celularElaboro);
  sv('correoElaboro', rec.correoElaboro);

  // Tank identifiers
  sv('nombreTanque', rec.nombreTanque);
  sv('tagTanque',    rec.tagTanque);
  sv('tagAgitador',  rec.tagAgitador);

  // 1. Tank
  const isRect = rec.tipoTanque === 'RECTANGULAR';
  sr('tipoTanque', rec.tipoTanque);
  sr('geometriaCuerpo', !isRect && rec.geometriaCuerpo === 'CONICO' ? 'CONICO' : 'CILINDRICO');
  const fondoTanque = !isRect && ['CONICO', 'TORISFERICO'].includes(rec.fondoTanque) ? rec.fondoTanque : 'PLANO';
  sr('fondoTanque', fondoTanque);
  sv('diametro',    rec.diametro);
  sv('diametroSuperior', rec.diametroSuperior);
  sv('diametroInferior', rec.diametroInferior);
  sv('ancho',       rec.ancho);
  sv('longitud',    rec.longitud);
  sv('alturaCono', rec.alturaCono);
  sv('diametroFondoCono', rec.diametroFondoCono);
  sv('alturaTorisferico', rec.alturaTorisferico);
  sv('alturaUtil',  rec.alturaUtil);
  sv('alturaTotal', rec.alturaTotal);
  if (typeof updateTankFieldVisibility === 'function') updateTankFieldVisibility();
  sr('bafles',           rec.bafles);
  sr('paramCirculacion', rec.paramCirculacion);

  // 2. Fluid
  const procesoSel = document.getElementById('proceso');
  if (procesoSel) {
    [...procesoSel.options].forEach(o => { o.selected = (o.value === rec.proceso); });
  }
  sv('viscosidad', rec.viscosidad);
  sv('densidad',   rec.densidad);

  // 3. Propellers
  sv('rpm',      rec.rpm);
  sv('pctFondo', rec.pctFondo);
  if (rec.propelas && typeof populateModelDropdown === 'function') {
    rec.propelas.forEach((p, i) => {
      const n      = i + 1;
      const tipoEl = document.getElementById('tipo' + n);
      const modEl  = document.getElementById('modelo' + n);
      if (!tipoEl || !modEl) return;
      const data = Object.hasOwn(PROPELLERS, p.modelo) ? PROPELLERS[p.modelo] : null;
      if (!data) {
        alert('El modelo ' + p.modelo + ' del registro no existe en la base de propelas. ' +
          'Se seleccionará N.A.; importe la base correspondiente y revise la selección.');
      }
      tipoEl.value = data ? data.type : 'N.A.';
      populateModelDropdown(modEl, tipoEl.value);
      modEl.value = data ? p.modelo : 'N.A.';
    });
  }

  // 4. Final fields
  sv('agitadorSeleccionado',     rec.agitadorSeleccionado);
  sv('motoreductorSeleccionado', rec.motoreductorSeleccionado);
  sv('tipoMotorreductor', rec.tipoMotorreductor ?? rec.agitatorProductFields?.tipoMotorreductor ??
    rec.standardApplication?.standard?.product?.fields?.tipoMotorreductor ?? 'COAXIAL');
  sv('comentarios',              rec.comentarios);
  sv('comentariosInternas',      rec.comentariosInternas);
  if (typeof renderComentariosFromString === 'function') {
    renderComentariosFromString(rec.comentarios);
    renderComentariosFromString(rec.comentariosInternas, 'comentariosInternasList', 'input-comentario-interna-line', 'comentariosInternas');
  }

  // Coding
  sv('cod_tipo1',     rec.cod_tipo1);
  sv('cod_num1',      rec.cod_num1);
  sv('cod_diam1',     rec.cod_diam1);
  sv('cod_tipo2',     rec.cod_tipo2);
  sv('cod_num2',      rec.cod_num2);
  sv('cod_diam2',     rec.cod_diam2);
  sv('cod_velocidad', rec.cod_velocidad);
  sv('cod_motor',     rec.cod_motor);
  sv('cod_linterna',  rec.cod_linterna);
  sv('cod_sello',     rec.cod_sello);
  sv('cod_material',  rec.cod_material);
  sv('cod_adicional', rec.cod_adicional);

  if (rec.costeoFields && typeof restoreCosteoFromRecord === 'function') {
    restoreCosteoFromRecord(rec.costeoFields);
  }

  // Trigger full recalculation
  if (typeof calculate        === 'function') calculate();
  if (typeof buildAgitatorCode === 'function') buildAgitatorCode();
  if (typeof calculateCosteo === 'function') calculateCosteo();
  _suppressSelectionDirty = false;
  _markSelectionClean();
}

// =====================================================
// EXPORT TO EXCEL  (Excel 2003 SpreadsheetML .xml)
// No external library required – works fully offline.
// A hidden sheet "NFS_DATA" stores the raw JSON so the
// file can be re-imported into the application later.
// =====================================================
async function _ensureXLSXLib() {
  if (window.XLSX) return window.XLSX;
  return NFS_VENDOR.loadScript('xlsx');
}

function _buildExportFileBaseName(record) {
  const date = (record.fecha || '').replace(/-/g, '') || new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const now  = new Date();
  const hh   = String(now.getHours()).padStart(2, '0');
  const mm   = String(now.getMinutes()).padStart(2, '0');
  const ss   = String(now.getSeconds()).padStart(2, '0');
  const cli  = (record.cliente || 'NFS').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 30);
  return `NFS_Agitador_${cli}_${date}_${hh}${mm}${ss}_v2`;
}

function _buildExportRows(record) {
  const r   = record;
  const res = r.resultados || {};
  const rows = [];
  const push = (...cells) => rows.push(cells.map(v => (v ?? '').toString()));
  const blank = () => push('');
  const section = t => push(t);
  const lv = (l, v, l2, v2) => {
    const row = [l ?? '', v ?? ''];
    if (l2 !== undefined) row.push(l2 ?? '', v2 ?? '');
    push(...row);
  };

  push('SELECCION DE AGITADOR - NFS');
  push(`Registro: ${r.fechaRegistro || ''}`);
  if (r.versionDescripcion) push(`Referencia / versión: ${r.versionDescripcion}`);
  else if (r.derivadoDe) push('Referencia / versión: Alternativa');
  blank();

  section('INFORMACION GENERAL');
  lv('Fecha', r.fecha, 'Cotizacion / Pedido No.', r.cotizacion);
  lv('Cliente', r.cliente, 'Elaboro', r.elaboro);
  lv('Nombre de contacto', r.contactoCliente, 'Ciudad', r.ciudadCliente);
  lv('Telefono', r.telefonoCliente, 'Celular', r.celularCliente);
  lv('Correo electronico', r.correoCliente);
  lv('Cargo', r.cargoElaboro, 'Extension', r.extensionElaboro);
  lv('Celular de quien elaboro', r.celularElaboro, 'Correo de quien elaboro', r.correoElaboro);
  lv('Nombre del Tanque', r.nombreTanque, 'TAG Tanque', r.tagTanque);
  lv('TAG Agitador', r.tagAgitador);
  blank();

  section('1. CARACTERISTICAS DEL TANQUE');
  lv('Perfil transversal', r.tipoTanque);
  const esCuerpoConico1 = r.tipoTanque === 'CIRCULAR' && r.geometriaCuerpo === 'CONICO';
  if (r.tipoTanque === 'CIRCULAR') {
    lv('Geometria del cuerpo principal', esCuerpoConico1 ? 'Conico' : 'Cilindrico vertical');
    if (esCuerpoConico1) lv('Diametro superior (m)', r.diametroSuperior, 'Diametro inferior (m)', r.diametroInferior);
    else lv('Diametro (m)', r.diametro);
  } else {
    lv('Ancho (m)', r.ancho, 'Longitud (m)', r.longitud);
  }
  if (r.tipoTanque === 'CIRCULAR' && !esCuerpoConico1) {
    if (r.fondoTanque === 'CONICO') {
      lv('Fondo del tanque', 'Conico', 'Altura del cono (m)', r.alturaCono);
      lv('Diametro del fondo del cono (m)', r.diametroFondoCono);
    } else if (r.fondoTanque === 'TORISFERICO') {
      lv('Fondo del tanque', 'Toriesferico', 'Altura del fondo toriesferico (m)', r.alturaTorisferico);
    } else {
      lv('Fondo del tanque', 'Plano');
    }
  }
  if (res.diametroEquiv) lv('Diametro equivalente (m)', res.diametroEquiv);
  lv('Altura util (m)', r.alturaUtil, 'Altura total (m)', r.alturaTotal);
  lv('Lleva bafles?', r.bafles, 'Area superficial (m2)', res.areaSuperficial);
  lv('Volumen util (m3)', res.volumenUtil);
  blank();

  section('2. CARACTERISTICAS DEL FLUIDO');
  lv('Proceso', r.proceso);
  lv('Intensidad recomendada', res.intensidadRecomendada);
  lv('Viscosidad (cps)', r.viscosidad, 'Factor por viscosidad', res.factorViscosidad);
  lv('Densidad (Ton/m3)', r.densidad);
  blank();

  section('3. SELECCION DE PROPELAS');
  lv('Velocidad de rotacion (rpm)', r.rpm, 'N propelas requeridas (est.)', res.numPropelas);
  lv('RPM referencia', res.rpmRef, 'RPM max. permitida (x1.1)', res.rpmMax);
  push('#', 'Tipo', 'Modelo');
  (r.propelas || []).forEach((p, i) => push(String(i + 1), p.tipo || '', p.modelo || ''));
  blank();

  section('Resultados de caudal');
  lv('Caudal 1 propela (m3/h)', res.caudal1, 'Caudal 2 propelas (m3/h)', res.caudal2);
  lv('Caudal 3 propelas (m3/h)', res.caudal3, 'Caudal 4 propelas (m3/h)', res.caudal4);
  lv('Renovaciones / hora', res.vueltas);
  blank();

  section('Potencias absorbidas en agua');
  lv('Potencia propela 1 (kW)', res.potAgua1, 'Potencia propela 2 (kW)', res.potAgua2);
  lv('Potencia propela 3 (kW)', res.potAgua3, 'Potencia propela 4 (kW)', res.potAgua4);
  lv('Potencia total en agua (kW)', res.potAguaTotal);
  blank();

  section('4. RESULTADOS FINALES');
  lv('Propela No.1 desde el fondo (%)', r.pctFondo, 'Longitud maxima del eje (m)', res.longitudEje);
  lv('Nivel de agitacion obtenido', res.nivelAgitacion, 'Intensidad recomendada (rango)', res.intensidadRecomendada);
  lv('Estado de agitacion', res.estadoAgitacion);
  lv('Potencia requerida (kW)', res.potenciaRequerida, 'Motor estandar seleccionado (kW)', res.motorCercano);
  lv('Agitador seleccionado', r.agitadorSeleccionado);
  lv('Motoreductor seleccionado', r.motoreductorSeleccionado);
  blank();

  section('CODIGO DEL AGITADOR');
  push(r.codigoAgitador || '-');
  blank();

  section('COMENTARIOS');
  push(r.comentarios || '');

  return rows;
}

function _exportRecordToXlsx(record, XLSX) {
  const wb = XLSX.utils.book_new();
  const wsMain = XLSX.utils.aoa_to_sheet(_buildExportRows(record));
  wsMain['!cols'] = [{ wch: 32 }, { wch: 28 }, { wch: 32 }, { wch: 28 }];

  const wsData = XLSX.utils.aoa_to_sheet([
    ['NFS_SELECTION_DATA_v1'],
    [JSON.stringify(record)],
  ]);

  XLSX.utils.book_append_sheet(wb, wsMain, 'Seleccion Agitador');
  XLSX.utils.book_append_sheet(wb, wsData, 'NFS_DATA');
  wb.Workbook = wb.Workbook || {};
  wb.Workbook.Sheets = wb.Workbook.Sheets || [];
  wb.Workbook.Sheets = [
    { name: 'Seleccion Agitador' },
    { name: 'NFS_DATA', Hidden: 1 },
  ];

  XLSX.writeFile(wb, `${_buildExportFileBaseName(record)}.xlsx`, { compression: true });
}

async function exportRecordToExcel(record) {
  try {
    const XLSX = await _ensureXLSXLib();
    _exportRecordToXlsx(record, XLSX);
    _showToast('✔ Archivo .xlsx exportado correctamente.');
    return;
  } catch (err) {
    console.warn('Fallo exportacion XLSX; se usara XML:', err);
    _showToast('⚠ No se pudo generar .xlsx. Se exportara como XML compatible.');
  }

  const r   = record;
  const res = r.resultados || {};

  /* ── XML helpers ── */
  function xEsc(s) {
    return String(s ?? '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/[\u{2000}-\u{206F}\u{2190}-\u{2BFF}\u{1F000}-\u{1FFFF}]/gu, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function cell(val, style) {
    const s = style ? ` ss:StyleID="${xEsc(style)}"` : '';
    return `<Cell${s}><Data ss:Type="String">${xEsc(String(val ?? ''))}</Data></Cell>`;
  }
  function row(...cells) { return `<Row>${cells.join('')}</Row>`; }
  function blankRow()    { return `<Row>${cell('')}</Row>`; }
  function section(t)    { return `<Row>${cell(t, 'sec')}</Row>`; }
  function lv(l, v, l2, v2) {
    let r = `<Row>${cell(l, 'lbl')}${cell(v)}`;
    if (l2 !== undefined) r += `${cell(l2, 'lbl')}${cell(v2)}`;
    return r + '</Row>';
  }

  const propRows = (r.propelas || []).map((p, i) =>
    row(cell(i + 1), cell(p.tipo), cell(p.modelo))
  ).join('\n');

  const esCuerpoConico2 = r.tipoTanque === 'CIRCULAR' && r.geometriaCuerpo === 'CONICO';

  const mainSheet = [
    row(cell('SELECCIÓN DE AGITADOR – NFS', 'title')),
    row(cell(`Registro: ${r.fechaRegistro || ''}`)),
    ...(r.versionDescripcion ? [row(cell(`Referencia / versión: ${r.versionDescripcion}`))]
      : r.derivadoDe ? [row(cell('Referencia / versión: Alternativa'))] : []),
    blankRow(),

    section('INFORMACIÓN GENERAL'),
    lv('Fecha', r.fecha,         'Cotización / Pedido No.', r.cotizacion),
    lv('Cliente', r.cliente,     'Elaboró', r.elaboro),
    lv('Cargo de quien elaboró', r.cargoElaboro, 'Extensión', r.extensionElaboro),
    lv('Celular de quien elaboró', r.celularElaboro, 'Correo de quien elaboró', r.correoElaboro),
    lv('Nombre del Tanque', r.nombreTanque, 'TAG Tanque', r.tagTanque),
    lv('TAG Agitador', r.tagAgitador),
    blankRow(),

    section('1. CARACTERÍSTICAS DEL TANQUE'),
    lv('Perfil transversal', r.tipoTanque),
    r.tipoTanque === 'CIRCULAR'
      ? lv('Geometría del cuerpo principal', esCuerpoConico2 ? 'Cónico' : 'Cilíndrico vertical')
      : '',
    r.tipoTanque === 'CIRCULAR'
      ? (esCuerpoConico2
          ? lv('Diámetro superior (m)', r.diametroSuperior, 'Diámetro inferior (m)', r.diametroInferior)
          : lv('Diámetro (m)', r.diametro))
      : lv('Ancho (m)', r.ancho, 'Longitud (m)', r.longitud),
    (!esCuerpoConico2 && r.fondoTanque === 'CONICO')
      ? lv('Fondo del tanque', 'Cónico', 'Altura del cono (m)', r.alturaCono)
      : (!esCuerpoConico2 && r.fondoTanque === 'TORISFERICO')
        ? lv('Fondo del tanque', 'Toriesférico', 'Altura del fondo toriesférico (m)', r.alturaTorisferico)
        : (r.tipoTanque === 'CIRCULAR' && !esCuerpoConico2) ? lv('Fondo del tanque', 'Plano') : '',
    (!esCuerpoConico2 && r.fondoTanque === 'CONICO') ? lv('Diámetro del fondo del cono (m)', r.diametroFondoCono) : '',
    res.diametroEquiv ? lv('Diámetro equivalente (m)', res.diametroEquiv) : '',
    lv('Altura útil (m)', r.alturaUtil,      'Altura total (m)', r.alturaTotal),
    lv('¿Lleva bafles?',  r.bafles,          'Área superficial (m²)', res.areaSuperficial),
    lv('Volumen útil (m³)', res.volumenUtil),
    blankRow(),

    section('2. CARACTERÍSTICAS DEL FLUIDO'),
    lv('Proceso', r.proceso),
    lv('Intensidad recomendada', res.intensidadRecomendada),
    lv('Viscosidad (cps)', r.viscosidad,   'Factor por viscosidad', res.factorViscosidad),
    lv('Densidad (Ton/m³)', r.densidad),
    blankRow(),

    section('3. SELECCIÓN DE PROPELAS'),
    lv('Velocidad de rotación (rpm)', r.rpm, 'N° propelas requeridas (est.)', res.numPropelas),
    lv('RPM referencia', res.rpmRef,          'RPM máx. permitida (×1.1)',   res.rpmMax),
    row(cell('#', 'lbl'), cell('Tipo', 'lbl'), cell('Modelo', 'lbl')),
    propRows,
    blankRow(),

    section('Resultados de caudal'),
    lv('Caudal 1 propela (m³/h)',   res.caudal1, 'Caudal 2 propelas (m³/h)', res.caudal2),
    lv('Caudal 3 propelas (m³/h)',  res.caudal3, 'Caudal 4 propelas (m³/h)', res.caudal4),
    lv('Renovaciones / hora',       res.vueltas),
    blankRow(),

    section('Potencias absorbidas en agua'),
    lv('Potencia propela 1 (kW)', res.potAgua1, 'Potencia propela 2 (kW)', res.potAgua2),
    lv('Potencia propela 3 (kW)', res.potAgua3, 'Potencia propela 4 (kW)', res.potAgua4),
    lv('Potencia total en agua (kW)', res.potAguaTotal),
    blankRow(),

    section('4. RESULTADOS FINALES'),
    lv('Propela No.1 desde el fondo (%)', r.pctFondo,          'Longitud máxima del eje (m)',        res.longitudEje),
    lv('Nivel de agitación obtenido',     res.nivelAgitacion,  'Intensidad recomendada (rango)',      res.intensidadRecomendada),
    lv('Estado de agitación',             res.estadoAgitacion),
    lv('Potencia requerida (kW)',          res.potenciaRequerida, 'Motor estándar seleccionado (kW)', res.motorCercano),
    lv('Agitador seleccionado',           r.agitadorSeleccionado),
    lv('Motoreductor seleccionado',       r.motoreductorSeleccionado),
    blankRow(),

    section('CÓDIGO DEL AGITADOR'),
    row(cell(r.codigoAgitador || '–', 'code')),
    blankRow(),

    section('COMENTARIOS'),
    row(cell(r.comentarios || '')),
  ].filter(s => s !== '').join('\n');
  const mainRowCount = (mainSheet.match(/<Row>/g) || []).length;

  /* Hidden sheet with raw JSON for re-import */
  const jsonEsc = xEsc(JSON.stringify(record));
  const dataSheet = `
  <Worksheet ss:Name="NFS_DATA">
    <Table ss:ExpandedColumnCount="1" ss:ExpandedRowCount="2">
      <Row><Cell><Data ss:Type="String">NFS_SELECTION_DATA_v1</Data></Cell></Row>
      <Row><Cell><Data ss:Type="String">${jsonEsc}</Data></Cell></Row>
    </Table>
    <x:WorksheetOptions>
      <x:Visible>SheetHidden</x:Visible>
      <x:ProtectObjects>False</x:ProtectObjects>
      <x:ProtectScenarios>False</x:ProtectScenarios>
    </x:WorksheetOptions>
  </Worksheet>`;

  const createdIso = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
          xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
          xmlns:html="http://www.w3.org/TR/REC-html40">
  <o:DocumentProperties>
    <o:Author>NFS</o:Author>
    <o:Created>${createdIso}</o:Created>
  </o:DocumentProperties>
  <x:ExcelWorkbook>
    <x:WindowHeight>12000</x:WindowHeight>
    <x:WindowWidth>22000</x:WindowWidth>
    <x:WindowTopX>0</x:WindowTopX>
    <x:WindowTopY>0</x:WindowTopY>
    <x:ProtectStructure>False</x:ProtectStructure>
    <x:ProtectWindows>False</x:ProtectWindows>
  </x:ExcelWorkbook>
  <Styles>
    <Style ss:ID="title">
      <Font ss:Bold="1" ss:Size="14" ss:Color="#0D2340"/>
    </Style>
    <Style ss:ID="sec">
      <Font ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1A4880" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="lbl">
      <Font ss:Bold="1"/>
      <Interior ss:Color="#DBE4FF" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="code">
      <Font ss:Bold="1" ss:Size="13" ss:Color="#0D2340" ss:Name="Consolas"/>
      <Interior ss:Color="#FFFBE6" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Selección Agitador">
    <Table ss:ExpandedColumnCount="4" ss:ExpandedRowCount="${mainRowCount}" ss:DefaultColumnWidth="60">
      <Column ss:Width="200"/>
      <Column ss:Width="200"/>
      <Column ss:Width="200"/>
      <Column ss:Width="200"/>
      ${mainSheet}
    </Table>
    <x:WorksheetOptions>
      <x:ProtectObjects>False</x:ProtectObjects>
      <x:ProtectScenarios>False</x:ProtectScenarios>
    </x:WorksheetOptions>
  </Worksheet>
  ${dataSheet}
</Workbook>`;

  const blob  = new Blob([xml], { type: 'application/xml;charset=utf-8' });
  const url   = URL.createObjectURL(blob);
  const fname = `${_buildExportFileBaseName(r)}.xml`;

  const a = Object.assign(document.createElement('a'), { href: url, download: fname });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =====================================================
// IMPORT FROM EXCEL  (NFS-generated .xml files only)
// =====================================================
async function importFromExcelFile(file, onSuccess) {
  const lowerName = String(file && file.name || '').toLowerCase();
  if (lowerName.endsWith('.xlsx')) {
    try {
      const XLSX = await _ensureXLSXLib();
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const ws = wb.Sheets['NFS_DATA'];
      if (!ws) {
        alert(
          'Este archivo .xlsx no contiene la hoja NFS_DATA requerida.\n\n' +
          'Solo se pueden importar archivos generados por esta aplicacion.'
        );
        return;
      }
      const markerCell = ws['A1'] ? String(ws['A1'].v || '') : '';
      const jsonCell   = ws['A2'] ? String(ws['A2'].v || '') : '';
      if (markerCell !== 'NFS_SELECTION_DATA_v1' || !jsonCell) {
        alert('No se encontraron datos validos de importacion en el archivo .xlsx.');
        return;
      }
      const record = JSON.parse(jsonCell);
      if (!confirm(
        '¿Cargar la selección desde el archivo Excel?\n\n' +
        `  Cliente:    ${record.cliente    || '(sin nombre)'}\n` +
        `  Fecha:      ${record.fecha      || '(sin fecha)'}\n` +
        `  Cotización: ${record.cotizacion || '(sin número)'}\n\n` +
        'Se reemplazarán todos los datos actuales.'
      )) return;

      _setActiveRecord(null);
      restoreSelectionData(record);
      if (typeof onSuccess === 'function') onSuccess(record);
      _showToast('✔ Selección importada desde Excel correctamente.');
      return;
    } catch (err) {
      alert('Error al importar el archivo .xlsx:\n' + err.message);
      return;
    }
  }

  const reader = new FileReader();
  reader.onload = e => {
    try {
      const text   = e.target.result;
      const marker = 'NFS_SELECTION_DATA_v1';
      const mi     = text.indexOf(marker);
      if (mi === -1) {
        alert(
          'Este archivo no es una selección exportada desde NFS,\n' +
          'o no contiene la hoja de datos de importación.\n\n' +
          'Solo se pueden importar archivos generados por esta aplicación.'
        );
        return;
      }
      /* The JSON is in the <Data> element immediately after the marker row */
      const afterMarker = text.indexOf('</Data>', mi);
      const nextData    = text.indexOf('<Data', afterMarker);
      const dataStart   = text.indexOf('>', nextData) + 1;
      const dataEnd     = text.indexOf('</Data>', dataStart);
      if (dataStart <= 0 || dataEnd === -1) {
        alert('No se encontraron datos válidos en el archivo.');
        return;
      }
      const jsonStr = text.slice(dataStart, dataEnd)
        .replace(/&amp;/g,  '&')
        .replace(/&lt;/g,   '<')
        .replace(/&gt;/g,   '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'");

      const record = JSON.parse(jsonStr);
      if (!confirm(
        '¿Cargar la selección desde el archivo Excel?\n\n' +
        `  Cliente:    ${record.cliente    || '(sin nombre)'}\n` +
        `  Fecha:      ${record.fecha      || '(sin fecha)'}\n` +
        `  Cotización: ${record.cotizacion || '(sin número)'}\n\n` +
        'Se reemplazarán todos los datos actuales.'
      )) return;

      _setActiveRecord(null);
      restoreSelectionData(record);
      if (typeof onSuccess === 'function') onSuccess(record);
      _showToast('✔ Selección importada desde Excel correctamente.');
    } catch (err) {
      alert('Error al importar el archivo:\n' + err.message);
    }
  };
  reader.readAsText(file, 'UTF-8');
}

// =====================================================
// SAVE CURRENT SELECTION
// =====================================================
function saveCurrentSelection() {
  const data = gatherSelectionData();
  if (!data.cliente && !data.cotizacion && !data.nombreTanque) {
    if (!confirm('No se ha ingresado cliente, cotización ni nombre de tanque.\n¿Guardar de todas formas?')) return;
  }

  if (_activeRecordId) {
    const ok = NFS_RECORDS.update(_activeRecordId, data);
    if (ok) {
      _markSelectionClean();
      _showToast('✔ Selección actualizada en el historial.');
      _recRenderBadge();
      return;
    }
    // Record may have been deleted while editing; fallback to creating a new one.
    _setActiveRecord(null);
  }

  const newId = NFS_RECORDS.add(data);
  _setActiveRecord(newId);
  _markSelectionClean();
  _showToast('✔ Selección guardada en el historial.');
  _recRenderBadge();
}

function saveAsNewSelection() {
  if (!_activeRecordId || !NFS_RECORDS.getById(_activeRecordId)) {
    _setActiveRecord(null);
    alert('Cargue una selección del historial antes de guardar una copia.');
    return;
  }
  const versionDescripcion = prompt(
    'Ingrese una referencia para identificar esta nueva selección.\n' +
    'Ejemplos: Oferta revisada, Alternativa con otro motor.'
  );
  if (versionDescripcion === null) return;
  const reference = versionDescripcion.trim();
  if (!reference) {
    alert('La referencia de la nueva selección es obligatoria.');
    return;
  }
  const data = gatherSelectionData();
  if (!data.cliente && !data.cotizacion && !data.nombreTanque) {
    if (!confirm('No se ha ingresado cliente, cotización ni nombre de tanque.\n¿Guardar de todas formas?')) return;
  }
  const newId = NFS_RECORDS.add({
    ...data,
    versionDescripcion: reference,
    derivadoDe: _activeRecordId,
  });
  _setActiveRecord(newId);
  _markSelectionClean();
  _showToast('✔ Nueva selección guardada como "' + reference + '". El registro original no se modificó.');
  _recRenderBadge();
}

// =====================================================
// RECORDS MODAL  – UI
// =====================================================
function openRecordsModal() {
  _recRenderTable();
  _recUpdateFileStatus();
  openNativeModal('recModal');
}

function closeRecordsModal() {
  closeNativeModal('recModal');
}

function newSelection() {
  if (_selectionDirty && !confirm('Hay cambios sin guardar. ¿Descartar estos cambios y crear una nueva selección?')) return;

  _suppressSelectionDirty = true;
  _setActiveRecord(null);
  document.querySelectorAll('.main-content input, .main-content select, .main-content textarea').forEach(el => {
    if (el.tagName === 'SELECT') {
      for (const option of el.options) option.selected = option.defaultSelected;
      if (!el.options.length) el.selectedIndex = -1;
    } else if (el.type === 'checkbox' || el.type === 'radio') {
      el.checked = el.defaultChecked;
    } else if (typeof el.defaultValue === 'string') {
      el.value = el.defaultValue;
    }
  });

  if (typeof setDefaultDate === 'function') setDefaultDate();
  if (typeof buildProcesoSelect === 'function') buildProcesoSelect();
  if (typeof initModelDropdowns === 'function') initModelDropdowns();
  if (typeof updateTankFieldVisibility === 'function') updateTankFieldVisibility();
  if (typeof renderComentariosFromString === 'function') {
    renderComentariosFromString('');
    renderComentariosFromString('', 'comentariosInternasList', 'input-comentario-interna-line', 'comentariosInternas');
  }
  if (typeof resetCosteoSelectionState === 'function') resetCosteoSelectionState();
  if (typeof switchTab === 'function') switchTab(1);
  if (typeof calculate === 'function') calculate();
  if (typeof buildAgitatorCode === 'function') buildAgitatorCode();

  _suppressSelectionDirty = false;
  _markSelectionClean();
  _showToast('✔ Formulario listo para una nueva selección.');
}

function _recRenderTable() {
  const tbody = document.getElementById('recTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  const filterEl = document.getElementById('recFilter');
  const query = String(filterEl?.value || '').trim().toLocaleLowerCase('es');
  const recs = NFS_RECORDS.getAll();
  const visible = query ? recs.filter(r => [
    r.fechaRegistro, r.versionDescripcion, r.derivadoDe ? 'Alternativa' : 'Selección original',
    r.cliente, r.cotizacion, r.nombreTanque, r.tagTanque, r.tagAgitador,
    r.codigoAgitador, r.proceso, r.agitadorSeleccionado,
  ].some(value => String(value || '').toLocaleLowerCase('es').includes(query))) : recs;
  if (!visible.length) {
    tbody.innerHTML =
      '<tr><td colspan="7" class="rec-empty">' +
      (recs.length ? 'No hay coincidencias con el filtro.' : 'No hay selecciones guardadas aún.') +
      '</td></tr>';
    return;
  }
  visible.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML =
      `<td class="rec-td-date">${_e(r.fechaRegistro || '')}</td>` +
      `<td>${_e(r.versionDescripcion || (r.derivadoDe ? 'Alternativa' : 'Selección original'))}</td>` +
      `<td>${_e(r.cliente || '–')}</td>` +
      `<td>${_e(r.cotizacion || '–')}</td>` +
      `<td>${_e(r.nombreTanque || '–')}</td>` +
      `<td class="rec-td-code">${_e(r.codigoAgitador || '–')}</td>` +
      `<td class="rec-td-actions">` +
        `<button class="btn-db btn-rec-load"  onclick="recLoad('${r.id}')">📂 Cargar</button>` +
        `<button class="btn-db btn-rec-excel" onclick="recExcel('${r.id}')">📊 Excel</button>` +
        `<button class="btn-db btn-db-del"    onclick="recDelete('${r.id}',this)">🗑</button>` +
      `</td>`;
    tbody.appendChild(tr);
  });
}

function recLoad(id) {
  const rec = NFS_RECORDS.getById(id);
  if (!rec) return;
  if (!confirm(
    '¿Cargar esta selección?\n\n' +
    `  Cliente: ${rec.cliente    || '(sin nombre)'}\n` +
    `  Fecha:   ${rec.fecha      || '(sin fecha)'}\n\n` +
    'Se reemplazarán todos los datos actuales.'
  )) return;
  try {
    restoreSelectionData(rec);
  } catch (e) {
    alert('No se pudo cargar la selección. Revise sus datos y las bases vinculadas:\n' + e.message);
    return;
  }
  closeRecordsModal();
  _setActiveRecord(id);
  _markSelectionClean();
  _showToast('✔ Selección cargada desde el historial.');
}

function recExcel(id) {
  const rec = NFS_RECORDS.getById(id);
  if (rec) exportRecordToExcel(rec);
}

function recDelete(id, btn) {
  if (!confirm('¿Eliminar esta selección del historial?')) return;
  NFS_RECORDS.remove(id);
  if (_activeRecordId === id) _setActiveRecord(null);
  btn.closest('tr').remove();
  _recRenderBadge();
  if (!document.getElementById('recTableBody').children.length) _recRenderTable();
}

function recImportExcel() {
  const input = Object.assign(document.createElement('input'), {
    type:   'file',
    accept: '.xlsx,.xml,.xls,text/xml,application/xml',
  });
  input.onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    await importFromExcelFile(file, savedRec => {
      /* Optionally also save the imported record to the local DB */
      if (confirm('¿Desea guardar esta selección importada en el historial local también?')) {
        const newId = NFS_RECORDS.add(savedRec);
        _setActiveRecord(newId);
        _recRenderBadge();
      }
    });
  };
  input.click();
}

/* =====================================================
   File System Access API – connect records file
   ===================================================== */

async function recConnectFile() {
  if (!window.showOpenFilePicker) {
    alert(
      'Tu navegador no soporta escritura directa a archivos (File System Access API).\n\n' +
      'Chrome / Edge 86+ soportan esta función.'
    );
    return;
  }
  try {
    const [handle] = await window.showOpenFilePicker({
      id: 'nfs-records',
      types: [{
        description: 'Historial de selecciones NFS (JSON)',
        accept: { 'application/json': ['.json'] },
      }],
      multiple: false,
    });

    const ok = await NFS_HANDLES.ensurePermission(handle);
    if (!ok) { alert('Se requiere permiso de escritura para vincular el archivo.'); return; }

    const file = await handle.getFile();
    const text = await file.text();
    if (text.trim()) {
      NFS_RECORDS.importJSON(text);
    }
    NFS_RECORDS.markSynced(text);

    NFS_RECORDS.setFileHandle(handle);
    await NFS_HANDLES.save(NFS_RECORDS.handleKey, handle);
    _recRenderTable();
    _recRenderBadge();
    _recUpdateFileStatus();
  } catch (e) {
    if (e.name !== 'AbortError') alert('Error al conectar con el archivo:\n' + e.message);
  }
}

async function _recTryAutoReconnect() {
  const handle = await NFS_HANDLES.load(NFS_RECORDS.handleKey);
  if (!handle) return;
  const ok = await NFS_HANDLES.ensurePermission(handle);
  if (!ok) return;

  /* Read, validate and hydrate memory with the current disk content before
     marking the handle as synced (R-ARQ-02). */
  const text = await NFS_HANDLES.readText(handle);
  try {
    if (text && text.trim()) {
      NFS_RECORDS.importJSON(text);
      _recRenderTable();
      _recRenderBadge();
    }
  } catch (e) {
    alert('El archivo vinculado de Historial de selecciones no es un JSON válido. Se conservan los datos actuales en memoria.');
    return;
  }

  NFS_RECORDS.setFileHandle(handle);
  NFS_RECORDS.markSynced(text);
  _recUpdateFileStatus();
}

function _recUpdateFileStatus() {
  const el = document.getElementById('recFileStatus');
  if (!el) return;
  const h = NFS_RECORDS.getFileHandle();
  const error = NFS_RECORDS.getFileError();
  if (error) {
    el.className = 'db-file-status db-file-disconnected';
    el.innerHTML = '<span class="db-file-icon">⚠️</span>' + _e(error);
  } else if (h) {
    el.className = 'db-file-status db-file-connected';
    el.innerHTML =
      '<span class="db-file-icon">🔗</span>' +
      'Vinculado a <strong>' + _e(h.name) + '</strong> – cambios guardados automáticamente en el archivo' +
      '<span id="recSaveIndicator" class="db-save-indicator"></span>';
  } else {
    el.className = 'db-file-status db-file-disconnected';
    el.innerHTML =
      '<span class="db-file-icon">💾</span>' +
      'Cambios guardados en el navegador. ' +
      '<button class="btn-db-link" onclick="recConnectFile()">Vincular archivo JSON…</button>' +
      ' para persistencia permanente.';
  }
  if (typeof _dbLinkRefreshGlobalBadge === 'function') _dbLinkRefreshGlobalBadge();
}

function _recFlashSaved() {
  const el = document.getElementById('recSaveIndicator');
  if (!el) return;
  el.textContent = ' ✓ guardado';
  el.style.opacity = '1';
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => { el.style.opacity = '0'; }, 2000);
}

/* Badge showing number of saved records */
function _recRenderBadge() {
  const badge = document.getElementById('recBadge');
  if (!badge) return;
  const n = NFS_RECORDS.count();
  badge.textContent  = n > 0 ? String(n) : '';
  badge.style.display = n > 0 ? 'inline-flex' : 'none';
}

// =====================================================
// TOAST NOTIFICATION
// =====================================================
function _showToast(msg, type = 'success') {
  let toast = document.getElementById('nfsToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id        = 'nfsToast';
    toast.className = 'nfs-toast';
    document.body.appendChild(toast);
  }
  toast.classList.remove('toast-warning', 'toast-error');
  if (type === 'warning') toast.classList.add('toast-warning');
  if (type === 'error') toast.classList.add('toast-error');
  toast.textContent = msg;
  toast.classList.add('visible');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('visible'), 3500);
}

/* Minimal HTML-escape for inline strings */
function _e(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// =====================================================
// INIT
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
  NFS_RECORDS.init();
  _setSaveButtonMode();
  setTimeout(() => {
    _markSelectionClean();
    document.addEventListener('input', _markSelectionDirty, true);
    document.addEventListener('change', _markSelectionDirty, true);
  }, 0);
  window.addEventListener('beforeunload', event => {
    if (!_selectionDirty) return;
    event.preventDefault();
    event.returnValue = '';
  });
  _recRenderBadge();
  _recTryAutoReconnect();
});
