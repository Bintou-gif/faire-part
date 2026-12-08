/* ==========================================================================
   FP.store — stockage local persistant (IndexedDB) : brouillons, coffre chiffré,
   médias téléversés. Repli en mémoire si IndexedDB est indisponible (navigation
   privée) — l'admin prévient alors que rien ne sera conservé.
   Stores : 'kv' (clé → valeur JSON), 'media' (clé → Blob / métadonnées)
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {};
  var dbp = null, mem = { kv: {}, media: {} }, memMode = false;

  function db() {
    if (!dbp) dbp = new Promise(function (res, rej) {
      if (!window.indexedDB) { memMode = true; return res(null); }
      var r = indexedDB.open('fp-wedding', 1);
      r.onupgradeneeded = function () { var d = r.result; d.createObjectStore('kv'); d.createObjectStore('media'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { memMode = true; res(null); };
      r.onblocked = function () { memMode = true; res(null); };
    });
    return dbp;
  }
  function run(store, mode, fn) {
    return db().then(function (d) {
      if (!d) return memOp(store, mode, fn);
      return new Promise(function (res, rej) {
        var t = d.transaction(store, mode), req = fn(t.objectStore(store));
        t.oncomplete = function () { res(req && 'result' in req ? req.result : undefined); };
        t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  function memOp(store, mode, fn) {   // émulation minimale pour le repli mémoire
    var o = mem[store], out;
    fn({
      get: function (k) { out = o[k]; return {}; }, put: function (v, k) { o[k] = v; return {}; }, delete: function (k) { delete o[k]; return {}; },
      getAllKeys: function () { out = Object.keys(o); return {}; }
    });
    return Promise.resolve(out);
  }
  FP.store = {
    get: function (s, k) { return run(s, 'readonly', function (o) { return o.get(k); }); },
    set: function (s, k, v) { return run(s, 'readwrite', function (o) { return o.put(v, k); }); },
    del: function (s, k) { return run(s, 'readwrite', function (o) { return o.delete(k); }); },
    keys: function (s) { return run(s, 'readonly', function (o) { return o.getAllKeys(); }).then(function (r) { return r || []; }); },
    isMemory: function () { return db().then(function () { return memMode; }); },
    /** Espace occupé estimé par le navigateur */
    usage: function () { return navigator.storage && navigator.storage.estimate ? navigator.storage.estimate() : Promise.resolve({}); },
    persist: function () { return navigator.storage && navigator.storage.persist ? navigator.storage.persist().catch(function () { return false; }) : Promise.resolve(false); }
  };
})();
