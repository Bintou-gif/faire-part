/* ==========================================================================
   FP.ui — petits composants de l'éditeur (champs liés à un chemin de la config,
   sélecteur de médias avec cadrage, fenêtres, notifications, listes triables).
   Pas de framework : DOM direct. Les panneaux s'enregistrent avec FP.registerPanel.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {}, U = FP.util, A = FP.A, M = FP.media;
  var UI = FP.ui = {};
  FP.panels = [];
  FP.registerPanel = function (p) { FP.panels.push(p); FP.panels.sort(function (a, b) { return a.n - b.n; }); };

  /* ---------------------------------------------------------------- DOM */
  function h(tag, p, kids) {
    var e = document.createElement(tag);
    if (p) Object.keys(p).forEach(function (k) {
      var v = p[k]; if (v == null || v === false) return;
      if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
      else if (k === 'on') Object.keys(v).forEach(function (ev) { e.addEventListener(ev, v[ev]); });
      else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (s) { e.style.setProperty(s, v[s]); });
      else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = !!v; else if (k === 'disabled') e.disabled = !!v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    (function add(k) {
      if (k == null || k === false) return;
      if (Array.isArray(k)) return k.forEach(add);
      e.appendChild(k.nodeType ? k : document.createTextNode(String(k)));
    })(kids);
    return e;
  }
  UI.h = h;
  UI.$ = function (s, r) { return (r || document).querySelector(s); };
  UI.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var n = 0; UI.id = function () { return 'f' + (++n); };

  var IC = {
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
    save: '<path d="M5 3h12l4 4v14H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', desktop: '<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M8 21h8M12 16v5"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', plus: '<path d="M12 5v14M5 12h14"/>', up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
    grip: '<circle cx="9" cy="6" r="1.300"/><circle cx="15" cy="6" r="1.300"/><circle cx="9" cy="12" r="1.300"/><circle cx="15" cy="12" r="1.300"/><circle cx="9" cy="18" r="1.300"/><circle cx="15" cy="18" r="1.300"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    out: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', check: '<path d="M5 12l5 5 9-10"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.800"/><path d="M21 16l-5-5-8 8"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>', play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M8 4v16M16 4v16"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2 6"/><path d="M20 4v7h-7"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M16 6l3 3"/>',
    star: '<path d="M12 3l2.600 5.800 6.400.6-4.800 4.300 1.400 6.300L12 16.800 6.400 20l1.400-6.300L3 9.400l6.400-.6z"/>', download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'
  };
  UI.icon = function (name, cls) { return h('span', { class: 'ic ' + (cls || ''), html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[name] || '') + '</svg>' }); };
  UI.btn = function (label, fn, o) {
    o = o || {};
    return h('button', { type: 'button', class: 'btn ' + (o.kind ? 'btn-' + o.kind : '') + (o.sm ? ' btn-sm' : '') + (o.cls ? ' ' + o.cls : ''), title: o.title, 'aria-label': o.aria || (label ? null : o.title), disabled: o.disabled, on: { click: fn } }, [o.icon ? UI.icon(o.icon) : null, label ? h('span', { class: 'lb', text: label }) : null]);
  };

  /* ------------------------------------------------------ notifications */
  var tHost;
  UI.toast = function (msg, kind) {
    if (!tHost) tHost = document.body.appendChild(h('div', { id: 'toasts', role: 'status', 'aria-live': 'polite' }));
    var t = h('div', { class: 'toast ' + (kind || ''), text: msg }); tHost.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, kind === 'err' ? 6500 : 3200);
  };
  UI.copy = function (txt, okMsg) {
    var done = function () { UI.toast(okMsg || 'Copié dans le presse-papiers.', 'ok'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    function fallback() { var t = h('textarea', { value: txt, style: { position: 'fixed', opacity: '0' } }); document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { UI.toast('Copie impossible : sélectionnez le texte à la main.', 'err'); } t.remove(); }
  };
  UI.download = function (name, blob) {
    var u = URL.createObjectURL(blob), a = h('a', { href: u, download: name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  };

  /* ---------------------------------------------------------- fenêtres */
  UI.modal = function (o) {
    var prev = document.activeElement, back = h('div', { class: 'modal-back' }), box = h('div', { class: 'modal' + (o.wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title });
    var body = h('div', { class: 'modal-body' }, o.body), foot = h('div', { class: 'modal-foot' }, o.actions || []);
    box.appendChild(h('div', { class: 'modal-head' }, [h('h2', { text: o.title }), o.noClose ? null : UI.btn('', function () { api.close(); }, { icon: 'close', title: 'Fermer', cls: 'btn-ghost' })]));
    box.appendChild(body); if (o.actions && o.actions.length) box.appendChild(foot); back.appendChild(box); document.body.appendChild(back);
    function key(e) {
      if (e.key === 'Escape' && !o.noClose) { e.stopPropagation(); api.close(); }
      if (e.key === 'Tab') { var f = UI.$$('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])', box).filter(function (x) { return !x.disabled && x.offsetParent; }); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } }
    }
    document.addEventListener('keydown', key, true);
    var api = { el: box, body: body, foot: foot, close: function () { document.removeEventListener('keydown', key, true); back.remove(); if (prev && prev.focus) try { prev.focus(); } catch (e) { } if (o.onClose) o.onClose(); } };
    if (!o.noClose) back.addEventListener('mousedown', function (e) { if (e.target === back) api.close(); });
    setTimeout(function () { var f = UI.$('input:not([type=hidden]),select,textarea,.btn-primary', box); (f || box).focus && (f || box).focus(); }, 30);
    return api;
  };
  UI.confirm = function (o) {
    return new Promise(function (res) {
      var m, fin = false; function done(v) { fin = true; m.close(); res(v); }
      m = UI.modal({
        title: o.title || 'Confirmation', body: h('div', {}, [h('p', { text: o.text || '' }), o.extra || null]),
        actions: [UI.btn(o.cancel || 'Annuler', function () { done(false); }, { kind: 'ghost' }), UI.btn(o.ok || 'Confirmer', function () { done(true); }, { kind: o.danger ? 'danger' : 'primary' })], onClose: function () { if (!fin) res(false); }
      });
    });
  };
  UI.prompt = function (o) {
    return new Promise(function (res) {
      var inp = h('input', { type: o.type || 'text', value: o.value || '', placeholder: o.placeholder || '', autocomplete: 'off' }), m, fin = false;
      function done(v) { fin = true; m.close(); res(v); }
      m = UI.modal({
        title: o.title, body: h('div', {}, [o.text ? h('p', { text: o.text }) : null, inp]),
        actions: [UI.btn('Annuler', function () { done(null); }, { kind: 'ghost' }), UI.btn(o.ok || 'Valider', function () { done(inp.value); }, { kind: 'primary' })], onClose: function () { if (!fin) res(null); }
      });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') done(inp.value); });
    });
  };

  /* ----------------------------------------------------- mise en page */
  UI.head = function (title, desc) { return h('header', { class: 'panel-head' }, [h('h1', { text: title }), desc ? h('p', { class: 'lead', text: desc }) : null]); };
  UI.group = function (title, kids, o) {
    o = o || {};
    return h('details', { class: 'grp', open: o.open === false ? null : true }, [h('summary', {}, [h('span', { text: title }), o.badge ? h('em', { text: o.badge }) : null]), h('div', { class: 'grp-body' }, [o.hint ? h('p', { class: 'hint', text: o.hint }) : null, kids])]);
  };
  UI.note = function (text, kind) { return h('div', { class: 'note ' + (kind || '') }, typeof text === 'string' ? [h('span', { html: text })] : text); };
  UI.row = function (kids, cls) { return h('div', { class: 'row ' + (cls || '') }, kids); };
  UI.tabs = function (tabs, o) {
    o = o || {}; var cur = o.start || tabs[0].id, nav = h('div', { class: 'tabs', role: 'tablist' }), body = h('div', { class: 'tab-body' });
    function show(id) {
      cur = id; nav.innerHTML = '';
      tabs.forEach(function (t) { nav.appendChild(h('button', { type: 'button', role: 'tab', 'aria-selected': t.id === id ? 'true' : 'false', class: 'tab' + (t.id === id ? ' on' : ''), text: t.label, on: { click: function () { show(t.id); if (o.onTab) o.onTab(t.id); } } })); });
      body.innerHTML = ''; var t = tabs.filter(function (x) { return x.id === id; })[0]; body.appendChild(typeof t.render === 'function' ? t.render() : t.render);
    }
    show(cur); return h('div', { class: 'tabset' }, [nav, body]);
  };

  /* -------------------------------------------------- champs de formulaire */
  function opts(list) { return list.map(function (o) { return Array.isArray(o) ? { v: o[0], l: o[1] } : (typeof o === 'object' ? o : { v: o, l: o }); }); }
  /**
   * UI.field({type,label,path | get,set,def, hint, options, min,max,step,unit, rows, maxlength, placeholder, key, onChange, resetTo})
   * Les modifications passent par FP.A.set (historique + brouillon + aperçu).
   */
  UI.field = function (o) {
    var id = UI.id(), type = o.type || 'text';
    function get() { var v = o.get ? o.get() : A.get(o.path); return v === undefined || v === null ? (o.def !== undefined ? (typeof o.def === 'function' ? o.def() : o.def) : '') : v; }
    function set(v) { if (o.set) o.set(v); else A.set(o.path, v, { key: o.path }); if (o.onChange) o.onChange(v); }
    var w = h('div', { class: 'fld fld-' + type + (o.cls ? ' ' + o.cls : '') }), lab = h('label', { for: id, text: o.label || '' }), ctl;
    var hint = o.hint ? h('small', { class: 'hint', text: o.hint }) : null, v = get();
    if (type === 'area') {
      ctl = h('textarea', { id: id, rows: o.rows || 3, maxlength: o.maxlength, placeholder: o.placeholder, dir: o.rtl ? 'rtl' : null, value: v, on: { input: function () { set(ctl.value); } } });
    } else if (type === 'select') {
      ctl = h('select', { id: id, on: { change: function () { set(ctl.value); } } }, opts(o.options).map(function (x) { return h('option', { value: x.v, text: x.l }); })); ctl.value = v;
    } else if (type === 'range') {
      var out = h('output', { for: id, text: fmtRange(v) });
      var inp = h('input', { id: id, type: 'range', min: o.min, max: o.max, step: o.step || 1, value: v, on: { input: function () { var x = parseFloat(inp.value); out.textContent = fmtRange(x); set(x); } } });
      function fmtRange(x) { return (o.fmt ? o.fmt(x) : x) + (o.unit || ''); }
      ctl = h('div', { class: 'rng' }, [inp, out]);
    } else if (type === 'toggle') {
      var cb = h('input', { id: id, type: 'checkbox', role: 'switch', checked: !!v, on: { change: function () { set(cb.checked); } } });
      w.className += ' sw'; w.appendChild(cb); w.appendChild(h('label', { for: id, class: 'sw-lbl' }, [h('span', { class: 'sw-track' }), h('span', { text: o.label })])); if (hint) w.appendChild(hint); return w;
    } else if (type === 'seg') {
      ctl = h('div', { class: 'seg', role: 'group', 'aria-label': o.label }); var cur = String(v);
      opts(o.options).forEach(function (x) { var b = h('button', { type: 'button', 'aria-pressed': String(x.v) === cur ? 'true' : 'false', title: x.t, text: x.l, on: { click: function () { cur = String(x.v); UI.$$('button', ctl).forEach(function (bb) { bb.setAttribute('aria-pressed', bb === b ? 'true' : 'false'); }); set(x.v); } } }); ctl.appendChild(b); });
    } else if (type === 'color') {
      var hex = function (s) { return /^#[0-9a-fA-F]{6}$/.test(s) ? s : /^#[0-9a-fA-F]{3}$/.test(s) ? '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3] : null; };
      var cur2 = typeof v === 'string' ? v : '', picker = h('input', { id: id, type: 'color', value: hex(cur2) || '#000000' }), txt = h('input', { type: 'text', class: 'hex', value: cur2, placeholder: '#rrggbb', maxlength: 9, 'aria-label': (o.label || 'Couleur') + ' (code)' });
      picker.addEventListener('input', function () { txt.value = picker.value; set(picker.value); });
      txt.addEventListener('input', function () { var x = hex(txt.value.trim()); if (x) { picker.value = x; set(x); } });
      ctl = h('div', { class: 'clr' }, [picker, txt, o.reset === false ? null : UI.btn('', function () { if (o.resetFn) o.resetFn(); else if (o.resetTo !== undefined) set(o.resetTo); else A.del(o.path); var nv = get(); picker.value = hex(nv) || '#000000'; txt.value = nv || ''; }, { icon: 'refresh', title: 'Rétablir la couleur d’origine', cls: 'btn-ghost btn-sm' })]);
    } else {
      ctl = h('input', {
        id: id, type: type, value: v, min: o.min, max: o.max, step: o.step, maxlength: o.maxlength, placeholder: o.placeholder, autocomplete: o.autocomplete || 'off', inputmode: o.inputmode, dir: o.rtl ? 'rtl' : null, spellcheck: o.spellcheck === false ? 'false' : null,
        on: { input: function () { var x = ctl.value; if (type === 'number') x = x === '' ? '' : parseFloat(x); set(x); } }
      });
    }
    if (type !== 'toggle') { w.appendChild(lab); w.appendChild(ctl); if (o.unit && type !== 'range') w.appendChild(h('span', { class: 'unit', text: o.unit })); if (hint) w.appendChild(hint); }
    w.control = ctl; return w;
  };

  /** Sélecteur de police : '' = défaut du bloc, rôles du thème, puis toutes les polices par catégorie */
  UI.fontOptions = function (o) {
    o = o || {}; var out = [];
    if (o.inherit !== false) out.push(['', o.inheritLabel || 'Par défaut (police du thème)']);
    if (o.roles !== false) out.push(['display', 'Police des grands titres du thème'], ['heading', 'Police des sous-titres du thème'], ['body', 'Police du texte courant du thème'], ['arabic', 'Police arabe du thème']);
    var cats = {}; FP.fonts.forEach(function (f) { if (o.arabicOnly && !f.arabic) return; (cats[f.cat] = cats[f.cat] || []).push(f); });
    Object.keys(cats).forEach(function (c) { out.push({ group: c, items: cats[c] }); });
    return out;
  };
  UI.fontSelect = function (o) {
    var id = UI.id(), w = h('div', { class: 'fld fld-select fld-font' }), sel = h('select', { id: id }), cur = o.get();
    UI.fontOptions(o).forEach(function (x) {
      if (Array.isArray(x)) sel.appendChild(h('option', { value: x[0], text: x[1] }));
      else { var g = h('optgroup', { label: x.group }); x.items.forEach(function (f) { g.appendChild(h('option', { value: f.id, text: f.name })); }); sel.appendChild(g); }
    });
    sel.value = cur || ''; var sample = h('div', { class: 'font-sample', text: o.sample || 'Nouhoum & Fatoumata — 31 décembre 2026' });
    function style() {
      var v = sel.value || o.fallback || '', stack = /^(display|heading|body|arabic)$/.test(v) ? FP.fontStack((FP.resolveTheme(A.cfg).fonts || {})[v]) : (v ? FP.fontStack(v) : 'inherit');
      sample.style.fontFamily = stack; var f = FP.fontById(/^(display|heading|body|arabic)$/.test(v) ? FP.resolveTheme(A.cfg).fonts[v] : v); if (f) UI.loadFont(f);
    }
    sel.addEventListener('change', function () { o.set(sel.value); style(); }); style();
    w.appendChild(h('label', { for: id, text: o.label })); w.appendChild(sel); if (o.sample !== false) w.appendChild(sample); if (o.hint) w.appendChild(h('small', { class: 'hint', text: o.hint }));
    return w;
  };
  var loadedFonts = {};
  UI.loadFont = function (f) {
    if (!f || !f.gf || loadedFonts[f.id]) return; loadedFonts[f.id] = 1;
    var l = h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + f.gf + '&display=swap' }); document.head.appendChild(l);
  };

  /* ---------------------------------------------------- glisser-déposer */
  UI.pickFiles = function (accept, multiple) {
    return new Promise(function (res) {
      var i = h('input', { type: 'file', accept: accept, multiple: multiple ? true : null, style: { display: 'none' } });
      i.addEventListener('change', function () { var f = Array.prototype.slice.call(i.files); i.remove(); res(f); }); i.addEventListener('cancel', function () { i.remove(); res([]); });
      document.body.appendChild(i); i.click();
    });
  };
  UI.dropzone = function (el, onFiles, accept) {
    ['dragenter', 'dragover'].forEach(function (ev) { el.addEventListener(ev, function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) { e.preventDefault(); el.classList.add('drop'); } }); });
    ['dragleave', 'drop'].forEach(function (ev) { el.addEventListener(ev, function (e) { if (ev === 'dragleave' && el.contains(e.relatedTarget)) return; el.classList.remove('drop'); }); });
    el.addEventListener('drop', function (e) {
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return; e.preventDefault();
      var fs = Array.prototype.slice.call(e.dataTransfer.files); if (accept) fs = fs.filter(function (f) { return accept.test(f.type) || accept.test(f.name); }); if (fs.length) onFiles(fs); else UI.toast('Type de fichier non accepté ici.', 'err');
    });
  };
  /** Liste triable : poignée .grip, éléments [data-i] enfants directs. onMove(from,to) */
  UI.sortable = function (cont, onMove) {
    var from = null;
    cont.addEventListener('pointerdown', function (e) { var g = e.target.closest('.grip'); if (g) { var it = g.closest('[data-i]'); if (it && it.parentNode === cont) it.draggable = true; } });
    cont.addEventListener('dragstart', function (e) { var it = e.target.closest && e.target.closest('[data-i]'); if (!it || it.parentNode !== cont) return; from = +it.dataset.i; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', 'x' + from); } catch (x) { } it.classList.add('dragging'); });
    cont.addEventListener('dragover', function (e) { if (from == null) return; e.preventDefault(); var it = e.target.closest('[data-i]'); UI.$$('.over', cont).forEach(function (x) { x.classList.remove('over'); }); if (it && it.parentNode === cont) it.classList.add('over'); });
    cont.addEventListener('drop', function (e) { if (from == null) return; e.preventDefault(); var it = e.target.closest('[data-i]'); var to = it ? +it.dataset.i : null; var f = from; from = null; if (to != null && to !== f) onMove(f, to); });
    cont.addEventListener('dragend', function () { from = null; UI.$$('[data-i]', cont).forEach(function (x) { x.draggable = false; x.classList.remove('dragging', 'over'); }); });
  };
  UI.move = function (arr, f, t) { var x = arr.splice(f, 1)[0]; arr.splice(t, 0, x); return arr; };

  /* -------------------------------------------------- téléversement */
  UI.upload = function (kind, files, o) {
    o = o || {}; var out = [], p = Promise.resolve();
    files.forEach(function (f, i) {
      p = p.then(function () {
        var t = files.length > 1 ? ' (' + (i + 1) + '/' + files.length + ')' : '', fn = kind === 'video' ? M.addVideo(f) : kind === 'audio' ? M.addAudio(f, true) : M.addImage(f, o);
        UI.toast('Traitement de ' + f.name + t + '…');
        return fn.then(function (r) { out.push(r); }).catch(function (e) { UI.toast(f.name + ' : ' + e.message, 'err'); });
      });
    });
    return p.then(function () { if (out.length) UI.toast(out.length + (out.length > 1 ? ' fichiers ajoutés' : ' fichier ajouté') + ' à la médiathèque.', 'ok'); return out; });
  };
  UI.askRights = function () { return UI.confirm({ title: 'Droits d’auteur', text: 'Confirmez-vous avoir le droit d’utiliser ce morceau sur votre faire-part (musique libre de droits, composée par vous, ou licence vous y autorisant) ?', ok: 'Oui, j’ai les droits' }); };

  /** Médiathèque en fenêtre : kind = 'image' | 'video' | 'audio' | 'deco' ; onPick(item) */
  UI.library = function (kind, onPick, o) {
    o = o || {}; var base = kind === 'deco' ? 'image' : kind, accept = base === 'image' ? 'image/*' : base === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'audio/*';
    var grid = h('div', { class: 'lib-grid' }), tabs = 'mine', m;
    function item(it, mine) {
      var thumb = base === 'image' ? (it.srcSm || it.src) : (it.poster || ''), url = thumb ? M.display(thumb) : '';
      var b = h('button', { type: 'button', class: 'lib-item', title: it.label || it.name || '', on: { click: function () { m.close(); onPick(it); } } }, [
        h('span', { class: 'lib-th' + (base === 'audio' ? ' audio' : ''), style: url ? { 'background-image': 'url("' + url + '")' } : {} }, base === 'audio' ? UI.icon('music') : (base === 'video' ? UI.icon('video') : null)),
        h('span', { class: 'lib-name', text: it.label || it.name || it.id }), it.demo ? h('em', { class: 'lib-tag', text: 'démo' }) : null]);
      if (mine) {
        var u = M.usage(it.id); var del = UI.btn('', function (e) { e.stopPropagation(); UI.confirm({ title: 'Supprimer ce fichier ?', text: u ? 'Il est utilisé ' + u + ' fois dans votre faire-part : ces emplacements seront vides.' : 'Il sera retiré de votre médiathèque.', ok: 'Supprimer', danger: true }).then(function (y) { if (y) M.remove(it.id).then(draw); }); }, { icon: 'trash', title: 'Supprimer de la médiathèque', cls: 'btn-ghost btn-sm lib-del' });
        return h('div', { class: 'lib-cell' }, [b, del]);
      }
      return h('div', { class: 'lib-cell' }, b);
    }
    function mineItems() {
      return M.list(base).map(function (x) { return { id: x.id, src: 'idb:' + x.id, srcSm: x.sm ? 'idb:' + x.id + '.sm' : '', poster: x.poster ? 'idb:' + x.id + '.poster' : '', name: x.name, label: x.name, demo: false }; });
    }
    function draw() {
      grid.innerHTML = '';
      var list = tabs === 'mine' ? mineItems() : M.demo(kind);
      var refs = []; list.forEach(function (x) { [x.srcSm, x.poster, x.src].forEach(function (r) { if (/^idb:/.test(r || '')) refs.push(r); }); });
      M.ensure(refs).then(function () {
        grid.innerHTML = '';
        if (!list.length) grid.appendChild(h('p', { class: 'empty', text: tabs === 'mine' ? 'Votre médiathèque est vide. Ajoutez un fichier avec le bouton ci-dessus ou glissez-le ici.' : 'Aucun modèle.' }));
        list.forEach(function (x) { grid.appendChild(item(x, tabs === 'mine')); });
      });
      UI.$$('.tab', body).forEach(function (t) { t.classList.toggle('on', t.dataset.t === tabs); t.setAttribute('aria-selected', t.dataset.t === tabs ? 'true' : 'false'); });
    }
    function add(files) {
      var go = base === 'audio' ? UI.askRights() : Promise.resolve(true);
      go.then(function (ok) { if (!ok) return; UI.upload(base, files, { png: kind === 'deco' }).then(function (r) { if (r.length === 1 && o.autoPick !== false) { var x = r[0]; m.close(); onPick({ id: x.id, src: x.src, srcSm: x.srcSm || '', poster: x.poster || '', name: x.name, label: x.name, demo: false }); } else draw(); }); });
    }
    var body = h('div', { class: 'lib' }, [
      h('div', { class: 'lib-bar' }, [
        h('div', { class: 'tabs' }, [h('button', { type: 'button', class: 'tab on', 'data-t': 'mine', text: 'Mes fichiers', on: { click: function () { tabs = 'mine'; draw(); } } }), h('button', { type: 'button', class: 'tab', 'data-t': 'demo', text: 'Modèles de démonstration', on: { click: function () { tabs = 'demo'; draw(); } } })]),
        UI.btn('Ajouter depuis mon appareil', function () { UI.pickFiles(accept, base !== 'video').then(function (f) { if (f.length) add(f); }); }, { icon: 'upload', kind: 'primary' })
      ]),
      h('p', { class: 'hint', text: base === 'image' ? 'Les images sont réduites automatiquement (1920 px max.) pour un chargement rapide. Vous pouvez aussi glisser des fichiers dans cette fenêtre.' : base === 'video' ? 'Vidéos MP4 ou WebM, ' + U.bytes(M.LIM.video) + ' maximum (720p conseillé). Une image d’affiche est créée automatiquement.' : 'MP3, M4A, OGG ou WAV, ' + U.bytes(M.LIM.audio) + ' maximum. Utilisez uniquement des morceaux dont vous détenez les droits.' }), grid]);
    m = UI.modal({ title: o.title || (base === 'image' ? 'Choisir une image' : base === 'video' ? 'Choisir une vidéo' : 'Choisir un morceau'), body: body, wide: true });
    UI.dropzone(body, add, base === 'image' ? /^image\// : base === 'video' ? /^video\// : /^audio\/|\.(mp3|m4a|aac|ogg|wav)$/i);
    M.init().then(function () { if (!mineItems().length) tabs = 'demo'; draw(); }); return m;
  };

  /**
   * Sélecteur d'image avec cadrage : UI.media({ base:'sections.hero.photo' | path:'intro.bg.image', label, alt:true, crop:true, aspect:'3/4', shapes:[[v,l]…], lib:'image'|'deco', optional:true })
   * Mode objet (base) : {src, srcSm, alt, x, y, zoom, shape, demo}. Mode chaîne (path) : une seule URL.
   */
  UI.media = function (o) {
    var el = h('div', { class: 'mp' }), kind = o.lib || 'image';
    function obj() { return o.base ? (A.get(o.base) || {}) : { src: A.get(o.path) || '' }; }
    function setObj(patch, key) { if (o.base) { Object.keys(patch).forEach(function (k) { A.set(o.base + '.' + k, patch[k], { key: key ? o.base + '.' + key : null }); }); } else if ('src' in patch) A.set(o.path, patch.src); if (o.onChange) o.onChange(); }
    function draw() {
      var d = obj(), src = d.src || '', disp = M.display(src); el.innerHTML = '';
      var box = h('div', { class: 'mp-box' + (o.shape || d.shape === 'arch' ? ' arch' : '') + (d.shape ? ' sh-' + d.shape : ''), style: { 'aspect-ratio': o.aspect || '4/3' } });
      var im = h('div', { class: 'mp-img' + (src ? '' : ' empty') });
      if (src) { im.style.backgroundImage = 'url("' + disp + '")'; im.style.backgroundPosition = (d.x == null ? 50 : d.x) + '% ' + (d.y == null ? 50 : d.y) + '%'; if (d.zoom && d.zoom !== 100) { im.style.transform = 'scale(' + d.zoom / 100 + ')'; im.style.transformOrigin = (d.x == null ? 50 : d.x) + '% ' + (d.y == null ? 50 : d.y) + '%'; } if (!disp) { M.ensure([src]).then(draw); } }
      else im.appendChild(h('span', { text: 'Aucune image' }));
      box.appendChild(im);
      if (src && o.crop) { // glisser pour recadrer
        box.classList.add('cropable'); box.title = 'Glissez pour déplacer le cadrage';
        box.addEventListener('pointerdown', function (e) {
          e.preventDefault(); box.setPointerCapture(e.pointerId); var r = box.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, x0 = d.x == null ? 50 : d.x, y0 = d.y == null ? 50 : d.y;
          function mv(ev) { var x = U.clamp(x0 - (ev.clientX - sx) / r.width * 100, 0, 100), y = U.clamp(y0 - (ev.clientY - sy) / r.height * 100, 0, 100); im.style.backgroundPosition = x + '% ' + y + '%'; im.style.transformOrigin = x + '% ' + y + '%'; box._x = x; box._y = y; }
          function up() { box.removeEventListener('pointermove', mv); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up); if (box._x != null) { setObj({ x: Math.round(box._x), y: Math.round(box._y) }, 'xy'); box._x = null; draw(); } }
          box.addEventListener('pointermove', mv); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
        });
      }
      var btns = h('div', { class: 'mp-btns' }, [
        UI.btn(src ? 'Remplacer' : 'Choisir une image', function () { UI.library(kind, function (it) { setObj({ src: it.src, srcSm: it.srcSm || it.src, demo: !!it.demo }); if (o.base && !obj().alt && it.demo !== true) A.set(o.base + '.alt', ''); draw(); }); }, { icon: 'image', kind: 'primary', sm: true }),
        src && o.optional !== false ? UI.btn('Retirer', function () { setObj({ src: '', srcSm: '', demo: false }); draw(); }, { icon: 'trash', sm: true, kind: 'ghost' }) : null]);
      el.appendChild(h('div', { class: 'mp-top' }, [box, h('div', { class: 'mp-side' }, [h('strong', { text: o.label || 'Image' }), o.hint ? h('small', { class: 'hint', text: o.hint }) : null, btns, d.demo && src ? h('small', { class: 'tag-demo', text: 'Image de démonstration — à remplacer par vos photos.' }) : null])]));
      if (src && o.crop) {
        el.appendChild(UI.field({ type: 'range', label: 'Zoom', min: 100, max: 250, step: 5, unit: ' %', get: function () { return obj().zoom || 100; }, set: function (v) { setObj({ zoom: v }, 'zoom'); var i2 = UI.$('.mp-img', el); if (i2) { i2.style.transform = 'scale(' + v / 100 + ')'; } } }));
      }
      if (src && o.shapes) el.appendChild(UI.field({ type: 'select', label: 'Forme du cadre', options: o.shapes, get: function () { return obj().shape || o.shapes[0][0]; }, set: function (v) { setObj({ shape: v }); draw(); } }));
      if (src && o.alt !== false && o.base) el.appendChild(UI.field({ type: 'text', label: 'Description de l’image (accessibilité)', path: o.base + '.alt', maxlength: 200, hint: 'Lue par les lecteurs d’écran ; utile aussi si l’image ne se charge pas.' }));
    }
    draw(); el.redraw = draw; return el;
  };
  /** Choix d'un fichier audio/vidéo simple : UI.mediaFile({path,kind,label, extra:{title}}) → met à jour path (+ title) */
  UI.mediaFile = function (o) {
    var el = h('div', { class: 'mf' });
    function draw() {
      el.innerHTML = ''; var cur = A.get(o.path) || '', nm = o.titlePath ? A.get(o.titlePath) : '';
      el.appendChild(h('div', { class: 'mf-row' }, [UI.icon(o.kind === 'video' ? 'video' : 'music'), h('div', { class: 'mf-info' }, [h('strong', { text: o.label }), h('small', { text: cur ? (nm || cur.replace(/^.*\//, '')) : 'Aucun fichier' })]),
        UI.btn(cur ? 'Remplacer' : 'Choisir', function () { UI.library(o.kind, function (it) { A.set(o.path, it.src); if (o.titlePath) A.set(o.titlePath, (it.label || it.name || '').replace(/\.[a-z0-9]+$/i, '')); draw(); }, { autoPick: true }); }, { sm: true, kind: 'primary' }),
        cur ? UI.btn('', function () { var a = new Audio(); M.ensure([cur]).then(function () { a.src = M.display(cur); a.volume = 0.6; a.play().catch(function () { UI.toast('Lecture impossible pour ce fichier.', 'err'); }); setTimeout(function () { a.pause(); }, 9000); }); }, { icon: 'play', title: 'Écouter un extrait', sm: true, cls: 'btn-ghost' }) : null,
        cur && o.optional ? UI.btn('', function () { A.set(o.path, ''); draw(); }, { icon: 'trash', title: 'Retirer', sm: true, cls: 'btn-ghost' }) : null]));
      if (o.titlePath) el.appendChild(UI.field({ type: 'text', label: 'Titre affiché', path: o.titlePath, maxlength: 80 }));
    }
    draw(); return el;
  };
})();
