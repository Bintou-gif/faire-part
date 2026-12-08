/* ==========================================================================
   FP.A — état de l'éditeur (admin).
   • cfg        : configuration de travail (le « brouillon » affiché dans l'aperçu)
   • saved      : dernière version enregistrée explicitement (bouton « Enregistrer »)
   • published  : version actuellement en ligne (data/site.json)
   • historique : annuler / rétablir (fusion des frappes rapprochées)
   • autosave   : le brouillon de travail est conservé dans IndexedDB à chaque modification
   Événements : 'change' {path}, 'jump' (annuler/rétablir/annuler les modifs → ré-afficher le panneau),
                'status', 'history', 'saved'
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {}, U = FP.util, S = FP.store;
  var MAXH = 120, COALESCE_MS = 1500;
  var hist = [], hi = -1, lastKey = '', lastAt = 0, handlers = {}, saveTimer = null;
  var st = { pubMap: {}, cfg: null, saved: null, published: null, publishedAt: null, autoAt: null, savedAt: null, storageOk: true, publishError: '' };

  function on(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); return function () { handlers[ev] = handlers[ev].filter(function (f) { return f !== fn; }); }; }
  function emit(ev, d) { (handlers[ev] || []).slice().forEach(function (f) { try { f(d); } catch (e) { console.error(e); } }); }
  function snap(c) { return JSON.stringify(c); }
  function norm(c) { return FP.normalize(U.clone(c)); }

  function pushHist(key) {
    var now = Date.now(), s = snap(st.cfg);
    if (hist[hi] === s) return;
    if (key && key === lastKey && now - lastAt < COALESCE_MS && hi >= 0 && hi === hist.length - 1) { hist[hi] = s; }
    else { hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > MAXH) hist.shift(); hi = hist.length - 1; }
    lastKey = key || ''; lastAt = now;
  }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      S.set('kv', 'draftWork', { cfg: st.cfg, at: Date.now() }).then(function () { st.autoAt = Date.now(); st.storageOk = true; emit('status'); })
        .catch(function () { st.storageOk = false; emit('status'); });
    }, 500);
  }
  function changed(path, key) { if (/^couple(\.|$)|^\*$/.test(path || '')) FP.syncPlural(st.cfg); pushHist(key); scheduleSave(); emit('change', { path: path }); emit('history'); emit('status'); }

  var A = FP.A = {
    on: on, emit: emit, state: st,
    get cfg() { return st.cfg; },

    /** Charge brouillon + version publiée. Retourne une promesse. */
    init: function () {
      return Promise.all([S.get('kv', 'draftWork'), S.get('kv', 'draftSaved'), A.fetchPublished(), S.get('kv', 'pubMap')]).then(function (r) {
        var work = r[0], saved = r[1]; st.pubMap = r[3] || {};
        st.saved = saved ? norm(saved.cfg) : null; st.savedAt = saved ? saved.at : null;
        if (work && work.cfg) { st.cfg = norm(work.cfg); st.autoAt = work.at; }
        else if (st.published) st.cfg = norm(st.published);
        else st.cfg = FP.normalize({});
        if (!st.saved) st.saved = U.clone(st.cfg);
        hist = [snap(st.cfg)]; hi = 0; lastKey = '';
        emit('status'); emit('history');
      });
    },
    fetchPublished: function () {
      var viaScript = function () { return U.loadSiteScript('../data/site.js'); };
      return (U.isFile() ? viaScript() : fetch('../data/site.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(viaScript))
        .then(function (j) { st.published = norm(j); return st.published; }).catch(function () { st.published = null; return null; });
    },

    get: function (path, def) { return U.get(st.cfg, path, def); },
    /** Modifie une valeur. opts.key : fusionne les modifications successives du même champ dans une seule étape d'historique. */
    set: function (path, val, opts) {
      if (U.same(U.get(st.cfg, path), val)) return;
      U.set(st.cfg, path, val); changed(path, (opts && opts.key) || path);
    },
    del: function (path) {
      var parts = path.split('.'), last = parts.pop(), par = parts.length ? U.get(st.cfg, parts.join('.')) : st.cfg;
      if (par == null) return;
      if (Array.isArray(par)) par.splice(+last, 1); else delete par[last];
      changed(path, '');
    },
    /** Modification libre : fn(cfg) — une seule étape d'historique. */
    update: function (fn, key) { fn(st.cfg); changed('*', key || ''); },
    /** Remplace toute la configuration (import, réinitialisation…). */
    replace: function (cfg, key) { st.cfg = norm(cfg); changed('*', key || ''); emit('jump'); },

    canUndo: function () { return hi > 0; }, canRedo: function () { return hi < hist.length - 1; },
    undo: function () { if (hi <= 0) return false; hi--; st.cfg = JSON.parse(hist[hi]); lastKey = ''; scheduleSave(); emit('jump'); emit('change', { path: '*' }); emit('history'); emit('status'); return true; },
    redo: function () { if (hi >= hist.length - 1) return false; hi++; st.cfg = JSON.parse(hist[hi]); lastKey = ''; scheduleSave(); emit('jump'); emit('change', { path: '*' }); emit('history'); emit('status'); return true; },

    /** Enregistrer = figer une version de travail (revenir ensuite avec « Annuler les modifications »). Ne publie rien. */
    save: function () {
      clearTimeout(saveTimer);
      var at = Date.now();
      return Promise.all([S.set('kv', 'draftWork', { cfg: st.cfg, at: at }), S.set('kv', 'draftSaved', { cfg: st.cfg, at: at })]).then(function () {
        st.saved = U.clone(st.cfg); st.savedAt = at; st.autoAt = at; st.storageOk = true; emit('saved'); emit('status'); return true;
      }).catch(function (e) { st.storageOk = false; emit('status'); throw e; });
    },
    /** Revenir à la dernière version enregistrée (ou, à défaut, à la version publiée). */
    revertToSaved: function () { st.cfg = U.clone(st.saved || st.published || FP.normalize({})); changed('*', ''); emit('jump'); },
    /** Revenir à la version publiée (abandonne le brouillon). */
    revertToPublished: function () { if (!st.published) return false; st.cfg = norm(st.published); changed('*', ''); emit('jump'); return true; },
    /** Retour aux réglages d'origine du modèle (démo). */
    resetAll: function () { st.cfg = FP.normalize({}); changed('*', ''); emit('jump'); },
    /** Après une publication réussie. */
    markPublished: function (cfg, map) { st.published = norm(cfg); st.publishedAt = Date.now(); st.pubMap = map || {}; S.set('kv', 'pubMap', st.pubMap).catch(function () { }); emit('status'); },

    /** Écrit tout de suite le brouillon (avant verrouillage / fermeture). */
    flush: function () { clearTimeout(saveTimer); return st.cfg ? S.set('kv', 'draftWork', { cfg: st.cfg, at: Date.now() }).catch(function () { }) : Promise.resolve(); },

    isDirty: function () { return !U.same(st.cfg, st.saved); },
    isPublishedDiff: function () {
      if (!st.published) return true;
      var s = snap(st.cfg); Object.keys(st.pubMap || {}).forEach(function (r) { s = s.split('"' + r + '"').join('"' + st.pubMap[r] + '"'); });
      function strip(c) { var x = norm(c); delete x.meta.rev; delete x.meta.publishedAt; delete x.meta.siteUrl; return x; }
      return !U.same(strip(JSON.parse(s)), strip(st.published));
    },
    /** libellé d'état pour la barre du haut */
    status: function () {
      if (A.isDirty()) return { k: 'dirty', t: 'Modifications non enregistrées' };
      if (A.isPublishedDiff()) return { k: 'saved', t: 'Enregistré — pas encore publié' };
      return { k: 'live', t: 'Publié — à jour' };
    },
    /** Section dont l'ordre dans la page est modifiable */
    sectionsOrder: function () { return st.cfg.order.slice(); }
  };

  window.addEventListener('beforeunload', function (e) { if (st.cfg && A.isDirty() && !st.autoAt) { e.preventDefault(); e.returnValue = ''; } });
})();
