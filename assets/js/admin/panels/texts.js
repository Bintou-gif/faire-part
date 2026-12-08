/* Panneau 2 — Textes et typographies : chaque texte du faire-part (contenu + police, taille, graisse, italique, couleur, alignement, espacements, masquage). */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, h = UI.h, U = FP.util;
  var SEC = { hero: 'hero', verse: 'verse', countdown: 'countdown', place: 'place', gallery: 'gallery', music: 'hero', rsvp: 'rsvp', thanks: 'thanks', intro: 'intro' };

  function blk(id) { return A.cfg.texts[id] || (A.cfg.texts[id] = FP.blankText(FP.textBlockById(id))); }
  function setProp(id, prop, v) { A.update(function (c) { var b = c.texts[id] || (c.texts[id] = FP.blankText(FP.textBlockById(id))); b[prop] = v; }, 'tx:' + id + ':' + prop); }
  var DEF = null;
  function original(id, d) { if (!DEF) DEF = FP.defaults.site().texts; return DEF[id] || FP.blankText(d); }
  function isCustom(id, d) {
    var b = blk(id), z = original(id, d); return Object.keys(z).some(function (k) { return JSON.stringify(b[k]) !== JSON.stringify(z[k]); });
  }

  function styleEditor(d) {
    var id = d.id, rl = d.font;
    function f(o) { o.get = o.get || function () { return blk(id)[o.prop]; }; o.set = o.set || function (v) { setProp(id, o.prop, v); }; return UI.field(o); }
    var roleName = { display: 'grands titres', heading: 'sous-titres', body: 'texte courant', arabic: 'arabe' }[rl] || '';
    return h('div', { class: 'tx-style' }, [
      UI.fontSelect({ label: 'Police', get: function () { return blk(id).font || ''; }, set: function (v) { setProp(id, 'font', v); }, fallback: rl, inheritLabel: 'Police du thème (' + roleName + ')', sample: d.rtl ? 'بِسْمِ ٱللَّهِ' : (FP.text(A.cfg, id) || 'Aperçu du texte').slice(0, 40), arabicOnly: false }),
      h('div', { class: 'row' }, [
        f({ type: 'range', label: 'Taille', prop: 'size', min: 40, max: 300, step: 5, unit: ' %' }),
        f({ type: 'select', label: 'Graisse', prop: 'weight', options: [['0', 'Par défaut'], ['300', 'Fin'], ['400', 'Normal'], ['500', 'Moyen'], ['600', 'Demi-gras'], ['700', 'Gras']], get: function () { return String(blk(id).weight || 0); }, set: function (v) { setProp(id, 'weight', parseInt(v, 10) || 0); } })]),
      h('div', { class: 'row' }, [
        f({ type: 'seg', label: 'Italique', options: [['', 'Par défaut'], ['1', 'Italique'], ['0', 'Droit']], get: function () { var v = blk(id).italic; return v === true ? '1' : v === false ? '0' : ''; }, set: function (v) { setProp(id, 'italic', v === '1' ? true : v === '0' ? false : null); } }),
        f({ type: 'seg', label: 'Alignement', options: [['', 'Auto'], ['left', 'Gauche'], ['center', 'Centré'], ['right', 'Droite']], prop: 'align' })]),
      f({ type: 'color', label: 'Couleur du texte', prop: 'color', def: '', reset: true, resetFn: function () { setProp(id, 'color', ''); } , hint: 'Vide = couleur du thème.' }),
      h('div', { class: 'row' }, [
        f({ type: 'number', label: 'Espace entre les lettres (em)', prop: 'ls', step: 0.01, min: -0.1, max: 1, placeholder: 'auto', get: function () { var v = blk(id).ls; return v == null ? '' : v; }, set: function (v) { setProp(id, 'ls', v === '' ? null : v); } }),
        f({ type: 'number', label: 'Hauteur de ligne', prop: 'lh', step: 0.05, min: 0.8, max: 3, placeholder: 'auto', get: function () { var v = blk(id).lh; return v == null ? '' : v; }, set: function (v) { setProp(id, 'lh', v === '' ? null : v); } })]),
      h('div', { class: 'row' }, [
        f({ type: 'range', label: 'Marge au-dessus', prop: 'mt', min: 0, max: 120, step: 2, unit: ' px' }),
        f({ type: 'range', label: 'Marge en dessous', prop: 'mb', min: 0, max: 120, step: 2, unit: ' px' })]),
      f({ type: 'toggle', label: 'Masquer ce texte sur la page', get: function () { return !!blk(id).hidden; }, set: function (v) { setProp(id, 'hidden', !!v); } })
    ]);
  }

  function block(d, rerender) {
    var id = d.id, b = blk(id), wrap = h('div', { class: 'tx' + (b.hidden ? ' is-hidden' : '') + (isCustom(id, d) ? ' is-custom' : '') }), content;
    var head = h('div', { class: 'tx-head' }, [h('strong', { text: d.label }), b.hidden ? h('span', { class: 'pill', text: 'masqué' }) : null]);
    wrap.appendChild(head);
    if (d.dyn) {
      wrap.appendChild(h('p', { class: 'hint', text: 'Ce texte est composé automatiquement (prénoms, date…). Modifiez ces informations dans les sections correspondantes ; ici vous réglez seulement son apparence.' }));
    } else {
      content = UI.field({
        type: d.multi ? 'area' : 'text', label: 'Contenu', rows: d.multi ? 3 : 1, rtl: d.rtl, maxlength: 600,
        get: function () { var v = blk(id).t; return v == null ? (d.t || '') : v; }, set: function (v) { setProp(id, 't', v); }
      });
      if (d.protectedText) {
        var inp = content.control; inp.readOnly = true; inp.classList.add('ro');
        wrap.appendChild(UI.note('Texte du verset (Coran 30:21) fourni avec le modèle. Il est verrouillé pour éviter toute modification involontaire.'));
        wrap.appendChild(content);
        wrap.appendChild(h('div', { class: 'row' }, [
          UI.btn('Modifier quand même', function () { UI.confirm({ title: 'Modifier le verset ?', text: 'Le texte fourni est conforme à la demande. Ne le modifiez que si vous êtes certain(e) de la traduction que vous utilisez.', ok: 'Déverrouiller' }).then(function (y) { if (y) { inp.readOnly = false; inp.classList.remove('ro'); inp.focus(); } }); }, { sm: true }),
          UI.btn('Rétablir le texte fourni', function () { setProp(id, 't', d.t); inp.value = d.t; UI.toast('Texte du verset rétabli.', 'ok'); }, { sm: true, kind: 'ghost' })]));
      } else {
        wrap.appendChild(content);
        if (id === 'verse.arabic') wrap.appendChild(UI.note('Collez ici le texte arabe exact, copié depuis un Coran fiable (par exemple tanzil.net, sourate 30, verset 21). Le modèle ne le génère pas pour éviter toute erreur dans un texte sacré. Laissez vide pour ne pas afficher le bouton « verset en arabe ».', 'warn'));
        if (!d.protectedText && d.t != null && d.t !== '' && blk(id).t !== d.t && typeof blk(id).t === 'string')
          wrap.appendChild(UI.btn('Rétablir le texte d’origine', function () { setProp(id, 't', d.t); rerender(); }, { sm: true, kind: 'ghost' }));
      }
    }
    var st = h('details', { class: 'tx-det' }, [h('summary', { text: 'Police, taille, couleur…' }), styleEditor(d)]);
    wrap.appendChild(st);
    if (isCustom(id, d)) wrap.appendChild(UI.btn('Tout réinitialiser pour ce texte', function () { A.update(function (c) { c.texts[id] = U.clone(original(id, d)); }, ''); rerender(); }, { sm: true, kind: 'ghost' }));
    return wrap;
  }

  FP.registerPanel({
    id: 'texts', n: 2, title: 'Textes et typographies', section: 'hero',
    render: function (root) {
      root.appendChild(UI.head('Textes et typographies', 'Chaque texte du faire-part est modifiable : contenu, police, taille, graisse, italique, couleur, alignement, espacements. Les réglages de polices globales se trouvent dans « Thème et couleurs ».'));
      var q = h('input', { type: 'search', placeholder: 'Rechercher un texte (ex. « titre », « bouton », « lieu »)…', 'aria-label': 'Rechercher un texte' }), list = h('div', { class: 'tx-list' });
      root.appendChild(h('div', { class: 'fld' }, q));
      function draw() {
        var term = q.value.trim().toLowerCase(), groups = [], seen = {}; list.innerHTML = '';
        FP.textBlocks.forEach(function (d) { if (term && (d.label + ' ' + d.g + ' ' + d.id).toLowerCase().indexOf(term) < 0) return; if (!seen[d.g]) { seen[d.g] = []; groups.push(d.g); } seen[d.g].push(d); });
        if (!groups.length) list.appendChild(h('p', { class: 'empty', text: 'Aucun texte ne correspond.' }));
        groups.forEach(function (g, i) {
          var gr = UI.group(g, seen[g].map(function (d) { return block(d, draw); }), { open: !!term || g === 'Présentation', badge: seen[g].length + ' textes' });
          var pre = seen[g][0].id.split('.')[0];
          gr.addEventListener('toggle', function () { if (gr.open && SEC[pre]) FP.preview.scrollTo(SEC[pre]); });
          gr.addEventListener('focusin', function (e) { var t = e.target.closest('.tx'); if (t && SEC[pre] && pre !== 'intro') FP.preview.scrollTo(SEC[pre]); });
          list.appendChild(gr);
        });
      }
      q.addEventListener('input', draw); draw(); root.appendChild(list);
    }
  });
})();
