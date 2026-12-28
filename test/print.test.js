'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

test('los estilos de impresion conservan ocultas las pestañas inactivas', () => {
  const styles = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const printBlock = styles.match(/@media print\s*\{([\s\S]*?)\n\}/);

  assert.ok(printBlock, 'debe existir una regla @media print');
  assert.match(printBlock[1], /\.page-content\.hidden\s*\{\s*display:\s*none\s*!important;\s*\}/);
  assert.doesNotMatch(printBlock[1], /\.page-content\.hidden\s*\{\s*display:\s*block\s*!important;\s*\}/);
});
