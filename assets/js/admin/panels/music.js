/* Panneau 5 — Musique de fond et animations */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, h = UI.h;
  FP.registerPanel({
    id: 'music', n: 5, title: 'Musique et animations', section: 'gallery',
    render: function (root) {
      root.appendChild(UI.head('Musique et animations', 'Ambiance sonore (jamais lancée automatiquement) et animations de la page.'));
      root.appendChild(UI.note('Pour respecter les navigateurs et vos invités, la musique ne démarre que <b>après un clic</b> : celui qui ouvre l’enveloppe, ou le bouton de lecture. Les morceaux fournis sont des créations de démonstration synthétiques : remplacez-les par un morceau dont vous détenez les droits.'));
      root.appendChild(UI.group('Musique d’ambiance', [
        UI.field({ type: 'toggle', label: 'Activer la musique', path: 'music.enabled' }),
        UI.mediaFile({ path: 'music.intro.src', titlePath: 'music.intro.title', kind: 'audio', label: 'Musique d’introduction (enveloppe)', optional: true }),
        UI.mediaFile({ path: 'music.main.src', titlePath: 'music.main.title', kind: 'audio', label: 'Musique de fond (page)', optional: true }),
        UI.field({ type: 'toggle', label: 'Lancer la musique quand l’invité ouvre l’enveloppe', path: 'music.startOnOpen', hint: 'Seulement après son clic. Désactivé : l’invité lance la musique avec le bouton.' }),
        UI.field({ type: 'range', label: 'Volume', path: 'music.volume', min: 0, max: 1, step: 0.05, fmt: function (x) { return Math.round(x * 100); }, unit: ' %' }),
        UI.field({ type: 'toggle', label: 'Lire en boucle', path: 'music.loop' }),
        UI.field({ type: 'toggle', label: 'Bouton musique flottant (coin de l’écran)', path: 'music.topButton' }),
        UI.field({ type: 'toggle', label: 'Lecteur « Ma musique d’ambiance » dans la page', path: 'music.strip' }),
        UI.field({ label: 'Libellé du lecteur', maxlength: 60, get: function () { return FP.text(A.cfg, 'music.label'); }, set: function (v) { A.update(function (c) { (c.texts['music.label'] = c.texts['music.label'] || FP.blankText(FP.textBlockById('music.label'))).t = v; }, 'tx:music.label:t'); } }),
        UI.mediaFile({ path: 'music.chime', kind: 'audio', label: 'Carillon d’ouverture (son bref)', optional: true })]));
      root.appendChild(UI.group('Animations', [
        UI.field({ type: 'toggle', label: 'Pétales qui tombent', path: 'anim.petals' }),
        UI.field({ type: 'range', label: 'Quantité de pétales', path: 'anim.density', min: 4, max: 80, step: 2 }),
        UI.field({ type: 'range', label: 'Vitesse de chute', path: 'anim.speed', min: 0.4, max: 2, step: 0.1, fmt: function (x) { return '×' + x.toFixed(1); } }),
        UI.field({ type: 'range', label: 'Taille des pétales', path: 'anim.size', min: 0.6, max: 1.8, step: 0.1, fmt: function (x) { return '×' + x.toFixed(1); } }),
        UI.field({ type: 'toggle', label: 'Étincelles dorées', path: 'anim.sparkles' }),
        UI.field({ type: 'toggle', label: 'Apparition progressive des éléments au défilement', path: 'anim.reveal' }),
        UI.field({ type: 'toggle', label: 'Alléger automatiquement sur les appareils modestes', path: 'anim.autoLowEnd', hint: 'Recommandé : réduit les animations lourdes sur les téléphones d’entrée de gamme.' })], { open: true }));
    }
  });
})();
