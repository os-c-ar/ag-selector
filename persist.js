/* =====================================================
   NFS – Persisted File Handles (IndexedDB)
   Keeps FileSystemFileHandle references across page reloads
   so the user doesn't have to re-link FILES/DATABASE/*.json every
   session. Permission is still re-requested per session
   (browser security requirement), but the handle itself
   (and therefore "which file") is remembered.
   ===================================================== */

'use strict';

/* Shared tiny utility namespace. Kept here because persist.js is the first
   script loaded by index.html, so NFS_UTIL is available to every module. */
const NFS_UTIL = (function () {
  const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  /** Escapes HTML-significant characters to prevent markup/script injection
   *  when interpolating user-provided or externally-loaded strings into
   *  innerHTML/template literals (e.g. tank names, process labels, clients). */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, ch => ESCAPE_MAP[ch]);
  }

  function parseVersionedItems(text) {
    const parsed = typeof text === 'string' ? JSON.parse(text) : text;
    if (Array.isArray(parsed)) return parsed;
    if (parsed && parsed.version === 1 && Array.isArray(parsed.items)) return parsed.items;
    throw new Error('Formato de base JSON inválido o versión no compatible.');
  }

  function serializeVersionedItems(items) {
    if (!Array.isArray(items)) throw new Error('La base debe contener una lista de elementos.');
    return JSON.stringify({
      version: 1,
      updatedAt: new Date().toISOString(),
      items,
    }, null, 2);
  }

  return { escapeHtml, parseVersionedItems, serializeVersionedItems };
})();
if (typeof window !== 'undefined') window.NFS_UTIL = NFS_UTIL;

const NFS_VENDOR = (function () {
  const LIBRARIES = {
    pizzip: {
      globalName: 'PizZip',
      local: 'FILES/VENDOR/pizzip-3.1.6.min.js',
      cdn: 'https://cdn.jsdelivr.net/npm/pizzip@3.1.6/dist/pizzip.min.js',
      integrity: 'sha384-rnjExmjCaDWaowRcCCOk56i8955lWoSW72U8x5fXl5ZlK5WdLw6pysbY/7nbfwMJ',
    },
    xlsx: {
      globalName: 'XLSX',
      local: 'FILES/VENDOR/xlsx-0.18.5.full.min.js',
      cdn: 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
      integrity: 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw',
    },
    exceljs: {
      globalName: 'ExcelJS',
      local: 'FILES/VENDOR/exceljs-4.4.0.min.js',
      cdn: 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js',
      integrity: 'sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz',
    },
  };
  const pending = {};

  function loadScript(key) {
    const spec = LIBRARIES[key];
    if (!spec) return Promise.reject(new Error('Librería externa desconocida: ' + key));
    if (window[spec.globalName]) return Promise.resolve(window[spec.globalName]);
    if (pending[key]) return pending[key];

    pending[key] = (async () => {
      for (const source of [spec.local, spec.cdn]) {
        try {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = source;
            script.async = true;
            script.integrity = spec.integrity;
            if (source === spec.cdn) script.crossOrigin = 'anonymous';
            script.onload = resolve;
            script.onerror = () => reject(new Error('No se pudo cargar desde ' + source));
            document.head.appendChild(script);
          });
          if (window[spec.globalName]) return window[spec.globalName];
        } catch (_) {}
      }
      throw new Error('No se pudo cargar ' + spec.globalName + ' desde el paquete local ni desde el CDN.');
    })();
    return pending[key];
  }

  return { LIBRARIES, loadScript };
})();
if (typeof window !== 'undefined') window.NFS_VENDOR = NFS_VENDOR;

function openNativeModal(id) {
  const dialog = document.getElementById(id);
  if (!dialog) return false;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.classList.remove('hidden');
  }
  return true;
}

function closeNativeModal(id) {
  const dialog = document.getElementById(id);
  if (!dialog) return;
  if (typeof dialog.close === 'function' && dialog.open) dialog.close();
  else dialog.classList.add('hidden');
}

if (typeof window !== 'undefined') {
  window.openNativeModal = openNativeModal;
  window.closeNativeModal = closeNativeModal;
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('label:not([for])').forEach(label => {
      if (label.querySelector('input, select, textarea')) return;
      const scope = label.parentElement || document;
      const control = scope.querySelector('input:not([type="radio"]):not([type="checkbox"]), select, textarea');
      if (!control) return;
      if (!control.id) control.id = 'nfs-auto-label-' + Array.from(document.querySelectorAll('[id^="nfs-auto-label-"]')).length;
      label.setAttribute('for', control.id);
    });
    document.querySelectorAll('dialog').forEach(dialog => {
      dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
      });
    });
  });
}

