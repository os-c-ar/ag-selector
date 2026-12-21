'use strict';
/**
 * Minimal loader to run the app's browser-oriented *.js files inside Node's
 * `vm` module for unit testing, without pulling in a full DOM dependency.
 *
 * The app files only touch `document`/`window` at module-load time to attach
 * `DOMContentLoaded` listeners (never read/write elements outside of
 * functions), so a tiny element-store stub is enough to load them. Functions
 * that *do* read/write specific element ids (e.g. `calculateOG()`) can still
 * be exercised by pre-seeding those ids via `document.getElementById(id)`.
 */
const vm = require('vm');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');

/** Creates a tiny fake DOM element with the properties the app code reads. */
function makeElement(id) {
  const classes = new Set();
  return {
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    className: '',
    style: {},
    options: [],
    selectedIndex: 0,
    classList: {
      add(...names) { names.forEach(n => classes.add(n)); },
      remove(...names) { names.forEach(n => classes.delete(n)); },
      contains(n) { return classes.has(n); },
      toggle(n) { classes.has(n) ? classes.delete(n) : classes.add(n); },
    },
    addEventListener() {},
    removeEventListener() {},
  };
}

/** Creates a fake `document` with a lazily-populated element store. */
function createDocumentStub() {
  const elements = new Map();
  return {
    _elements: elements,
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeElement(id));
      return elements.get(id);
    },
    addEventListener() {},
    createElement() { return makeElement(''); },
    querySelector() { return null; },
    querySelectorAll() { return []; },
  };
}

/**
 * Loads one or more app `*.js` files (relative to the repo root) into a
 * shared `vm` sandbox/context and returns that context, so their top-level
 * functions/consts become accessible as `sandbox.fnName`.
 *
 * @param {string[]} files          Repo-root-relative paths, in load order.
 * @param {object}   [options]
 * @param {object}   [options.document]  Pre-built document stub to reuse.
 * @param {object}   [options.globals]   Extra globals to expose in the sandbox.
 */
function loadScripts(files, options = {}) {
  const document = options.document || createDocumentStub();
  const sandbox = {
    console,
    document,
    localStorage: {
      getItem() { return null; },
      setItem() {},
      removeItem() {},
    },
    ...options.globals,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  for (const file of files) {
    const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
    vm.runInContext(code, sandbox, { filename: file });
  }
  return sandbox;
}

module.exports = { loadScripts, createDocumentStub, makeElement };
