/* =====================================================
   NFS – Circular Tank Shape Helpers
   Centralizes the geometry of the circular tank's main body
   (cilíndrico vertical or cónico) and bottom head (plano,
   cónico or toriesférico) so calculator.js and diagram.js
   share the exact same diameter-at-height and volume formulas.
   ===================================================== */

'use strict';

/**
 * Reads the circular-tank shape inputs from the form.
 * Returns a plain descriptor; does not read alturaTotal/alturaUtil.
 */
function readCircularTankShape() {
  const bodyConico = document.getElementById('cuerpoConico')?.checked || false;
  const diametro = parseFloat(document.getElementById('diametro').value) || 0;
  const diametroSuperior = parseFloat(document.getElementById('diametroSuperior').value) || 0;
  const diametroInferior = parseFloat(document.getElementById('diametroInferior').value) || 0;
  const fondo = document.querySelector('input[name="fondoTanque"]:checked')?.value || 'PLANO';
  const alturaCono = parseFloat(document.getElementById('alturaCono').value) || 0;
  const diametroFondoCono = parseFloat(document.getElementById('diametroFondoCono').value) || 0;
  const alturaTorisferico = parseFloat(document.getElementById('alturaTorisferico').value) || 0;

  if (bodyConico) {
    return {
      bodyConico: true,
      fondo: 'PLANO',
      diamTop: diametroSuperior,
      diamBottom: diametroInferior,
      shapeHeight: 0,
      shapeBottomDiam: diametroInferior,
    };
  }
  return {
    bodyConico: false,
    fondo,
    diamTop: diametro,
    diamBottom: fondo === 'CONICO' ? diametroFondoCono : (fondo === 'TORISFERICO' ? 0 : diametro),
    shapeHeight: fondo === 'CONICO' ? alturaCono : (fondo === 'TORISFERICO' ? alturaTorisferico : 0),
    shapeBottomDiam: fondo === 'CONICO' ? diametroFondoCono : 0,
  };
}

/**
 * Builds an ascending array of {h, d} sample points (meters), describing the
 * tank's internal diameter from the lowest point (h = 0) to the top rim
 * (h = alturaTotal). Straight sections use two endpoints; the torispherical
 * (dished) bottom is sampled as a spherical-cap profile.
 */
function tankDiameterProfile(shape, alturaTotal) {
  const top = shape.diamTop;
  if (shape.bodyConico) {
    return [{ h: 0, d: shape.diamBottom }, { h: alturaTotal, d: top }];
  }
  if (shape.fondo === 'CONICO' && shape.shapeHeight > 0) {
    const h = Math.min(shape.shapeHeight, alturaTotal);
    const pts = [{ h: 0, d: shape.shapeBottomDiam }, { h, d: top }];
    if (h < alturaTotal) pts.push({ h: alturaTotal, d: top });
    return pts;
  }
  if (shape.fondo === 'TORISFERICO' && shape.shapeHeight > 0) {
    const h = Math.min(shape.shapeHeight, alturaTotal);
    const r = top / 2;
    const R = (r * r + h * h) / (2 * h);
    const N = 20;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const z = h * i / N;
      const d = 2 * Math.sqrt(Math.max(0, 2 * R * z - z * z));
      pts.push({ h: z, d });
    }
    if (h < alturaTotal) pts.push({ h: alturaTotal, d: top });
    return pts;
  }
  return [{ h: 0, d: top }, { h: alturaTotal, d: top }];
}

/** Linear interpolation of the tank diameter at a given height along `profile`. */
function diameterAtHeight(profile, h) {
  if (!profile.length) return 0;
  if (h <= profile[0].h) return profile[0].d;
  for (let i = 1; i < profile.length; i++) {
    if (h <= profile[i].h) {
      const a = profile[i - 1], b = profile[i];
      const t = b.h === a.h ? 0 : (h - a.h) / (b.h - a.h);
      return a.d + (b.d - a.d) * t;
    }
  }
  return profile[profile.length - 1].d;
}

/**
 * Volume (m³) enclosed between the lowest point of `profile` and `fillHeight`,
 * by summing frustum volumes between consecutive profile samples (a straight
 * cylindrical section is just a frustum with equal top/bottom diameters, and
 * the torispherical cap is approximated by its piecewise-linear samples).
 */
function tankVolumeAtHeight(profile, fillHeight) {
  let vol = 0;
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1], b = profile[i];
    if (fillHeight <= a.h) break;
    const segTop = Math.min(fillHeight, b.h);
    const segH = segTop - a.h;
    if (segH <= 0) continue;
    const t = b.h === a.h ? 0 : (segTop - a.h) / (b.h - a.h);
    const dTop = a.d + (b.d - a.d) * t;
    vol += Math.PI * segH / 12 * (a.d ** 2 + a.d * dTop + dTop ** 2);
  }
  return vol;
}
