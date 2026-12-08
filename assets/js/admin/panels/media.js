/* Panneau 4 — Images et vidéos : emplacements d'images principaux, décors, médiathèque (photos / vidéos / musiques) */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, M = FP.media, h = UI.h, U = FP.util;
  var SHAPES = [['arch', 'Arche'], ['rect', 'Rectangle arrondi'], ['oval', 'Ovale'], ['circle', 'Cercle']];

  function library(kind, box) {
    box.innerHTML = '';
    var arr = M.list(kind), label = { image: 'photo', video: 'vidéo', audio: 'morceau' }[kind];
    box.appendChild(h('div', { class: 'row' }, [UI.btn('Ajouter ' + (kind === 'audio' ? 'un morceau' : kind === 'video' ? 'des vidéos' : 'des photos'), function () {
      UI.pickFiles(kind === 'image' ? 'image/*' : kind === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'audio/*', true).then(function (f) { if (!f.length) return; (kind === 'audio' ? UI.askRights() : Promise.resolve(true)).then(function (ok) { if (ok) UI.upload(kind, f).then(function () { library(kind, box); }); }); });
    }, { icon: 'upload', kind: 'primary', sm: true })]));
    if (!arr.length) { box.appendChild(h('p', { class: 'empty', text: 'Aucun fichier ajouté pour l’instant. Les modèles de démonstration restent disponibles dans les sélecteurs.' })); return; }
    var g = h('div', { class: 'lib-grid' }); box.appendChild(g);
    var refs = arr.map(function (m) { return m.sm ? 'idb:' + m.id + '.sm' : m.poster ? 'idb:' + m.id + '.poster' : null; }).filter(Boolean);
    M.ensure(refs).then(function () {
      arr.forEach(function (m) {
        var r = m.sm ? 'idb:' + m.id + '.sm' : m.poster ? 'idb:' + m.id + '.poster' : '', url = r ? M.url(r) : '', n = M.usage(m.id);
        g.appendChild(h('div', { class: 'lib-cell' }, [h('div', { class: 'lib-item static' }, [
          h('span', { class: 'lib-th' + (kind === 'audio' ? ' audio' : ''), style: url ? { 'background-image': 'url("' + url + '")' } : {} }, kind === 'audio' ? UI.icon('music') : (kind === 'video' && !url ? UI.icon('video') : null)),
          h('span', { class: 'lib-name', text: m.name }), h('small', { class: 'lib-meta', text: U.bytes(m.size) + (m.duration ? ' · ' + Math.round(m.duration) + ' s' : '') + (m.w ? ' · ' + m.w + '×' + m.h : '') + (n ? ' · utilisé ' + n + '×' : ' · non utilisé') })]),
          UI.btn('', function () { UI.confirm({ title: 'Supprimer ce ' + label + ' ?', text: n ? 'Il est utilisé ' + n + ' fois : ces emplacements seront vides.' : 'Il sera retiré de votre médiathèque.', ok: 'Supprimer', danger: true }).then(function (y) { if (y) M.remove(m.id).then(function () { library(kind, box); FP.A.emit('change', { path: '*' }); }); }); }, { icon: 'trash', title: 'Supprimer', cls: 'btn-ghost btn-sm lib-del' })]));
      });
    });
  }

  FP.registerPanel({
    id: 'media', n: 4, title: 'Images et vidéos', section: 'hero',
    render: function (root) {
      root.appendChild(UI.head('Images et vidéos', 'Remplacez les images de démonstration par vos photos, gérez vos fichiers et les décors. Pour la galerie, utilisez la section « Galerie et souvenirs ».'));
      root.appendChild(UI.group('Images principales', [
        UI.media({ base: 'sections.hero.photo', label: 'Photo du couple (présentation)', crop: true, aspect: '4/5', shapes: SHAPES }),
        UI.field({ type: 'toggle', label: 'Afficher une image à côté du verset', path: 'sections.verse.showImage' }),
        UI.media({ base: 'sections.verse.image', label: 'Image du verset', crop: true, aspect: '4/5', shapes: SHAPES }),
        UI.field({ type: 'select', label: 'Position de l’image du verset', path: 'sections.verse.layout', options: [['image-left', 'À gauche'], ['image-right', 'À droite']] }),
        UI.media({ path: 'intro.bg.image', label: 'Fond de l’enveloppe (vertical)', aspect: '3/4' }),
        UI.media({ path: 'meta.shareImage', label: 'Image de partage (WhatsApp, Facebook…)', aspect: '1200/630', hint: 'Vide : une image est composée automatiquement à la publication (prénoms + date).' })]));
      var decor = [['rosesA', 'Roses (coin bas-gauche)'], ['rosesB', 'Roses (coin haut-droit)'], ['lantern', 'Lanterne'], ['rings', 'Alliances'], ['quran', 'Livre sur pupitre']];
      root.appendChild(UI.group('Décors (illustrations)', decor.map(function (d) { return h('div', { class: 'dec' }, [UI.field({ type: 'toggle', label: d[1], path: 'decor.' + d[0] + '.enabled' }), UI.media({ path: 'decor.' + d[0] + '.src', label: d[1], lib: 'deco', aspect: '1/1', optional: false })]); }), { open: false, hint: 'Images à fond transparent (PNG) pour un meilleur rendu.' }));
      var tabs = UI.tabs([
        { id: 'image', label: 'Mes photos', render: function () { var b = h('div'); library('image', b); return b; } },
        { id: 'video', label: 'Mes vidéos', render: function () { var b = h('div'); library('video', b); return b; } },
        { id: 'audio', label: 'Mes musiques', render: function () { var b = h('div'); library('audio', b); return b; } }]);
      var usage = h('p', { class: 'hint' }); M.usageInfo().then(function (u) { if (u && u.usage != null) usage.textContent = 'Espace utilisé par vos fichiers sur cet appareil : ' + U.bytes(u.usage) + (u.quota ? ' sur ' + U.bytes(u.quota) + ' disponibles.' : '.'); });
      root.appendChild(UI.group('Ma médiathèque', [tabs, usage, UI.note('Vos fichiers sont conservés dans ce navigateur jusqu’à la publication, puis envoyés dans le dépôt GitHub du site. Pour garder une copie, utilisez « Exporter le site (ZIP) » dans les paramètres de publication.')]));
    }
  });
})();
