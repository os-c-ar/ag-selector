'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

test('R-UX-04 elimina el ancho minimo global y apila columnas estrechas', () => {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  assert.doesNotMatch(css, /body\s*\{[^}]*min-width:\s*900px/s);
  assert.match(css, /@media \(max-width:\s*1200px\)[\s\S]*\.two-col-layout\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(css, /@media \(max-width:\s*800px\)[\s\S]*\.form-grid[\s\S]*grid-template-columns:\s*1fr/s);
});

test('R-UX-04 mantiene tablas anchas dentro de contenedores desplazables', () => {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  assert.match(css, /\.propeller-table\s*\{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /\.cost-table-wrap\s*\{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /@media \(max-width:\s*1200px\)[\s\S]*\.cost-table\s*\{[^}]*min-width:\s*900px/s);
});

test('R-UX-04 añade asociación automática de etiquetas sin for', () => {
  const js = fs.readFileSync(path.join(ROOT, 'persist.js'), 'utf8');
  assert.match(js, /label\.parentElement/);
  assert.match(js, /label\.setAttribute\('for', control\.id\)/);
});