const NFS_HANDLES = (function () {
  const DB_NAME = 'nfs_handles_db';
  const STORE   = 'handles';
  let _dbPromise = null;

  function _openDb() {
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('IndexedDB no disponible')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror   = () => reject(req.error);
    });
    return _dbPromise;
  }

  async function save(key, handle) {
    try {
      const db = await _openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(handle, key);
        tx.oncomplete = resolve;
        tx.onerror    = () => reject(tx.error);
      });
    } catch (e) { /* ignore – non-fatal */ }
  }

  async function load(key) {
    try {
      const db = await _openDb();
      return await new Promise((resolve, reject) => {
        const tx  = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror   = () => reject(req.error);
      });
    } catch (e) { return null; }
  }

  async function remove(key) {
    try {
      const db = await _openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = resolve;
        tx.onerror    = () => reject(tx.error);
      });
    } catch (e) { /* ignore */ }
  }

  /** Verify/request readwrite permission for a stored handle. Returns boolean. */
  async function ensurePermission(handle) {
    try {
      let perm = await handle.queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted') perm = await handle.requestPermission({ mode: 'readwrite' });
      return perm === 'granted';
    } catch (e) { return false; }
  }

  /** Read a file handle's current text content. Returns null on failure. */
  async function readText(handle) {
    try { return await (await handle.getFile()).text(); }
    catch (e) { return null; }
  }

  /**
   * Optimistic-concurrency guard, needed because multiple people/computers
   * may share the same linked file (e.g. via a synced Google Drive / OneDrive
   * folder). Re-reads the file right before writing and compares it against
   * `lastSyncedText` (the content this tab last read or wrote). If someone
   * else changed the file in the meantime, asks the user how to proceed
   * instead of silently overwriting their work.
   *
   * Returns one of:
   *   { proceed: true }                       – no conflict, safe to write
   *   { proceed: true, resolved: 'overwrite' } – conflict, user kept their own changes
   *   { proceed: false, externalText }         – conflict, user chose to discard their
   *                                              in-memory changes and adopt `externalText`
   *                                              instead (caller must NOT write in this case)
   * With requireRead, missing baselines and read errors reject the write.
   */
  async function checkConflict(handle, lastSyncedText, requireRead = false) {
    if (requireRead && lastSyncedText == null) {
      throw new Error('No hay una versión de referencia del archivo; vuelva a vincularlo.');
    }
    if (lastSyncedText == null) return { proceed: true }; // no baseline yet, nothing to compare
    const diskText = await readText(handle);
    if (requireRead && diskText === null) {
      throw new Error('No se pudo leer el archivo para comprobar cambios externos.');
    }
    if (diskText === null || diskText === lastSyncedText) return { proceed: true };

    const keepMine = confirm(
      'El archivo "' + (handle.name || '') + '" fue modificado por otra persona o equipo ' +
      'desde la última vez que se leyó aquí (posible edición simultánea).\n\n' +
      'Aceptar = guardar MIS cambios actuales (se perderá lo que la otra persona guardó).\n' +
      'Cancelar = descartar mis cambios en memoria y cargar la versión más reciente del archivo.'
    );
    if (keepMine) return { proceed: true, resolved: 'overwrite' };
    return { proceed: false, externalText: diskText };
  }

  return { save, load, remove, ensurePermission, readText, checkConflict };
})();

/**
 * Shared write-path adapter for the legacy per-module stores (R-ARQ-03).
 *
 * Centralizes what used to be re-implemented ad hoc in each module's own
 * `_writeFile()`: a serialized write queue (so two near-simultaneous writes
 * never race against each other or interleave), a strict `checkConflict`
 * before overwriting the linked file, and *visible* error reporting via
 * `getFileError()` instead of silently dropping the file handle.
 *
 * Each module keeps its own in-memory data shape, mutation API and
 * `validate`/`serialize` logic; it only delegates the actual disk write to
 * the store returned here.
 *
 * @param {Object} opts
 * @param {() => string} opts.serialize - returns the current in-memory data
 *        serialized as the exact text that should be written to disk.
 * @param {(externalText: string) => void} opts.onConflict - called when the
 *        file changed externally and the user chose to discard local
 *        changes; must adopt `externalText` into the module's in-memory data.
 */
function createSyncedStore({ serialize, onConflict }) {
  let handle = null;
  let baseline = null;
  let fileError = '';
  let pending = Promise.resolve();

  function enqueue(operation) {
    pending = pending.then(operation, operation);
    return pending;
  }

  /** Queues a write of the current data to the linked file, if any. Safe to
   *  call repeatedly in quick succession: writes are serialized and never
   *  interleaved. Resolves once the write (or conflict resolution) settles;
   *  never rejects — failures are surfaced via getFileError() instead. */
  function write() {
    return enqueue(async () => {
      if (!handle) return;
      const ok = await NFS_HANDLES.ensurePermission(handle);
      if (!ok) {
        fileError = 'Se perdió el permiso de escritura sobre el archivo vinculado. Los cambios quedan solo en el navegador.';
        return;
      }
      try {
        const conflict = await NFS_HANDLES.checkConflict(handle, baseline, true);
        if (!conflict.proceed) {
          onConflict(conflict.externalText);
          baseline = conflict.externalText;
          fileError = '';
          return;
        }
        const text = serialize();
        const writable = await handle.createWritable();
        await writable.write(text);
        await writable.close();
        baseline = text;
        fileError = '';
      } catch (e) {
        fileError = 'No se pudo guardar en el archivo vinculado; los cambios quedan en el navegador:\n' + e.message;
      }
    });
  }

  return {
    getFileHandle: () => handle,
    setFileHandle(h) { handle = h; fileError = ''; },
    markSynced(text) { baseline = text; },
    getFileError: () => fileError,
    write,
  };
}
