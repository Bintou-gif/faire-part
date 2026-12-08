/* Panneau 9 — Enveloppe d'ouverture (animation d'accueil) */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, h = UI.h;
  function txt(id, label) {
    return UI.field({ label: label, maxlength: 120, get: function () { return FP.text(A.cfg, id); }, set: function (v) { A.update(function (c) { (c.texts[id] = c.texts[id] || FP.blankText(FP.textBlockById(id))).t = v; }, 'tx:' + id + ':t'); } });
  }
  function clr(path, label) { return UI.field({ type: 'color', label: label, path: path, reset: false }); }

  FP.registerPanel({
    id: 'envelope', n: 9, title: 'Enveloppe d’ouverture', section: 'intro',
    render: function (root) {
      root.appendChild(UI.head('Enveloppe d’ouverture', 'L’animation d’accueil : l’invité clique, l’enveloppe s’ouvre, la carte d’invitation se révèle. Rien ne démarre sans son clic.'));
      root.appendChild(h('div', { class: 'row' }, [UI.btn('Rejouer l’ouverture dans l’aperçu', function () { FP.preview.scrollTo('intro'); }, { icon: 'play', kind: 'primary', sm: true })]));
      root.appendChild(UI.group('Général', [
        UI.field({ type: 'toggle', label: 'Afficher l’enveloppe avant la page', path: 'intro.enabled', hint: 'Désactivée : la page s’ouvre directement.' }),
        UI.field({ type: 'select', label: 'Style d’ouverture', path: 'intro.style', options: [['envelope', 'Enveloppe à cachet (rabat qui s’ouvre)'], ['gatefold', 'Portes à ruban (deux battants qui s’écartent)'], ['fade', 'Simple : la carte apparaît en fondu']], onChange: function () { FP.preview.scrollTo('intro'); } }),
        UI.field({ type: 'toggle', label: 'Proposer « Passer l’introduction »', path: 'intro.skipButton' }),
        UI.field({ type: 'toggle', label: 'Proposer l’option « Animations réduites »', path: 'intro.simpleOption', hint: 'Pour les appareils modestes ou les personnes sensibles au mouvement (les réglages du téléphone sont aussi respectés).' }),
        UI.field({ type: 'toggle', label: 'Petit carillon à l’ouverture', path: 'intro.chime' }),
        UI.field({ type: 'toggle', label: 'Faire tomber des pétales après l’ouverture', path: 'intro.petalsAfter' }),
        UI.field({ type: 'toggle', label: 'Décors (roses, lanterne) sur l’écran d’accueil', path: 'intro.decor' })]));
      root.appendChild(UI.group('Textes', [txt('intro.title', 'Titre'), txt('intro.subtitle', 'Sous-titre'), txt('intro.cta', 'Texte du bouton d’ouverture'), txt('intro.cardTop', 'Texte au sommet de la carte'), txt('intro.skip', 'Libellé « passer l’introduction »'), UI.note('Police, taille et couleur de ces textes : section « Textes et typographies ».')]));
      root.appendChild(UI.group('Fond d’écran', [
        UI.media({ path: 'intro.bg.image', label: 'Image de fond (téléphone, vertical)', aspect: '3/4', hint: 'Format portrait conseillé.' }),
        UI.media({ path: 'intro.bg.imageWide', label: 'Image de fond (ordinateur, horizontal)', aspect: '16/9' }),
        UI.field({ type: 'range', label: 'Voile sombre sur l’image', path: 'intro.bg.overlay', min: 0, max: 0.9, step: 0.05, fmt: function (x) { return Math.round(x * 100); }, unit: ' %' }),
        clr('intro.bg.color', 'Couleur de fond (si aucune image)')], { open: false }));
      root.appendChild(UI.group('Enveloppe à cachet', [
        h('div', { class: 'cgrid' }, [clr('intro.envelope.color', 'Papier (clair)'), clr('intro.envelope.color2', 'Papier (ombre)'), clr('intro.envelope.inner', 'Doublure intérieure'), clr('intro.envelope.border', 'Liseré et arabesques')]),
        h('div', { class: 'cgrid' }, [UI.field({ label: 'Texte du cachet', path: 'intro.seal.text', maxlength: 12, rtl: true, hint: 'Un mot court ou des initiales (ex. « N & F »).' }), clr('intro.seal.color', 'Cire du cachet'), clr('intro.seal.ring', 'Anneau du cachet'), clr('intro.seal.textColor', 'Couleur du texte')])], { open: false }));
      root.appendChild(UI.group('Portes à ruban', [h('div', { class: 'cgrid' }, [clr('intro.gatefold.color', 'Papier des battants'), clr('intro.gatefold.ribbon', 'Ruban')])], { open: false }));
      root.appendChild(UI.group('Carte d’invitation', [
        UI.field({ type: 'toggle', label: 'Montrer une photo sur la carte', path: 'intro.card.showPhoto' }),
        UI.media({ path: 'intro.card.photo', label: 'Photo de la carte', aspect: '4/5', hint: 'Laissez vide pour reprendre la photo de la section Présentation.' }),
        clr('intro.card.color', 'Couleur de la carte')], { open: false }));
    }
  });
})();
