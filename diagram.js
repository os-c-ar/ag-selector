/* =====================================================
   NFS – Tank & Agitator Elevation Diagram
   CIRCULAR    → single scaled SVG side-view.
   RECTANGULAR → two side-by-side elevation views (front
   view against "ancho" and side view against "longitud")
   sharing the same vertical scale, so the propeller
   diameters can be compared against both walls.
   Called from calculate() on every input change.
   ===================================================== */

'use strict';

/* ── Shared colour palette ── */
const _DIAG_NAVY    = '#0d2340';
const _DIAG_BLUE    = '#1a4880';
const _DIAG_BLUEMID = '#2062a8';
const _DIAG_DIM     = '#475569';
const _DIAG_PROPCOLS = [_DIAG_NAVY, _DIAG_BLUE, _DIAG_BLUEMID, '#4a90c4'];

// Approximate 4-pole IEC motor housing diameters (AC), in metres; not gearbox dimensions.
// Sources: CHT 56b; Techtop TAI/TCI frame ratings; DRG IEC motor dimensions (AC).
const _DIAG_MOTOR_DIAMETERS = [
  [0.09, 0.112], [0.12, 0.120], [0.18, 0.120], [0.25, 0.136], [0.37, 0.136],
  [0.55, 0.167], [0.75, 0.167], [1.1, 0.1824], [1.5, 0.1824], [2.2, 0.2054],
  [3, 0.2054], [4, 0.230], [5.5, 0.2584], [7.5, 0.2584], [11, 0.314],
  [15, 0.314], [18.5, 0.355], [22, 0.355], [30, 0.397], [37, 0.446],
  [45, 0.446], [55, 0.485], [75, 0.547], [90, 0.547], [110, 0.620],
  [132, 0.620], [160, 0.620],
];

function _diagMotorScale(power, tankScale, motorType, directDrive) {
  if (!Number.isFinite(power) || power <= 0 || !Number.isFinite(tankScale) || tankScale <= 0) return null;
  const reference = _DIAG_MOTOR_DIAMETERS.find(([kw]) => power <= kw);
  const motorWidth = !directDrive && motorType === 'CONICO' ? 36 : 34;
  return reference ? tankScale * reference[1] / motorWidth : null;
}

function _diagMotorTitleY(tY, motorScale, hasLantern) {
  const height = motorScale === null ? 0 : (hasLantern ? 117 : 88) * motorScale;
  return Math.min(tY - 135, tY - height - 18);
}

function _diagElevationViewBox(W, H, extraHeight, panels, motorScale, hasLantern, motorType, directDrive) {
  let left = 0, right = W, top = 0;
  for (const { cx, tY, showTitle, showLabel } of panels) {
    if (showTitle) top = Math.min(top, _diagMotorTitleY(tY, motorScale, hasLantern) - 16);
    if (motorScale === null) {
      if (showLabel) {
        left = Math.min(left, cx - 160);
        right = Math.max(right, cx + 160);
      }
      continue;
    }
    top = Math.min(top, tY - (hasLantern ? 117 : 88) * motorScale - 4);
    const conical = !directDrive && motorType === 'CONICO';
    left = Math.min(left, cx - 33 * motorScale - (showLabel && conical ? 170 : 4));
    right = Math.max(right, cx + (conical ? 101 : 43) * motorScale +
      (showLabel && !conical ? 170 : 4));
  }
  return `${left} ${top} ${right - left} ${H + extraHeight - top}`;
}

function _diagDefs() {
  return `<defs>
    <marker id="da"  markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <polygon points="0,0 8,4 0,8" fill="${_DIAG_DIM}"/>
    </marker>
    <marker id="daR" markerWidth="8" markerHeight="8" refX="2" refY="4" orient="auto">
      <polygon points="8,0 0,4 8,8" fill="${_DIAG_DIM}"/>
    </marker>
    <marker id="daB"  markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <polygon points="0,0 8,4 0,8" fill="${_DIAG_BLUEMID}"/>
    </marker>
    <marker id="daBR" markerWidth="8" markerHeight="8" refX="2" refY="4" orient="auto">
      <polygon points="8,0 0,4 8,8" fill="${_DIAG_BLUEMID}"/>
    </marker>
    ${_DIAG_PROPCOLS.map((col, i) => `
    <marker id="propDa${i}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
      <polygon points="0,0 7,3.5 0,7" fill="${col}"/>
    </marker>
    <marker id="propDaR${i}" markerWidth="7" markerHeight="7" refX="1" refY="3.5" orient="auto">
      <polygon points="7,0 0,3.5 7,7" fill="${col}"/>
    </marker>`).join('')}

    <linearGradient id="liqGr" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#bfdbfe" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.4"/>
    </linearGradient>
    <linearGradient id="shaftGr" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%"   stop-color="#374151"/>
      <stop offset="50%"  stop-color="#6b7280"/>
      <stop offset="100%" stop-color="#374151"/>
    </linearGradient>

    <pattern id="airPat" patternUnits="userSpaceOnUse" width="10" height="10">
      <line x1="0" y1="10" x2="10" y2="0" stroke="#dde3ec" stroke-width="1.2"/>
    </pattern>
  </defs>`;
}

function _diagLegend(E, lgX, lgY, props, activePropNames) {
  const legItems = [
    { col: '#3b82f6',  label: 'Líquido',     opacity: '0.7' },
    { col: '#94a3b8',  label: 'Bafles',      opacity: '1'   },
    { col: _DIAG_NAVY, label: 'Eje / Motor', opacity: '1'   },
  ];
  E.push(`<text x="${lgX}" y="${lgY}" font-size="12" font-weight="700"
    fill="${_DIAG_DIM}" font-family="Segoe UI,sans-serif">Referencia</text>`);
  legItems.forEach((item, i) => {
    const ly = lgY + 18 + i * 18;
    E.push(`<rect x="${lgX}" y="${ly - 9}" width="14" height="10"
      fill="${item.col}" opacity="${item.opacity}" rx="2"/>`);
    E.push(`<text x="${lgX + 20}" y="${ly}" font-size="12"
      fill="${_DIAG_DIM}" font-family="Segoe UI,sans-serif">${item.label}</text>`);
  });
  activePropNames.forEach((name, i) => {
    const ly = lgY + 18 + (legItems.length + i) * 18;
    const col = _DIAG_PROPCOLS[i];
    E.push(`<line x1="${lgX}" y1="${ly - 4}" x2="${lgX + 14}" y2="${ly - 4}"
      stroke="${col}" stroke-width="5" stroke-linecap="round"/>`);
    E.push(`<text x="${lgX + 20}" y="${ly}" font-size="12"
      fill="${_DIAG_DIM}" font-family="Segoe UI,sans-serif">Propela ${name}</text>`);
  });
}

