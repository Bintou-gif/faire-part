/* Panneau 8 — Galerie « Nos souvenirs » : photos et vidéos, ordre par glisser-déposer, légendes, couverture, mise en page, défilement. */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, M = FP.media, h = UI.h, U = FP.util;
  var P = 'sections.gallery.';
  function items() { return A.cfg.sections.gallery.items; }
  function thumb(it) { var r = it.type === 'video' ? it.poster : (it.srcSm || it.src); return r ? M.display(r) : ''; }
  function refsOf(arr) { var r = []; arr.forEach(function (it) { [it.src, it.srcSm, it.poster].forEach(function (x) { if (/^idb:/.test(x || '')) r.push(x); }); }); return r; }

  function addMany(files, done) {
    var p = Promise.resolve(), added = 0;
    files.forEach(function (f, i) {
      p = p.then(function () {
        UI.toast('Traitement de ' + f.name + (files.length > 1 ? ' (' + (i + 1) + '/' + files.length + ')' : '') + '…');
        var isV = /^video\//.test(f.type), job = isV ? M.addVideo(f) : M.addImage(f);
        return job.then(function (r) {
          var it = isV ? { id: U.uid('g'), type: 'video', src: r.src, poster: r.poster || '', caption: '', alt: '' } : { id: U.uid('g'), type: 'image', src: r.src, srcSm: r.srcSm, alt: '', caption: '' };
          A.update(function (c) { c.sections.gallery.items.push(it); }, ''); added++;
        }).catch(function (e) { UI.toast(f.name + ' : ' + e.message, 'err'); });
      });
    });
    return p.then(function () { if (added) UI.toast(added + (added > 1 ? ' éléments ajoutés' : ' élément ajouté') + ' à la galerie.', 'ok'); done(); });
  }

  FP.registerPanel({
    id: 'gallery', n: 8, title: 'Galerie et souvenirs', section: 'gallery',
    render: function (root) {
      root.appendChild(UI.head('Galerie « Nos souvenirs »', 'Un carrousel horizontal de photos et de vidéos. Glissez-déposez vos fichiers, réordonnez-les, ajoutez des légendes.'));
      var list = h('div', { class: 'items gal-list' }), stats = h('p', { class: 'hint' }), drop = h('div', { class: 'dz', tabindex: '0', role: 'button', 'aria-label': 'Ajouter des photos ou des vidéos' });
      function counts() { var a = items(), v = a.filter(function (x) { return x.type === 'video'; }).length; stats.textContent = (a.length - v) + ' photo' + (a.length - v > 1 ? 's' : '') + ' · ' + v + ' vidéo' + (v > 1 ? 's' : '') + (a.length > 40 ? ' — beaucoup d’éléments : la page peut devenir lourde pour vos invités.' : ''); }
      function draw() {
        list.innerHTML = ''; var arr = items(), cover = A.cfg.sections.gallery.cover; counts();
        if (!arr.length) list.appendChild(h('p', { class: 'empty', text: 'La galerie est vide. Ajoutez des photos ou des vidéos ci-dessus.' }));
        arr.forEach(function (it, i) {
          var url = thumb(it), isC = cover === it.id, base = P + 'items.' + i + '.';
          var th = h('div', { class: 'gal-th' + (url ? '' : ' empty'), style: url ? { 'background-image': 'url("' + url + '")' } : {} }, [it.type === 'video' ? h('span', { class: 'gal-play' }, UI.icon('play')) : null, isC ? h('span', { class: 'gal-cover', title: 'Couverture (affichée en premier)' }, UI.icon('star')) : null, it.demo ? h('em', { class: 'lib-tag', text: 'démo' }) : null]);
          var row = h('div', { class: 'item gal-item', 'data-i': i }, [
            h('span', { class: 'grip', title: 'Glisser pour réordonner' }, UI.icon('grip')), th,
            h('div', { class: 'item-main' }, [
              UI.field({ label: 'Légende', path: base + 'caption', maxlength: 120, cls: 'tight' }),
              it.type === 'image' ? UI.field({ label: 'Description (accessibilité)', path: base + 'alt', maxlength: 200, cls: 'tight' }) : null]),
            h('div', { class: 'item-ctl col' }, [
              UI.btn('', function () { if (i > 0) { A.update(function (c) { UI.move(c.sections.gallery.items, i, i - 1); }, ''); draw(); } }, { icon: 'up', title: 'Monter', sm: true, cls: 'btn-ghost', disabled: i === 0 }),
              UI.btn('', function () { if (i < arr.length - 1) { A.update(function (c) { UI.move(c.sections.gallery.items, i, i + 1); }, ''); draw(); } }, { icon: 'down', title: 'Descendre', sm: true, cls: 'btn-ghost', disabled: i === arr.length - 1 }),
              UI.btn('', function () { A.set(P + 'cover', isC ? '' : it.id); draw(); }, { icon: 'star', title: isC ? 'Retirer la couverture' : 'Définir comme couverture (affichée en premier)', sm: true, cls: isC ? '' : 'btn-ghost', kind: isC ? 'primary' : '' }),
              UI.btn('', function () { UI.library(it.type, function (n) { A.update(function (c) { var t = c.sections.gallery.items[i]; t.src = n.src; if (it.type === 'image') t.srcSm = n.srcSm || n.src; else t.poster = n.poster || ''; t.demo = !!n.demo; }, ''); draw(); }, { title: 'Remplacer ' + (it.type === 'video' ? 'la vidéo' : 'l’image') }); }, { icon: 'upload', title: 'Remplacer le fichier', sm: true, cls: 'btn-ghost' }),
              UI.btn('', function () { A.update(function (c) { var g = c.sections.gallery; var rm = g.items.splice(i, 1)[0]; if (g.cover === rm.id) g.cover = ''; }, ''); UI.toast('Élément supprimé. Le bouton « Annuler » de la barre le rétablit.'); draw(); }, { icon: 'trash', title: 'Supprimer de la galerie', sm: true, cls: 'btn-ghost' })])]);
          list.appendChild(row);
        });
        var miss = refsOf(arr).filter(function (r) { return !M.url(r); }); if (miss.length) M.ensure(miss).then(function () { UI.$$('.gal-th', list).forEach(function (el, k) { var u = thumb(arr[k]); if (u) { el.style.backgroundImage = 'url("' + u + '")'; el.classList.remove('empty'); } }); });
      }
      UI.sortable(list, function (f, t) { A.update(function (c) { UI.move(c.sections.gallery.items, f, t); }, ''); draw(); });

      drop.appendChild(h('div', { class: 'dz-in' }, [UI.icon('upload'), h('strong', { text: 'Glissez vos photos et vidéos ici' }), h('small', { text: 'ou cliquez pour parcourir — JPG, PNG, WebP, MP4, WebM' })]));
      function pick() { UI.pickFiles('image/*,video/mp4,video/webm,video/quicktime', true).then(function (f) { if (f.length) addMany(f, draw); }); }
      drop.addEventListener('click', pick); drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      UI.dropzone(drop, function (f) { addMany(f, draw); }, /^(image|video)\//);

      root.appendChild(UI.group('Ajouter', [drop, h('div', { class: 'row' }, [
        UI.btn('Choisir dans ma médiathèque / les modèles (photo)', function () { UI.library('image', function (n) { A.update(function (c) { c.sections.gallery.items.push({ id: U.uid('g'), type: 'image', src: n.src, srcSm: n.srcSm || n.src, alt: '', caption: '', demo: !!n.demo }); }, ''); draw(); }, { autoPick: true }); }, { sm: true, icon: 'image' }),
        UI.btn('Choisir une vidéo', function () { UI.library('video', function (n) { A.update(function (c) { c.sections.gallery.items.push({ id: U.uid('g'), type: 'video', src: n.src, poster: n.poster || '', caption: '', alt: '', demo: !!n.demo }); }, ''); draw(); }, { autoPick: true }); }, { sm: true, icon: 'video' })]),
        UI.note('Les images sont réduites automatiquement. Vidéos : MP4 conseillé, ' + U.bytes(M.LIM.video) + ' maximum chacune ; préférez des clips courts (une vidéo lourde ralentit la page).')]));
      root.appendChild(UI.group('Réglages d’affichage', [
        UI.field({ type: 'toggle', label: 'Afficher la section « Nos souvenirs »', path: P + 'enabled' }),
        UI.field({ type: 'select', label: 'Mise en page', path: P + 'layout', options: [['carousel', 'Carrousel horizontal (cartes)'], ['focus', 'Carrousel avec image centrale en avant'], ['mosaic', 'Mosaïque (grille)']] }),
        UI.field({ type: 'range', label: 'Défilement automatique', path: P + 'autoplay', min: 0, max: 15, step: 1, fmt: function (x) { return x === 0 ? 'Désactivé' : x + ' s'; }, hint: 'Temps entre deux images. Le défilement s’arrête dès que l’invité touche le carrousel ou ouvre une image.' }),
        UI.field({ type: 'toggle', label: 'Afficher les légendes', path: P + 'showCaptions' })]));
      root.appendChild(UI.group('Contenu de la galerie', [stats, list], { hint: 'Faites glisser la poignée ⋮⋮ pour changer l’ordre. L’étoile place un élément en première position (couverture).' }));
      draw();
    }
  });
})();
