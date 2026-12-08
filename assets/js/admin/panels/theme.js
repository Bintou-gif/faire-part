/* Panneau 3 — Thème, couleurs, polices, formes et mise en page (ordre / activation / fonds des sections). */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, h = UI.h, U = FP.util;
  var SECNAMES = { hero: 'Présentation', verse: 'Verset', countdown: 'Compte à rebours', place: 'Lieu', gallery: 'Nos souvenirs', rsvp: 'Confirmation de présence', thanks: 'Message final' };
  var ROLES = [['display', 'Grands titres (script / calligraphie)'], ['heading', 'Sous-titres'], ['body', 'Texte courant'], ['arabic', 'Texte arabe']];
  var ACCENTS = [['Or classique', '#d4af5a'], ['Or rose', '#c98f7c'], ['Argent', '#aeb4bd'], ['Bronze', '#b07a3f'], ['Émeraude', '#1f8a63'], ['Bordeaux', '#8b2635'], ['Saphir', '#2e5aa8'], ['Rose poudré', '#d89aa8']];
  var COLS = [['bg', 'Fond'], ['bg2', 'Fond (dégradé)'], ['text', 'Texte'], ['muted', 'Texte discret'], ['title', 'Titres']];
  var OTH = [['accent', 'Accent'], ['accent2', 'Accent secondaire'], ['border', 'Cadres et filets'], ['button', 'Boutons'], ['buttonText', 'Texte des boutons'], ['ornament', 'Ornements'], ['glow', 'Lueur / étincelles'], ['seal', 'Cachet']];

  function theme() { return FP.resolveTheme(A.cfg); }
  function hasOverrides() { var o = A.cfg.theme.overrides; return o && Object.keys(o).length > 0; }

  function themesTab(rerender) {
    var grid = h('div', { class: 'theme-grid' });
    FP.themes.forEach(function (t) {
      var c = t.colors, b = h('button', { type: 'button', class: 'theme-card', 'aria-pressed': String(A.cfg.theme.id === t.id), on: { click: function () {
        function apply() { A.update(function (cfg) { cfg.theme.id = t.id; cfg.theme.overrides = {}; }, ''); rerender(); }
        if (A.cfg.theme.id !== t.id && hasOverrides()) UI.confirm({ title: 'Changer de thème ?', text: 'Vos couleurs, polices et formes personnalisées seront remplacées par celles du thème « ' + t.name + ' ». Vous pourrez revenir en arrière avec le bouton Annuler.', ok: 'Appliquer ce thème' }).then(function (y) { if (y) apply(); });
        else apply();
      } } }, [
        h('div', { class: 'theme-sw' }, [c.primary.bg, c.primary.bg2, c.alt.bg, c.accent, c.button, c.primary.title].map(function (x) { return h('i', { style: { background: x } }); })),
        h('strong', { text: t.name }), h('small', { text: t.desc })]);
      grid.appendChild(b);
    });
    return h('div', {}, [h('p', { class: 'lead', text: 'Choisissez l’ambiance générale ; vous pourrez ensuite ajuster chaque couleur et chaque police.' }), grid,
      hasOverrides() ? UI.btn('Rétablir tous les réglages du thème', function () { A.update(function (c) { c.theme.overrides = {}; }, ''); rerender(); }, { kind: 'ghost', sm: true, icon: 'refresh' }) : null]);
  }

  function colorsTab(rerender) {
    var root = h('div', {});
    var pal = h('div', { class: 'pal', role: 'group', 'aria-label': 'Couleurs d’accent rapides' });
    ACCENTS.forEach(function (a) {
      pal.appendChild(h('button', { type: 'button', title: a[0], 'aria-label': 'Accent ' + a[0], style: { background: a[1] }, on: { click: function () {
        var dark = U.contrast(a[1], '#1a1407') >= U.contrast(a[1], '#ffffff');
        A.update(function (c) { var o = c.theme.overrides; o.colors = o.colors || {}; var k = o.colors; k.accent = a[1]; k.border = a[1]; k.ornament = a[1]; k.button = a[1]; k.buttonText = dark ? '#1a1407' : '#ffffff'; k.glow = a[1]; }, 'accent'); rerender();
      } } }));
    });
    root.appendChild(h('p', { class: 'hint', text: 'Accent rapide : applique la couleur aux boutons, ornements et cadres.' })); root.appendChild(pal);
    ['primary', 'alt'].forEach(function (k) {
      var kids = COLS.map(function (cc) {
        var path = 'theme.overrides.colors.' + k + '.' + cc[0];
        return UI.field({ type: 'color', label: cc[1], path: path, def: function () { return theme().colors[k][cc[0]]; } });
      });
      root.appendChild(UI.group(k === 'primary' ? 'Sections sombres / principales' : 'Sections claires / alternées', h('div', { class: 'cgrid' }, kids), { open: k === 'primary', hint: k === 'primary' ? 'Présentation, compte à rebours, galerie, message final (selon le thème).' : 'Verset et confirmation de présence (selon le thème).' }));
    });
    root.appendChild(UI.group('Accents, boutons et ornements', h('div', { class: 'cgrid' }, OTH.map(function (cc) { return UI.field({ type: 'color', label: cc[1], path: 'theme.overrides.colors.' + cc[0], def: function () { return theme().colors[cc[0]]; } }); })), { open: false }));
    var pet = h('div', { class: 'cgrid' }); [0, 1, 2].forEach(function (i) {
      pet.appendChild(UI.field({ type: 'color', label: 'Pétale ' + (i + 1), reset: false,
        get: function () { return theme().colors.petals[i]; },
        set: function (v) { A.update(function (c) { var o = c.theme.overrides; o.colors = o.colors || {}; var arr = (o.colors.petals || FP.themeById(c.theme.id).colors.petals).slice(); arr[i] = v; o.colors.petals = arr; }, 'petal' + i); } }));
    });
    root.appendChild(UI.group('Couleurs des pétales qui tombent', pet, { open: false }));
    root.appendChild(UI.btn('Rétablir les couleurs du thème', function () { A.update(function (c) { delete c.theme.overrides.colors; }, ''); rerender(); }, { kind: 'ghost', sm: true, icon: 'refresh' }));
    return root;
  }

  function fontsTab(rerender) {
    var root = h('div', {});
    ROLES.forEach(function (r) {
      root.appendChild(UI.fontSelect({ label: r[1], inherit: false, roles: false, arabicOnly: r[0] === 'arabic', sample: r[0] === 'arabic' ? 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ' : (r[0] === 'display' ? 'Nouhoum & Fatoumata' : 'Avec la bénédiction de nos familles, nous vous invitons…'),
        get: function () { return theme().fonts[r[0]]; }, set: function (v) { A.set('theme.overrides.fonts.' + r[0], v); } }));
    });
    root.appendChild(UI.note('Les polices viennent de Google Fonts : elles se chargent automatiquement chez vos invités (connexion internet requise). Si une police ne peut pas se charger, une police élégante de secours est utilisée.'));
    root.appendChild(UI.group('Formes', [
      UI.field({ type: 'seg', label: 'Boutons', options: [['2', 'Carrés'], ['14', 'Arrondis'], ['999', 'Pilule']], get: function () { var v = theme().shape.btnRadius; return v >= 100 ? '999' : v >= 8 ? '14' : '2'; }, set: function (v) { A.set('theme.overrides.shape.btnRadius', parseInt(v, 10)); } }),
      UI.field({ type: 'range', label: 'Arrondi des cartes et cadres', min: 0, max: 40, step: 1, unit: ' px', get: function () { return theme().shape.cardRadius; }, set: function (v) { A.set('theme.overrides.shape.cardRadius', v, { key: 'card-r' }); } }),
      UI.field({ type: 'range', label: 'Épaisseur des filets', min: 0, max: 4, step: 1, unit: ' px', get: function () { return theme().shape.borderW; }, set: function (v) { A.set('theme.overrides.shape.borderW', v, { key: 'border-w' }); } })]));
    root.appendChild(UI.group('Motifs et ornements', [
      UI.field({ type: 'select', label: 'Motif discret en arrière-plan', options: [['none', 'Aucun'], ['star8', 'Étoiles géométriques'], ['floral', 'Fleurs'], ['kente', 'Motif africain'], ['dots', 'Points'], ['deco', 'Art déco']], get: function () { return theme().pattern.kind || 'none'; }, set: function (v) { A.set('theme.overrides.pattern.kind', v); } }),
      UI.field({ type: 'range', label: 'Intensité du motif', min: 0, max: 0.3, step: 0.01, get: function () { return theme().pattern.opacity; }, set: function (v) { A.set('theme.overrides.pattern.opacity', v, { key: 'pat-o' }); }, fmt: function (x) { return Math.round(x * 100); }, unit: ' %' }),
      UI.field({ type: 'select', label: 'Style du séparateur ornemental', options: [['islamic', 'Étoile géométrique'], ['floral', 'Fleur'], ['artdeco', 'Art déco'], ['africain', 'Zigzag africain'], ['minimal', 'Minimal (point)']], get: function () { return theme().ornament; }, set: function (v) { A.set('theme.overrides.ornament', v); } })], { open: false }));
    return root;
  }

  /* ------------------------------------------------------------ mise en page */
  function sectionCard(id, i, total, rerender) {
    var s = A.cfg.sections[id], locked = id === 'verse' && s.alwaysVisible;
    var card = h('div', { class: 'item sec-item' + (s.enabled || locked ? '' : ' off'), 'data-i': i });
    var top = h('div', { class: 'sec-top' }, [
      h('span', { class: 'grip', title: 'Glisser pour changer l’ordre', 'aria-hidden': 'true' }, UI.icon('grip')),
      h('strong', { class: 'item-main', text: (i + 1) + '. ' + SECNAMES[id] }),
      h('label', { class: 'mini-sw', title: locked ? 'Le verset reste affiché' : 'Afficher cette section' }, [h('input', { type: 'checkbox', checked: s.enabled || locked, disabled: locked, 'aria-label': 'Afficher ' + SECNAMES[id], on: { change: function (e) { A.set('sections.' + id + '.enabled', e.target.checked); rerender(); } } }), h('span', { text: locked ? 'Toujours' : (s.enabled ? 'Visible' : 'Masquée') })]),
      h('span', { class: 'item-ctl' }, [UI.btn('', function () { if (i > 0) { A.update(function (c) { UI.move(c.order, i, i - 1); }, ''); rerender(); } }, { icon: 'up', title: 'Monter', sm: true, cls: 'btn-ghost', disabled: i === 0 }),
        UI.btn('', function () { if (i < total - 1) { A.update(function (c) { UI.move(c.order, i, i + 1); }, ''); rerender(); } }, { icon: 'down', title: 'Descendre', sm: true, cls: 'btn-ghost', disabled: i === total - 1 })])]);
    var b = 'sections.' + id + '.bg.';
    var det = h('details', { class: 'sec-det' }, [h('summary', { text: 'Fond et espacements' }), h('div', { class: 'sec-body' }, [
      id === 'verse' ? UI.field({ type: 'toggle', label: 'Toujours afficher le verset', path: 'sections.verse.alwaysVisible', hint: 'Recommandé : le verset reste visible même si la section est décochée.', onChange: function () { rerender(); } }) : null,
      UI.field({ type: 'seg', label: 'Ambiance', path: 'sections.' + id + '.tone', options: [['primary', 'Principale'], ['alt', 'Alternée']] }),
      UI.field({ type: 'seg', label: 'Type de fond', path: b + 'kind', options: [['tone', 'Couleurs du thème'], ['color', 'Couleur unie'], ['gradient', 'Dégradé'], ['image', 'Image']], onChange: function () { drawBg(); } }),
      h('div', { class: 'bgbox' }),
      h('div', { class: 'row' }, [UI.field({ type: 'range', label: 'Espace en haut', min: 0, max: 200, step: 4, unit: ' px', path: 'sections.' + id + '.padTop' }), UI.field({ type: 'range', label: 'Espace en bas', min: 0, max: 200, step: 4, unit: ' px', path: 'sections.' + id + '.padBottom' })]),
      UI.field({ type: 'toggle', label: 'Afficher le motif discret', path: b + 'pattern', def: true })])]);
    var bgbox = UI.$('.bgbox', det);
    function drawBg() {
      var k = A.get(b + 'kind') || 'tone'; bgbox.innerHTML = '';
      if (k === 'color' || k === 'gradient') bgbox.appendChild(h('div', { class: 'row' }, [UI.field({ type: 'color', label: k === 'color' ? 'Couleur' : 'Couleur de départ', path: b + 'color', def: '#0b3326', reset: false }), k === 'gradient' ? UI.field({ type: 'color', label: 'Couleur d’arrivée', path: b + 'color2', def: '#04180f', reset: false }) : null]));
      if (k === 'gradient') bgbox.appendChild(UI.field({ type: 'range', label: 'Angle', min: 0, max: 360, step: 5, unit: '°', path: b + 'angle' }));
      if (k === 'tone') bgbox.appendChild(UI.field({ type: 'range', label: 'Angle du dégradé', min: 0, max: 360, step: 5, unit: '°', path: b + 'angle' }));
      if (k === 'image') { bgbox.appendChild(UI.media({ base: b + 'image', label: 'Image de fond', crop: true, aspect: '16/9', alt: false })); bgbox.appendChild(UI.field({ type: 'range', label: 'Voile de couleur par-dessus l’image', min: 0, max: 0.95, step: 0.05, path: b + 'overlay', fmt: function (x) { return Math.round(x * 100); }, unit: ' %', hint: 'Augmentez-le pour garder le texte lisible.' })); }
    }
    drawBg(); card.appendChild(top); card.appendChild(det); return card;
  }
  function layoutTab(rerender) {
    var list = h('div', { class: 'items' }), ord = A.cfg.order;
    ord.forEach(function (id, i) { list.appendChild(sectionCard(id, i, ord.length, rerender)); });
    UI.sortable(list, function (f, t) { A.update(function (c) { UI.move(c.order, f, t); }, ''); rerender(); });
    return h('div', {}, [h('p', { class: 'lead', text: 'La page est une seule longue page verticale. Faites glisser les sections (ou utilisez les flèches) pour changer leur ordre, et décochez celles que vous ne voulez pas afficher.' }), list,
      UI.note('L’animation d’enveloppe qui s’ouvre avant la page se règle dans « Enveloppe d’ouverture ».')]);
  }

  FP.registerPanel({
    id: 'theme', n: 3, title: 'Thème et couleurs', section: 'hero',
    render: function (root) {
      root.appendChild(UI.head('Thème, couleurs et mise en page', 'Ambiance générale, palette, polices, formes, ordre des sections et fonds.'));
      var start = (FP.ui._themeTab || 'themes'), box = h('div');
      function rerender() { var y = root.parentNode ? root.parentNode.scrollTop : 0; box.innerHTML = ''; box.appendChild(build()); if (root.parentNode) root.parentNode.scrollTop = y; }
      function build() {
        return UI.tabs([{ id: 'themes', label: 'Thèmes', render: function () { return themesTab(rerender); } }, { id: 'colors', label: 'Couleurs', render: function () { return colorsTab(rerender); } }, { id: 'fonts', label: 'Polices et formes', render: function () { return fontsTab(rerender); } }, { id: 'layout', label: 'Mise en page', render: function () { return layoutTab(rerender); } }], { start: FP.ui._themeTab || 'themes', onTab: function (t) { FP.ui._themeTab = t; } });
      }
      box.appendChild(build()); root.appendChild(box);
    }
  });
})();