function _diagGearmotor(E, cx, tY, motorType, motorLabel, hasLantern, directDrive, motorScale, showLabel) {
  if (motorScale === null) {
    const message = hasLantern ? 'Motor con linterna: tamaño no disponible' : 'Motor: tamaño no disponible';
    if (showLabel) E.push(`<text x="${cx}" y="${tY - 12}" text-anchor="middle" font-size="12"
      fill="${_DIAG_DIM}" font-family="Segoe UI,sans-serif">${message}</text>`);
    return;
  }
  const outline = _DIAG_NAVY;
  const body = '#7798b1';
  const light = '#a8c1d1';
  E.push(`<g data-component="motorreductor" transform="translate(${cx} ${tY}) scale(${motorScale})"
    stroke="${outline}" stroke-width="1" stroke-linejoin="round">`);

  const driveOffset = hasLantern ? -29 : 0;
  E.push(`<g data-component="accionamiento" transform="translate(0 ${driveOffset})">`);
  if (!directDrive && motorType === 'CONICO') {
    E.push(`<rect x="-20" y="-43" width="42" height="34" rx="2" fill="${body}"/>
      <rect x="-23" y="-12" width="48" height="7" fill="${light}"/>
      <path d="M 22 -39 h13 l5 -4 v34 l-5 -4 h-13 Z" fill="${body}"/>
      <rect x="40" y="-45" width="55" height="36" rx="4" fill="${body}"/>
      <path d="M 95 -42 l6 4 v22 l-6 4 Z" fill="${light}"/>
      <rect x="57" y="-53" width="17" height="8" rx="1.5" fill="${light}"/>`);
    for (let y = -41; y <= -13; y += 4) {
      E.push(`<line x1="43" y1="${y}" x2="92" y2="${y}" stroke-width="0.7"/>`);
    }
  } else {
    const motorX = !directDrive && motorType === 'EJES_PARALELOS' ? 5 : -17;
    E.push(`<rect x="${motorX}" y="-83" width="34" height="42" rx="3" fill="${body}"/>
      <rect x="${motorX - 2}" y="-88" width="38" height="7" rx="1" fill="${light}"/>
      <rect x="${motorX + 3}" y="-70" width="9" height="13" rx="1" fill="${light}"/>`);
    for (let x = motorX + 4; x < motorX + 33; x += 4) {
      E.push(`<line x1="${x}" y1="-79" x2="${x}" y2="-44" stroke-width="0.7"/>`);
    }
    if (directDrive) {
      E.push(`<g data-component="torreta"><rect x="-22" y="-41" width="44" height="5" fill="${light}"/>
        <rect x="-17" y="-36" width="34" height="26" fill="${body}"/>
        <rect x="-7" y="-32" width="14" height="18" fill="${light}"/>
        <rect x="-22" y="-10" width="44" height="5" fill="${light}"/></g>`);
    } else if (motorType === 'EJES_PARALELOS') {
      E.push(`<path d="M -24 -41 h50 v7 h-50 Z M -28 -34 h50 v23 h-50 Z" fill="${body}"/>
        <rect x="-24" y="-11" width="48" height="6" fill="${light}"/>`);
    } else {
      E.push(`<rect x="-21" y="-41" width="42" height="7" fill="${light}"/>
        <rect x="-23" y="-34" width="46" height="23" rx="2" fill="${body}"/>
        <rect x="-25" y="-11" width="50" height="6" fill="${light}"/>`);
    }
  }
  E.push('</g>');

  if (hasLantern) {
    E.push(`<g data-component="linterna"><rect x="-22" y="-34" width="44" height="5" fill="${light}"/>
      <rect x="-17" y="-29" width="34" height="24" fill="${body}"/>
      <path d="M -12 -27 v20 M 12 -27 v20" fill="none" stroke-width="0.7"/></g>`);
  }
  E.push(`<g data-component="pletina"><rect x="-33" y="-5" width="66" height="5" fill="${light}"/>
    <circle cx="-27" cy="-2.5" r="1" fill="${outline}"/>
    <circle cx="27" cy="-2.5" r="1" fill="${outline}"/></g>
    <g data-component="acople"><rect x="-6" y="0" width="12" height="9" fill="${body}"/>
    <circle cx="0" cy="4.5" r="1" fill="${outline}"/></g></g>`);
  if (motorLabel) {
    const conical = !directDrive && motorType === 'CONICO';
    const labelX = conical ? cx - 33 * motorScale - 8 : cx + 43 * motorScale + 8;
    const labelY = tY - Math.max(10, (conical ? 25 - driveOffset : 62 - driveOffset) * motorScale);
    E.push(`<text x="${labelX}" y="${labelY}" text-anchor="${conical ? 'end' : 'start'}"
      font-size="12" fill="${_DIAG_NAVY}" font-weight="600"
      font-family="Segoe UI,sans-serif">${motorLabel}</text>`);
  }
}

/**
 * Renders one elevation panel (tank cross-section + shaft + propellers) into E.
 * All vertical placement (sc, tY, tBot, Y()) is shared across panels so that
 * both views of a rectangular tank are drawn to the exact same scale.
 */
