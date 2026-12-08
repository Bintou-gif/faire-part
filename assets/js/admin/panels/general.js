/* Panneau 1 — Informations générales (mariés, titres, langue, sections affichées) */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, h = UI.h, U = FP.util;

  FP.registerPanel({
    id: 'general', n: 1, title: 'Informations générales', section: 'hero',
    render: function (root) {
      root.appendChild(UI.head('Informations générales', 'Les prénoms, noms et réglages de base qui servent partout dans le faire-part (enveloppe, présentation, message final, partage).'));

      var nbBox = h('p', { class: 'hint pub-state live', style: { padding: '8px 12px', borderRadius: '8px' } });
      function count() { var n = FP.couples(A.cfg).length; nbBox.textContent = n > 1 ? n + ' couples sont affichés : « ' + FP.namesText(A.cfg, ' · ') + ' ». Les textes d’origine passent automatiquement au pluriel (« Nos mariages »).' : 'Un seul couple est affiché. Ajoutez des prénoms dans « Couple 2 » ou « Couple 3 » pour présenter plusieurs mariages le même jour, au même endroit.'; }
      count();
      root.appendChild(h('div', {}, [nbBox]));

      root.appendChild(UI.group('Couple 1', [
        h('div', { class: 'row' }, [
          UI.field({ label: 'Prénom du marié', path: 'couple.groom.first', maxlength: 40, autocomplete: 'off', onChange: count }),
          UI.field({ label: 'Nom de famille du marié', path: 'couple.groom.last', maxlength: 40 })]),
        h('div', { class: 'row' }, [
          UI.field({ label: 'Prénom de la mariée', path: 'couple.bride.first', maxlength: 40, onChange: count }),
          UI.field({ label: 'Nom de famille de la mariée', path: 'couple.bride.last', maxlength: 40 })])
      ]));
      [1, 2].forEach(function (n) {
        var p = 'couple.extra.' + (n - 1) + '.', ex = FP.defaults.site().couple.extra[n - 1], isEx = function () { var c = A.get('couple.extra.' + (n - 1)) || {}; return c.groom && c.bride && c.groom.first === ex.groom.first && c.bride.first === ex.bride.first && c.groom.last === ex.groom.last && c.bride.last === ex.bride.last; };
        var demo = h('div', { class: 'note warn' }, [h('span', { text: 'Ce sont des prénoms d’exemple : remplacez-les par les vrais prénoms de ce couple (ou videz les prénoms pour ne pas afficher ce couple).' })]);
        var upd = function () { demo.style.display = isEx() ? '' : 'none'; count(); }; demo.style.display = isEx() ? '' : 'none';
        root.appendChild(UI.group('Couple ' + (n + 1) + (n === 2 ? ' (facultatif)' : ''), [
          UI.field({ type: 'toggle', label: 'Afficher ce couple', path: p + 'enabled', onChange: upd, hint: 'Un couple sans prénom n’est jamais affiché.' }),
          demo,
          h('div', { class: 'row' }, [
            UI.field({ label: 'Prénom du marié', path: p + 'groom.first', maxlength: 40, onChange: upd }),
            UI.field({ label: 'Nom de famille du marié', path: p + 'groom.last', maxlength: 40, onChange: upd })]),
          h('div', { class: 'row' }, [
            UI.field({ label: 'Prénom de la mariée', path: p + 'bride.first', maxlength: 40, onChange: upd }),
            UI.field({ label: 'Nom de famille de la mariée', path: p + 'bride.last', maxlength: 40, onChange: upd })])
        ], { open: n === 1 || FP.couples(A.cfg).length > 2 }));
      });
      root.appendChild(UI.group('Affichage des prénoms', [
        h('div', { class: 'row' }, [
          UI.field({ label: 'Symbole entre les prénoms', path: 'couple.separator', maxlength: 8, hint: 'Par exemple « & », « et » ou « ♥ ».' }),
          UI.field({ type: 'select', label: 'Disposition des prénoms', path: 'couple.layout', options: [['inline', 'Sur une seule ligne'], ['stacked', 'L’un au-dessus de l’autre']] })]),
        UI.field({ type: 'toggle', label: 'Afficher la mariée en premier', path: 'couple.brideFirst', hint: 'Vaut pour tous les couples.' })
      ], { open: false }));

      root.appendChild(UI.group('Présentation (haut de page)', [
        UI.field({ type: 'select', label: 'Disposition de la photo', path: 'sections.hero.layout', options: [['photo-left', 'Photo à gauche'], ['photo-right', 'Photo à droite'], ['photo-top', 'Photo au-dessus du texte'], ['photo-bg', 'Photo en arrière-plan']] }),
        h('div', { class: 'row' }, [UI.field({ type: 'toggle', label: 'Afficher la date', path: 'sections.hero.showDate' }), UI.field({ type: 'toggle', label: 'Afficher l’heure', path: 'sections.hero.showTime' })]),
        UI.field({ type: 'toggle', label: 'Afficher les ornements et les roses', path: 'sections.hero.showOrnament' }),
        UI.media({ base: 'sections.hero.photo', label: 'Photo du couple', crop: true, aspect: '4/5', shapes: [['arch', 'Arche'], ['rect', 'Rectangle arrondi'], ['oval', 'Ovale'], ['circle', 'Cercle']], hint: 'Glissez l’image pour choisir le cadrage.' })
      ]));

      root.appendChild(UI.group('Titre et langue de la page', [
        UI.field({ label: 'Titre de l’onglet du navigateur', path: 'meta.pageTitle', maxlength: 90, placeholder: FP.meta(A.cfg).pageTitle, hint: 'Laissez vide : le titre se met à jour tout seul avec les prénoms. Visible dans l’onglet et dans l’historique du navigateur.' }),
        UI.field({ type: 'select', label: 'Langue de la page', path: 'meta.lang', options: [['fr', 'Français'], ['en', 'English'], ['ar', 'العربية']], hint: 'Indique la langue aux navigateurs et lecteurs d’écran. Les textes restent ceux que vous écrivez.' }),
        UI.field({ type: 'toggle', label: 'Afficher la mention « Image de démonstration » sur les images d’exemple', path: 'meta.showDemoBadges', hint: 'Les badges disparaissent d’eux-mêmes dès que vous remplacez une image.' }),
        UI.field({ type: 'toggle', label: 'Petit lien discret vers l’administration en bas de page', path: 'meta.adminLink', hint: 'Désactivez-le si vous préférez retenir l’adresse /admin/ par cœur.' })
      ], { open: false }));

      root.appendChild(UI.note('Vous pouvez aussi modifier la date, le lieu, les textes, les couleurs et les images depuis les autres sections du menu.'));
    }
  });
})();
