'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./helpers/load-scripts');

const sandbox = loadScripts(['coding.js']);

test('codParseNum: acepta formato es-CO (1.234,56) y en-US (1,234.56)', () => {
  assert.equal(sandbox.codParseNum('1.234,56'), 1234.56);
  assert.equal(sandbox.codParseNum('1,234.56'), 1234.56);
});

test('codParseNum: trata vacío, "–" y "-" como 0', () => {
  assert.equal(sandbox.codParseNum(''), 0);
  assert.equal(sandbox.codParseNum('–'), 0);
  assert.equal(sandbox.codParseNum('-'), 0);
  assert.equal(sandbox.codParseNum(undefined), 0);
});

test('codParseNum: valores no numéricos devuelven 0 en vez de NaN', () => {
  assert.equal(sandbox.codParseNum('abc'), 0);
});