function _diagRenderPanel(E, ctx) {
  const {
    tX, tW, tY, tBot, sc, cx, Y,
    alturaUtil, liquidY, bafles, bafRefDim,
    props, propH, clearance,
    widthLabel, showPositions, showTitle,
    profile, panelId, motorLabel = null, motorType = 'COAXIAL', hasLantern = false, directDrive = false,
    motorScale = null,
    shapeKind = null, shapeHeight = 0, shapeBottomDiam = 0,
  } = ctx;

  const bafW = Math.max(bafRefDim * 0.08 * sc, 5);
  const tf = `font-family="Segoe UI,sans-serif" font-size="13" fill="${_DIAG_DIM}"`;
  const clipId = `tankInteriorClip_${panelId}`;

  const diamAt = h => diameterAtHeight(profile, h);
  const leftPts  = [...profile].reverse().map(p => ({ x: cx - diamAt(p.h) * sc / 2, y: Y(p.h) }));
  const rightPts = profile.map(p => ({ x: cx + diamAt(p.h) * sc / 2, y: Y(p.h) }));
  const tankPath = 'M ' + [...leftPts, ...rightPts].map(p => `${p.x} ${p.y}`).join(' L ') + ' Z';
  const bottomHalf = profile[0].d * sc / 2;
  const liquidHalfWidth = diamAt(alturaUtil) * sc / 2;

  E.push(`<defs><clipPath id="${clipId}"><path d="${tankPath}"/></clipPath></defs>`);

  if (showTitle) {
    E.push(`<text x="${cx}" y="${_diagMotorTitleY(tY, motorScale, hasLantern)}" text-anchor="middle"
      font-size="12.5" font-weight="700" fill="${_DIAG_NAVY}"
      font-family="Segoe UI,sans-serif">${showTitle}</text>`);
  }

  /* Air space */
  const airH = liquidY - tY;
  if (airH > 1) {
    E.push(`<rect x="${tX + 2}" y="${tY + 2}" width="${tW - 4}" height="${airH - 2}"
      fill="url(#airPat)" clip-path="url(#${clipId})"/>`);
  }

  /* Liquid fill */
  E.push(`<rect x="${tX + 2}" y="${liquidY}" width="${tW - 4}"
    height="${tBot - liquidY - 2}" fill="url(#liqGr)" clip-path="url(#${clipId})"/>`);

  /* Baffles */
  if (bafles && alturaUtil > 0) {
    const bfH = tBot - liquidY;
    E.push(`<rect x="${tX + 2}"          y="${liquidY}" width="${bafW}" height="${bfH}"
      fill="#94a3b8" rx="2" clip-path="url(#${clipId})"/>`);
    E.push(`<rect x="${tX + tW - bafW - 2}" y="${liquidY}" width="${bafW}" height="${bfH}"
      fill="#94a3b8" rx="2" clip-path="url(#${clipId})"/>`);
  }

  /* Shaft */
  const shaftThk  = Math.max(Math.min(tW * 0.025, 6), 3.5);
  const shaftTopY = tY;
  const shaftBotY = Y(clearance);
  const shaftLen  = shaftBotY - shaftTopY;
  E.push(`<rect x="${cx - shaftThk / 2}" y="${shaftTopY}"
    width="${shaftThk}" height="${shaftLen}"
    fill="url(#shaftGr)"/>`);

  /* Propellers */
  props.forEach((pp, i) => {
    const h = propH[i];
    if (h === null || h === undefined) return;
    const py   = Y(h);
    const half = (pp.D_m / 2) * sc;
    const col  = _DIAG_PROPCOLS[i];
    const Dmm  = Math.round(pp.D_m * 1000);

    E.push(`<line x1="${cx - half}" y1="${py + 1}" x2="${cx + half}" y2="${py + 1}"
      stroke="rgba(0,0,0,0.15)" stroke-width="7" stroke-linecap="round"/>`);
    E.push(`<line x1="${cx - half}" y1="${py}" x2="${cx + half}" y2="${py}"
      stroke="${col}" stroke-width="6" stroke-linecap="round"/>`);
    E.push(`<circle cx="${cx}" cy="${py}" r="5.5" fill="${col}"/>`);
    E.push(`<text x="${cx - half - 9}" y="${py + 4}"
      font-size="13" font-weight="700" fill="${col}"
      font-family="Segoe UI,sans-serif" text-anchor="end">P${i + 1}</text>`);
    E.push(`<text x="${cx + half + 9}" y="${py + 4}"
      font-size="12" fill="${col}" font-family="Segoe UI,sans-serif">
      Ø ${Dmm} mm</text>`);
  });

  /* Tank outline */
  E.push(`<path d="${tankPath}" fill="none" stroke="${_DIAG_NAVY}" stroke-width="2.5"/>`);
  if (bottomHalf > 0.6) {
    E.push(`<line x1="${cx - bottomHalf}" y1="${tBot}" x2="${cx + bottomHalf}" y2="${tBot}"
      stroke="${_DIAG_NAVY}" stroke-width="4.5" stroke-linecap="square"/>`);
  }
  if (shapeKind === 'CONE') {
    E.push(`<text x="${cx}" y="${Y(shapeHeight / 2) + 4}" text-anchor="middle"
      font-family="Segoe UI,sans-serif" font-size="10" font-weight="700" fill="${_DIAG_NAVY}">
      Hc ${shapeHeight.toFixed(2)} m</text>`);
    E.push(`<text x="${cx}" y="${tBot - 5}" text-anchor="middle"
      font-family="Segoe UI,sans-serif" font-size="9" fill="${_DIAG_NAVY}">
      Øf ${shapeBottomDiam.toFixed(2)} m</text>`);
  } else if (shapeKind === 'DOME') {
    E.push(`<text x="${cx}" y="${Y(shapeHeight / 2) + 4}" text-anchor="middle"
      font-family="Segoe UI,sans-serif" font-size="10" font-weight="700" fill="${_DIAG_NAVY}">
      Hf ${shapeHeight.toFixed(2)} m</text>`);
  }

  /* Liquid level line */
  E.push(`<line x1="${cx - liquidHalfWidth}" y1="${liquidY}" x2="${cx + liquidHalfWidth}" y2="${liquidY}"
    stroke="${_DIAG_BLUEMID}" stroke-width="1.5" stroke-dasharray="8,4"/>`);

  _diagGearmotor(E, cx, tY, motorType, motorLabel, hasLantern, directDrive, motorScale, showPositions);

  /* Width dimension (bottom) */
  const botArrY = tBot + 22;
  E.push(`<line x1="${tX}" y1="${botArrY}" x2="${tX + tW}" y2="${botArrY}"
    stroke="${_DIAG_DIM}" stroke-width="1"
    marker-start="url(#daR)" marker-end="url(#da)"/>`);
  E.push(`<text x="${cx}" y="${botArrY + 14}" ${tf} text-anchor="middle">${widthLabel}</text>`);

  if (showPositions) {
    const bottomEdge = cx - bottomHalf;
    props.forEach((pp, i) => {
      const h = propH[i];
      if (!pp.active || h === null || h === undefined) return;
      const py = Y(h);
      const lx = tX - 18 - i * 14;
      const propEdge = cx - diamAt(h) * sc / 2;
      const col = _DIAG_PROPCOLS[i];
      E.push(`<line x1="${lx - 3}" y1="${py}" x2="${propEdge}" y2="${py}"
        stroke="${col}" stroke-width="1" stroke-dasharray="3,3"/>`);
      E.push(`<line x1="${lx - 3}" y1="${tBot}" x2="${bottomEdge}" y2="${tBot}"
        stroke="${col}" stroke-width="1" stroke-dasharray="3,3"/>`);
      if (h > 0) {
        E.push(`<line x1="${lx}" y1="${py}" x2="${lx}" y2="${tBot}"
          stroke="${col}" stroke-width="1"
          marker-start="url(#propDaR${i})" marker-end="url(#propDa${i})"/>`);
      }
    });
  }
}

function _diagPositionLabels(E, props, propH, W, H) {
  const positions = props.map((pp, i) => ({ active: pp.active, h: propH[i], i }))
    .filter(p => p.active && p.h !== null && p.h !== undefined);
  positions.forEach((p, index) => {
    const x = W / 4 + (index % 2) * W / 2;
    const y = H + 16 + Math.floor(index / 2) * 18;
    E.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="13"
      font-family="Segoe UI,sans-serif" fill="${_DIAG_PROPCOLS[p.i]}">P${p.i + 1} - fondo: ${p.h.toFixed(3)} m</text>`);
  });
  return positions.length ? Math.ceil(positions.length / 2) * 18 + 5 : 0;
}

function _diagHeightAnnotations(E, tX, tW, tY, tBot, liquidY, alturaUtil, alturaTotal) {
  const tf = `font-family="Segoe UI,sans-serif" font-size="13" fill="${_DIAG_DIM}"`;
  const rx1 = tX + tW + 20;
  E.push(`<line x1="${rx1}" y1="${tY}" x2="${rx1}" y2="${tBot}"
    stroke="${_DIAG_DIM}" stroke-width="1"
    marker-start="url(#daR)" marker-end="url(#da)"/>`);
  E.push(`<text x="${rx1 + 8}" y="${(tY + tBot) / 2 + 4}"
    ${tf}>H = ${alturaTotal.toFixed(2)} m</text>`);

  if (alturaUtil < alturaTotal - 0.02) {
    const rx2 = tX + tW + 72;
    E.push(`<line x1="${rx2}" y1="${liquidY}" x2="${rx2}" y2="${tBot}"
      stroke="${_DIAG_BLUEMID}" stroke-width="1"
      marker-start="url(#daBR)" marker-end="url(#daB)"/>`);
    E.push(`<text x="${rx2 + 8}" y="${(liquidY + tBot) / 2 + 4}"
      font-family="Segoe UI,sans-serif" font-size="13" fill="${_DIAG_BLUEMID}">
      Hú = ${alturaUtil.toFixed(2)} m</text>`);
  }
}

function drawTankDiagram() {
  const svg = document.getElementById('tankDiagram');
  if (!svg) return;

  /* ── Read current inputs ── */
  const tipoTanque  = document.querySelector('input[name="tipoTanque"]:checked')?.value || 'CIRCULAR';
  const alturaUtil  = parseFloat(document.getElementById('alturaUtil').value)  || 0;
  const alturaTotal = parseFloat(document.getElementById('alturaTotal').value) || 0;
  const bafles      = document.querySelector('input[name="bafles"]:checked')?.value === 'SI';

  /* Etiqueta del motorreductor: potencia del motor estándar más cercano
     (`motorCercano`, calculado en calculator.js) y velocidad de salida
     (= rpm del agitador, ya que el motorreductor reduce hasta esa rpm). */
  const motorPower = document.getElementById('motorCercano')?.value;
  const motorPowerKw = Number(motorPower);
  const motorRpmVal = parseFloat(document.getElementById('rpm')?.value);
  const motorLabel = (motorPower && motorPower !== '–' && motorRpmVal > 0)
    ? `${motorPower} kW · ${motorRpmVal.toFixed(0)} rpm`
    : null;
  const motorType = document.getElementById('tipoMotorreductor')?.value || 'COAXIAL';
  const hasLantern = document.getElementById('cod_linterna')?.value === 'Con linterna';
  const directDrive = document.getElementById('cod_velocidad')?.value === 'VELOCIDAD DIRECTA';

  /* Propeller data [0]=P1 (bottom) … [3]=P4 (top) */
  const props = [1, 2, 3, 4].map(n => {
    const tipo = document.getElementById('tipo'  + n)?.value || 'N.A.';
    const D_mm = parseFloat(document.getElementById('diam' + n)?.value) || 0;
    return { active: tipo !== 'N.A.' && D_mm > 0, D_m: D_mm / 1000 };
  });
  const geometry = getAgitatorGeometry();
  if (!Number.isFinite(geometry.length) || !Number.isFinite(geometry.clearance)) {
    _diagEmpty(svg);
    return;
  }
  const clearance = geometry.clearance;
  const propH = geometry.positions.map(h =>
    h !== null && Number.isFinite(h) && h >= 0 && h <= alturaTotal + 0.001 ? h : null);
  const activePropNames = props.map((p, i) => p.active ? `P${i + 1}` : null).filter(Boolean);

  if (alturaUtil > alturaTotal) {
    _diagEmpty(svg);
    return;
  }

  if (tipoTanque === 'CIRCULAR') {
    const shape = readCircularTankShape();
    const tankDiam = shape.diamTop;
    let valid = alturaUtil > 0 && alturaTotal > 0 && tankDiam > 0;
    if (shape.bodyConico) {
      valid = valid && shape.diamBottom >= 0 && shape.diamBottom < shape.diamTop;
    } else if (shape.fondo === 'CONICO') {
      valid = valid && shape.shapeHeight > 0 && shape.shapeHeight <= alturaTotal &&
        shape.shapeBottomDiam >= 0 && shape.shapeBottomDiam < tankDiam;
    } else if (shape.fondo === 'TORISFERICO') {
      valid = valid && shape.shapeHeight > 0 && shape.shapeHeight <= alturaTotal &&
        shape.shapeHeight <= tankDiam / 2 + 1e-9;
    }
    if (!valid) { _diagEmpty(svg); return; }

    const profile = tankDiameterProfile(shape, alturaTotal);
    const shapeKind = shape.bodyConico ? null :
      (shape.fondo === 'CONICO' ? 'CONE' : (shape.fondo === 'TORISFERICO' ? 'DOME' : null));
    _drawCircularDiagram(svg, {
      alturaUtil, alturaTotal, bafles, props, clearance, propH,
      activePropNames, profile, tankDiam, diamBottom: shape.diamBottom, bodyConico: shape.bodyConico,
      shapeKind, shapeHeight: shape.shapeHeight, shapeBottomDiam: shape.shapeBottomDiam, motorLabel, motorType,
      hasLantern, directDrive, motorPowerKw,
    });
    return;
  }

  /* RECTANGULAR – two elevation views sharing the same vertical scale */
  const ancho    = parseFloat(document.getElementById('ancho').value)    || 0;
  const longitud = parseFloat(document.getElementById('longitud').value) || 0;
  if (alturaUtil <= 0 || alturaTotal <= 0 || ancho <= 0 || longitud <= 0) {
    _diagEmpty(svg);
    return;
  }
  _drawRectangularDiagram(svg, {
    alturaUtil, alturaTotal, bafles, props, clearance, propH,
    activePropNames, ancho, longitud, motorLabel, motorType, hasLantern, directDrive, motorPowerKw,
  });
}

function _diagEmpty(svg) {
  svg.setAttribute('viewBox', '0 0 580 440');
  svg.innerHTML =
    `<text x="290" y="220" text-anchor="middle" fill="#9ba3ae"
           font-size="15" font-family="Segoe UI,sans-serif">
       Ingrese dimensiones válidas para ver el diagrama
     </text>`;
}

function _drawCircularDiagram(svg, p) {
  const {
    alturaUtil, alturaTotal, bafles, props, clearance, propH,
    activePropNames, profile, tankDiam, diamBottom = tankDiam, bodyConico = false,
    shapeKind = null, shapeHeight = 0, shapeBottomDiam = 0, motorLabel = null, motorType = 'COAXIAL',
    hasLantern = false, directDrive = false, motorPowerKw = NaN,
  } = p;

  const W = 580, H = 510;
  const ML = 90, MR = 150, MT = 125, MB = 62;
  const drawW = W - ML - MR;
  const drawH = H - MT - MB;

  const sc = Math.min(drawH / alturaTotal, drawW / (tankDiam * 1.9));
  const motorScale = _diagMotorScale(motorPowerKw, sc, motorType, directDrive);
  const tW   = tankDiam * sc;
  const tY   = MT;
  const tBot = tY + alturaTotal * sc;
  const tX   = ML + (drawW - tW) / 2;
  const cx   = tX + tW / 2;
  const Y    = h => tBot - h * sc;
  const liquidY = Y(alturaUtil);

  const E = [_diagDefs()];

  const widthLabel = bodyConico
    ? `Ø sup ${tankDiam.toFixed(2)} m / Ø inf ${diamBottom.toFixed(2)} m`
    : `Ø ${tankDiam.toFixed(2)} m`;

  _diagRenderPanel(E, {
    tX, tW, tY, tBot, sc, cx, Y,
    alturaUtil, liquidY, bafles, bafRefDim: tankDiam,
    props, propH, clearance,
    motorLabel, motorType, hasLantern, directDrive, motorScale,
    widthLabel,
    showPositions: true, showTitle: null,
    profile, panelId: 'c',
    shapeKind, shapeHeight, shapeBottomDiam,
  });

  _diagHeightAnnotations(E, tX, tW, tY, tBot, liquidY, alturaUtil, alturaTotal);

  const caption = bodyConico ? 'Tanque de cuerpo cónico'
    : shapeKind === 'CONE' ? 'Tanque cilíndrico con fondo cónico'
    : shapeKind === 'DOME' ? 'Tanque cilíndrico con fondo toriesférico'
    : 'Tanque cilíndrico';
  E.push(`<text x="${cx}" y="${tBot + 52}"
    text-anchor="middle" font-size="13" fill="${_DIAG_NAVY}" font-weight="600"
    font-family="Segoe UI,sans-serif">${caption}</text>`);

  _diagLegend(E, W - MR + 12, MT, props, activePropNames);

  E.push(`<text x="${W / 2}" y="${H - 8}"
    text-anchor="middle" font-size="11" fill="#94a3b8"
    font-family="Segoe UI,sans-serif" font-style="italic">
    Vista de elevación – escala aproximada – accionamiento referencial
  </text>`);

  const extraHeight = _diagPositionLabels(E, props, propH, W, H);
  svg.setAttribute('viewBox', _diagElevationViewBox(W, H, extraHeight,
    [{ cx, tY, showLabel: true }], motorScale, hasLantern, motorType, directDrive));
  svg.innerHTML = E.join('\n');
}

function _drawSquareDiagram(svg, p) {
  const { alturaUtil, alturaTotal, bafles, props, clearance, propH, activePropNames, ancho, motorLabel = null,
    motorType = 'COAXIAL', hasLantern = false, directDrive = false, motorPowerKw = NaN } = p;

  const W = 580, H = 510;
  const ML = 90, MR = 150, MT = 125, MB = 62;
  const drawW = W - ML - MR;
  const drawH = H - MT - MB;

  const sc = Math.min(drawH / alturaTotal, drawW / (ancho * 1.9));
  const motorScale = _diagMotorScale(motorPowerKw, sc, motorType, directDrive);
  const tW   = ancho * sc;
  const tY   = MT;
  const tBot = tY + alturaTotal * sc;
  const tX   = ML + (drawW - tW) / 2;
  const cx   = tX + tW / 2;
  const Y    = h => tBot - h * sc;
  const liquidY = Y(alturaUtil);

  const E = [_diagDefs()];

  _diagRenderPanel(E, {
    tX, tW, tY, tBot, sc, cx, Y,
    alturaUtil, liquidY, bafles, bafRefDim: ancho,
    props, propH, clearance,
    motorLabel, motorType, hasLantern, directDrive, motorScale,
    widthLabel: `Ancho = Longitud = ${ancho.toFixed(2)} m`,
    showPositions: true, showTitle: null,
    profile: [{ h: 0, d: ancho }, { h: alturaTotal, d: ancho }], panelId: 'sq',
  });

  _diagHeightAnnotations(E, tX, tW, tY, tBot, liquidY, alturaUtil, alturaTotal);

  E.push(`<text x="${cx}" y="${tBot + 52}"
    text-anchor="middle" font-size="13" fill="${_DIAG_NAVY}" font-weight="600"
    font-family="Segoe UI,sans-serif">Tanque rectangular (planta cuadrada)</text>`);

  _diagLegend(E, W - MR + 12, MT, props, activePropNames);

  E.push(`<text x="${W / 2}" y="${H - 8}"
    text-anchor="middle" font-size="11" fill="#94a3b8"
    font-family="Segoe UI,sans-serif" font-style="italic">
    Vista de elevación – escala aproximada – accionamiento referencial
  </text>`);

  const extraHeight = _diagPositionLabels(E, props, propH, W, H);
  svg.setAttribute('viewBox', _diagElevationViewBox(W, H, extraHeight,
    [{ cx, tY, showLabel: true }], motorScale, hasLantern, motorType, directDrive));
  svg.innerHTML = E.join('\n');
}

function _drawRectangularDiagram(svg, p) {
  const { alturaUtil, alturaTotal, bafles, props, clearance, propH, activePropNames, ancho, longitud,
    motorLabel = null, motorType = 'COAXIAL', hasLantern = false, directDrive = false, motorPowerKw = NaN } = p;

  /* Square tank (ancho === longitud): a single view is enough */
  if (Math.abs(ancho - longitud) < 0.005) {
    _drawSquareDiagram(svg, p);
    return;
  }

  const W = 900, H = 530;
  const MR = 150, MT = 150, MB = 62;
  const GAP = 60;                         // space between the two panels (height dimension lives here)
  const ML = 100;
  const drawW = W - ML - MR - GAP;
  const drawH = H - MT - MB;
  const panelMaxW = drawW / 2;

  const sc = Math.min(drawH / alturaTotal, panelMaxW / Math.max(ancho, longitud));
  const motorScale = _diagMotorScale(motorPowerKw, sc, motorType, directDrive);

  const tY   = MT;
  const tBot = tY + alturaTotal * sc;
  const Y    = h => tBot - h * sc;
  const liquidY = Y(alturaUtil);

  /* Panel 1 – front view (width = ancho) */
  const t1W = ancho * sc;
  const t1X = ML + (panelMaxW - t1W) / 2;
  const cx1 = t1X + t1W / 2;

  /* Panel 2 – side view (width = longitud) */
  const panel2SlotX = ML + panelMaxW + GAP;
  const t2W = longitud * sc;
  const t2X = panel2SlotX + (panelMaxW - t2W) / 2;
  const cx2 = t2X + t2W / 2;

  const E = [_diagDefs()];

  _diagRenderPanel(E, {
    tX: t1X, tW: t1W, tY, tBot, sc, cx: cx1, Y,
    alturaUtil, liquidY, bafles, bafRefDim: ancho,
    props, propH, clearance,
    motorLabel, motorType, hasLantern, directDrive, motorScale,
    widthLabel: `Ancho = ${ancho.toFixed(2)} m`,
    showPositions: true, showTitle: 'VISTA FRONTAL (ANCHO)',
    profile: [{ h: 0, d: ancho }, { h: alturaTotal, d: ancho }], panelId: 'r1',
  });

  _diagRenderPanel(E, {
    tX: t2X, tW: t2W, tY, tBot, sc, cx: cx2, Y,
    alturaUtil, liquidY, bafles, bafRefDim: longitud,
    props, propH, clearance,
    motorType, hasLantern, directDrive, motorScale,
    widthLabel: `Longitud = ${longitud.toFixed(2)} m`,
    showPositions: false, showTitle: 'VISTA LATERAL (LONGITUD)',
    profile: [{ h: 0, d: longitud }, { h: alturaTotal, d: longitud }], panelId: 'r2',
  });

  /* Shared height dimension, anchored to the right edge of panel 2 */
  _diagHeightAnnotations(E, t2X, t2W, tY, tBot, liquidY, alturaUtil, alturaTotal);

  E.push(`<text x="${(cx1 + cx2) / 2}" y="${tBot + 52}"
    text-anchor="middle" font-size="13" fill="${_DIAG_NAVY}" font-weight="600"
    font-family="Segoe UI,sans-serif">Tanque rectangular</text>`);

  _diagLegend(E, W - MR + 12, MT, props, activePropNames);

  E.push(`<text x="${W / 2}" y="${H - 8}"
    text-anchor="middle" font-size="11" fill="#94a3b8"
    font-family="Segoe UI,sans-serif" font-style="italic">
    Vistas de elevación – escala aproximada – accionamiento referencial
  </text>`);

  const extraHeight = _diagPositionLabels(E, props, propH, W, H);
  svg.setAttribute('viewBox', _diagElevationViewBox(W, H, extraHeight,
    [{ cx: cx1, tY, showTitle: true, showLabel: true }, { cx: cx2, tY, showTitle: true }],
    motorScale, hasLantern, motorType, directDrive));
  svg.innerHTML = E.join('\n');
}

/* =====================================================
   TOP VIEW – plan diagram (looking down from above).
   Drawn at the exact same px/m scale as the elevation
   view, showing tank outline, baffles, shaft/motor at
   the center, and every active propeller as a concentric
   circle colour-matched to the elevation legend.
   ===================================================== */

/* Replicates the sc used by the matching elevation panel so both views align. */
function _diagElevationScale(tipoTanque, alturaTotal, tankDiam, ancho, longitud) {
  if (tipoTanque === 'CIRCULAR') {
    const drawW = 580 - 90 - 150, drawH = 440 - 55 - 62;
    return Math.min(drawH / alturaTotal, drawW / (tankDiam * 1.9));
  }
  if (Math.abs(ancho - longitud) < 0.005) {
    const drawW = 580 - 90 - 150, drawH = 440 - 55 - 62;
    return Math.min(drawH / alturaTotal, drawW / (ancho * 1.9));
  }
  const drawW = 900 - 100 - 150 - 60, drawH = 460 - 80 - 62;
  const panelMaxW = drawW / 2;
  return Math.min(drawH / alturaTotal, panelMaxW / Math.max(ancho, longitud));
}

const _DIAG_PROP_ANGLES = [315, 45, 135, 225]; // degrees, kept away from the 0/90/180/270 baffle slots

function drawTankTopView() {
  const svg = document.getElementById('tankDiagramTop');
  if (!svg) return;

  const tipoTanque  = document.querySelector('input[name="tipoTanque"]:checked')?.value || 'CIRCULAR';
  const bafles      = document.querySelector('input[name="bafles"]:checked')?.value === 'SI';
  const alturaTotal = parseFloat(document.getElementById('alturaTotal').value) || 0;

  const props = [1, 2, 3, 4].map(n => {
    const tipo = document.getElementById('tipo'  + n)?.value || 'N.A.';
    const D_mm = parseFloat(document.getElementById('diam' + n)?.value) || 0;
    return { active: tipo !== 'N.A.' && D_mm > 0, D_m: D_mm / 1000 };
  });
  const activePropNames = props.map((p, i) => p.active ? `P${i + 1}` : null).filter(Boolean);

  if (tipoTanque === 'CIRCULAR') {
    const shape = readCircularTankShape();
    const tankDiam = shape.diamTop;
    if (tankDiam <= 0 || alturaTotal <= 0) { _diagEmpty(svg); return; }
    const sc = _diagElevationScale('CIRCULAR', alturaTotal, tankDiam, 0, 0);
    _drawCircularTopView(svg, { tankDiam, diamBottom: shape.diamBottom, bafles, props, activePropNames, sc });
    return;
  }

  const ancho    = parseFloat(document.getElementById('ancho').value)    || 0;
  const longitud = parseFloat(document.getElementById('longitud').value) || 0;
  if (ancho <= 0 || longitud <= 0 || alturaTotal <= 0) { _diagEmpty(svg); return; }
  const sc = _diagElevationScale('RECTANGULAR', alturaTotal, 0, ancho, longitud);
  _drawRectangularTopView(svg, { ancho, longitud, bafles, props, activePropNames, sc });
}

function _diagPropCirclesTop(E, cx, cy, props, sc) {
  props.forEach((pp, i) => {
    if (!pp.active) return;
    const col = _DIAG_PROPCOLS[i];
    const pr  = (pp.D_m / 2) * sc;
    const Dmm = Math.round(pp.D_m * 1000);
    E.push(`<circle cx="${cx}" cy="${cy}" r="${pr}" fill="none"
      stroke="${col}" stroke-width="2" stroke-dasharray="6,4"/>`);
    const rad = _DIAG_PROP_ANGLES[i] * Math.PI / 180;
    const lx  = cx + pr * Math.cos(rad), ly = cy + pr * Math.sin(rad);
    E.push(`<text x="${lx}" y="${ly}" font-size="11.5" font-weight="700" fill="${col}"
      font-family="Segoe UI,sans-serif" text-anchor="middle">P${i + 1} Ø${Dmm}</text>`);
  });
}

function _drawCircularTopView(svg, { tankDiam, diamBottom = tankDiam, bafles, props, activePropNames, sc }) {
  /* Fixed canvas matching the circular/square elevation box, so both SVGs render at the same CSS scale. */
  const W = 580, H = 440, ML = 90, MR = 150, MT = 55, MB = 62;
  const drawW = W - ML - MR, drawH = H - MT - MB;
  const r  = (tankDiam * sc) / 2;
  const cx = ML + drawW / 2;
  const cy = MT + drawH / 2;

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const E = [_diagDefs()];

  /* Tank wall */
  E.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#liqGr)"
    stroke="${_DIAG_NAVY}" stroke-width="2.5"/>`);

  /* Inner dashed circle: diameter at the tank's lowest point, when it differs
     from the top rim (conical body or shaped bottom narrower than the wall). */
  if (diamBottom > 0 && Math.abs(diamBottom - tankDiam) > 0.005) {
    const rInner = (diamBottom * sc) / 2;
    E.push(`<circle cx="${cx}" cy="${cy}" r="${rInner}" fill="none"
      stroke="${_DIAG_NAVY}" stroke-width="1.5" stroke-dasharray="5,4" opacity="0.6"/>`);
  }

  /* Baffles – 4 equally spaced radial plates */
  if (bafles) {
    const bafW = Math.max(r * 0.05, 3);
    [0, 90, 180, 270].forEach(deg => {
      const rad = deg * Math.PI / 180;
      const x1 = cx + (r - 1) * Math.cos(rad), y1 = cy + (r - 1) * Math.sin(rad);
      const x2 = cx + (r * 0.78) * Math.cos(rad), y2 = cy + (r * 0.78) * Math.sin(rad);
      E.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
        stroke="#94a3b8" stroke-width="${bafW}" stroke-linecap="square"/>`);
    });
  }

  /* Active propellers – concentric circles colour-matched to the elevation legend */
  _diagPropCirclesTop(E, cx, cy, props, sc);

  /* Shaft/motor at center */
  E.push(`<circle cx="${cx}" cy="${cy}" r="5.5" fill="${_DIAG_NAVY}"/>`);

  /* Diameter dimension */
  const dimY = cy + r + 20;
  E.push(`<line x1="${cx - r}" y1="${dimY}" x2="${cx + r}" y2="${dimY}"
    stroke="${_DIAG_DIM}" stroke-width="1" marker-start="url(#daR)" marker-end="url(#da)"/>`);
  E.push(`<text x="${cx}" y="${dimY + 14}" text-anchor="middle" font-size="13"
    fill="${_DIAG_DIM}" font-family="Segoe UI,sans-serif">Ø ${tankDiam.toFixed(2)} m</text>`);

  E.push(`<text x="${cx}" y="${MT - 12}" text-anchor="middle" font-size="12.5"
    font-weight="700" fill="${_DIAG_NAVY}" font-family="Segoe UI,sans-serif">VISTA SUPERIOR</text>`);

  _diagLegend(E, W - MR + 12, MT, props, activePropNames);

  E.push(`<text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="11"
    fill="#94a3b8" font-family="Segoe UI,sans-serif" font-style="italic">
    Vista en planta – misma escala que la vista frontal</text>`);

  svg.innerHTML = E.join('\n');
}

function _drawRectangularTopView(svg, { ancho, longitud, bafles, props, activePropNames, sc }) {
  /* Fixed canvas matching the rectangular elevation box, so both SVGs render at the same CSS scale. */
  const W = 900, H = 460, ML = 60, MR = 150, MT = 80, MB = 62;
  const drawW = W - ML - MR, drawH = H - MT - MB;
  const tW = longitud * sc, tH = ancho * sc;
  const tX = ML + (drawW - tW) / 2;
  const tY = MT + (drawH - tH) / 2;
  const cx = tX + tW / 2, cy = tY + tH / 2;

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const E = [_diagDefs()];

  /* Tank outline */
  E.push(`<rect x="${tX}" y="${tY}" width="${tW}" height="${tH}" fill="url(#liqGr)"
    stroke="${_DIAG_NAVY}" stroke-width="2.5"/>`);

  /* Baffles – one centered on each wall */
  if (bafles) {
    const bafThk = Math.max(Math.min(tW, tH) * 0.03, 3);
    const bafLen = Math.min(tW, tH) * 0.18;
    E.push(`<rect x="${cx - bafThk / 2}" y="${tY}" width="${bafThk}" height="${bafLen}" fill="#94a3b8"/>`);
    E.push(`<rect x="${cx - bafThk / 2}" y="${tY + tH - bafLen}" width="${bafThk}" height="${bafLen}" fill="#94a3b8"/>`);
    E.push(`<rect x="${tX}" y="${cy - bafThk / 2}" width="${bafLen}" height="${bafThk}" fill="#94a3b8"/>`);
    E.push(`<rect x="${tX + tW - bafLen}" y="${cy - bafThk / 2}" width="${bafLen}" height="${bafThk}" fill="#94a3b8"/>`);
  }

  /* Active propellers – concentric circles colour-matched to the elevation legend */
  _diagPropCirclesTop(E, cx, cy, props, sc);

  /* Shaft/motor at center */
  E.push(`<circle cx="${cx}" cy="${cy}" r="5.5" fill="${_DIAG_NAVY}"/>`);

  /* Dimensions */
  const dimYBot = tY + tH + 20;
  E.push(`<line x1="${tX}" y1="${dimYBot}" x2="${tX + tW}" y2="${dimYBot}"
    stroke="${_DIAG_DIM}" stroke-width="1" marker-start="url(#daR)" marker-end="url(#da)"/>`);
  E.push(`<text x="${cx}" y="${dimYBot + 14}" text-anchor="middle" font-size="13"
    fill="${_DIAG_DIM}" font-family="Segoe UI,sans-serif">Longitud = ${longitud.toFixed(2)} m</text>`);

  const dimXLeft = tX - 20;
  E.push(`<line x1="${dimXLeft}" y1="${tY}" x2="${dimXLeft}" y2="${tY + tH}"
    stroke="${_DIAG_DIM}" stroke-width="1" marker-start="url(#daR)" marker-end="url(#da)"/>`);
  E.push(`<text x="${dimXLeft - 8}" y="${cy}" text-anchor="end" font-size="13"
    fill="${_DIAG_DIM}" font-family="Segoe UI,sans-serif"
    transform="rotate(-90 ${dimXLeft - 8} ${cy})">Ancho = ${ancho.toFixed(2)} m</text>`);

  E.push(`<text x="${cx}" y="${MT - 12}" text-anchor="middle" font-size="12.5"
    font-weight="700" fill="${_DIAG_NAVY}" font-family="Segoe UI,sans-serif">VISTA SUPERIOR</text>`);

  _diagLegend(E, W - MR + 12, MT, props, activePropNames);

  E.push(`<text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-size="11"
    fill="#94a3b8" font-family="Segoe UI,sans-serif" font-style="italic">
    Vista en planta – misma escala que la vista frontal</text>`);

  svg.innerHTML = E.join('\n');
}
