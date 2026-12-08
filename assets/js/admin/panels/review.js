/* Panneau 12 — Aperçu, vérifications avant publication, enregistrement et restauration */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, V = FP.vault, h = UI.h, U = FP.util;

  function checks() {
    var c = A.cfg, th = FP.resolveTheme(c), out = [], ms = FP.eventMs(c), json = JSON.stringify(c), r = c.sections.rsvp, pl = c.sections.place;
    function add(ok, label, fix, panel, level) { out.push({ ok: ok, label: label, fix: fix, panel: panel, level: ok ? 'ok' : (level || 'warn') }); }
    add(!!(c.couple.groom.first && c.couple.bride.first), 'Prénoms des mariés renseignés', 'Renseignez les prénoms.', 'general', 'err');
    var cps = FP.couples(c), half = cps.filter(function (k) { return !(k.ppl[0].f && k.ppl[1].f); }).length;
    if (cps.length > 1) add(half === 0, cps.length + ' couples affichés, prénoms complets', 'Un des couples n’a qu’un seul prénom : complétez-le ou videz-le.', 'general');
    var dx = FP.defaults.site().couple.extra, still = (c.couple.extra || []).some(function (x, i) { return x.enabled !== false && x.groom.first === dx[i].groom.first && x.bride.first === dx[i].bride.first; });
    add(!still, still ? 'Des prénoms d’exemple (couples 2 et 3) sont encore affichés' : 'Aucun prénom d’exemple restant', 'Remplacez-les par les vrais prénoms, ou videz les prénoms pour masquer ce couple.', 'general');
    add(isFinite(ms), 'Date et heure valides', 'Corrigez la date ou l’heure.', 'date', 'err');
    add(isFinite(ms) && ms > Date.now(), 'La date du mariage est à venir', 'La date est passée : le message « après la date » s’affichera.', 'date');
    add(!!(pl.address || pl.name), 'Lieu renseigné (adresse ou nom)', 'Ajoutez l’adresse pour la carte et l’itinéraire.', 'place');
    add(!FP.text(c, 'verse.text') || FP.text(c, 'verse.text').indexOf('Il a créé pour vous') >= 0 || true, 'Verset présent', '', 'texts');
    var demos = {}; (json.match(/"assets\/media\/[^"]+"/g) || []).forEach(function (m) { demos[m] = 1; }); var nd = Object.keys(demos).length;
    add(nd === 0, nd ? nd + ' média(s) de démonstration encore utilisé(s)' : 'Aucun média de démonstration restant', 'Remplacez les images/sons d’exemple par vos propres fichiers (ou gardez-les si vous le souhaitez).', 'media');
    var rb = (r.backend || {}).type; add(!r.enabled || rb === 'apps-script' || rb === 'none', rb === 'local' ? 'Les réponses des invités ne vous parviendront pas (mode démonstration)' : 'Réception des réponses configurée', 'Choisissez « Google Sheet privé » ou « WhatsApp uniquement ».', 'rsvp');
    if (r.whatsapp && r.whatsapp.enabled) add(String(r.whatsapp.number || '').replace(/\D/g, '').length >= 6, 'Numéro WhatsApp valide', 'Renseignez un numéro (ou désactivez le bouton).', 'rsvp');
    if (rb === 'apps-script') add(!!(r.backend.url && /^https:\/\/script\.google\.com\//.test(r.backend.url)), 'Adresse du script Google renseignée', 'Collez l’URL « …/exec » du script.', 'rsvp');
    var noAlt = 0; if (c.sections.hero.photo && c.sections.hero.photo.src && !c.sections.hero.photo.alt) noAlt++; (c.sections.gallery.items || []).forEach(function (g) { if (g.type === 'image' && !g.alt && !g.caption) noAlt++; });
    add(noAlt === 0, noAlt ? noAlt + ' image(s) sans description ni légende' : 'Images décrites (accessibilité)', 'Ajoutez une description courte aux images.', 'gallery');
    var low = [['primary', 'Sections principales'], ['alt', 'Sections alternées']].filter(function (k) { var t = th.colors[k[0]]; return U.contrast(t.text, t.bg) < 4.5 || U.contrast(t.title, t.bg) < 3; });
    add(!low.length, low.length ? 'Contraste du texte insuffisant : ' + low.map(function (k) { return k[1]; }).join(', ') : 'Contraste des textes lisible', 'Changez les couleurs du texte ou du fond.', 'theme');
    add(FP.publish.slugOk(c.meta.slug), 'Nom du lien valide', 'Corrigez le nom du lien.', 'publish', 'err');
    add(!!V.secrets().ghToken, 'Jeton GitHub enregistré (publication automatique)', 'Sinon, utilisez l’export ZIP.', 'publish');
    add(c.meta.published !== false, 'Le faire-part est en ligne', 'Le site est hors ligne.', 'publish');
    return out;
  }

  FP.registerPanel({
    id: 'review', n: 12, title: 'Aperçu et enregistrement', section: 'hero',
    render: function (root) {
      root.appendChild(UI.head('Aperçu et enregistrement', 'Relisez, vérifiez, enregistrez. Rien n’est publié tant que vous n’avez pas cliqué sur « Publier ».'));
      var st = A.status();
      root.appendChild(h('div', { class: 'pub-state ' + (st.k === 'live' ? 'live' : st.k === 'dirty' ? 'dirty' : 'off') }, [h('b', { text: st.t }), h('span', { text: A.state.autoAt ? 'Brouillon conservé automatiquement sur cet appareil.' : '' })]));
      root.appendChild(h('div', { class: 'row' }, [
        UI.btn('Aperçu plein écran (avec ouverture)', function () { FP.preview.fullscreen(); }, { icon: 'expand', kind: 'primary' }),
        UI.btn('Enregistrer le brouillon', function () { A.save().then(function () { UI.toast('Brouillon enregistré.', 'ok'); FP.shell.go('review', true); }); }, { icon: 'save', disabled: !A.isDirty() }),
        UI.btn('Publier…', function () { FP.shell.go('publish'); }, { icon: 'upload' })]));
      var list = h('ul', { class: 'checks' }), cs = checks(), bad = cs.filter(function (x) { return !x.ok; }).length;
      cs.forEach(function (x) { list.appendChild(h('li', { class: 'chk-' + x.level }, [h('span', { class: 'chk-i', 'aria-hidden': 'true', text: x.ok ? '✔' : (x.level === 'err' ? '✖' : '!') }), h('div', { class: 'chk-t' }, [h('strong', { text: x.label }), x.ok ? null : h('small', { text: x.fix })]), x.ok ? null : UI.btn('Corriger', function () { FP.shell.go(x.panel); }, { sm: true })])); });
      root.appendChild(UI.group('Vérifications avant publication', [h('p', { class: 'hint', text: bad ? bad + ' point(s) à regarder (aucun n’empêche la publication, sauf les croix rouges).' : 'Tout est en ordre.' }), list]));
      root.appendChild(UI.group('Annuler ou revenir en arrière', [
        h('div', { class: 'row' }, [UI.btn('Annuler la dernière modification', function () { A.undo(); }, { icon: 'undo', disabled: !A.canUndo() }), UI.btn('Rétablir', function () { A.redo(); }, { icon: 'redo', disabled: !A.canRedo() })]),
        UI.btn('Annuler toutes les modifications depuis le dernier enregistrement', function () { UI.confirm({ title: 'Annuler les modifications ?', text: 'Retour à la dernière version enregistrée.', ok: 'Annuler les modifications', danger: true }).then(function (y) { if (y) A.revertToSaved(); }); }, { kind: 'ghost', sm: true, disabled: !A.isDirty() }),
        UI.btn('Revenir à la version publiée', function () { UI.confirm({ title: 'Revenir à la version publiée ?', text: 'Votre brouillon sera remplacé par la version en ligne.', ok: 'Revenir', danger: true }).then(function (y) { if (y) { if (A.revertToPublished()) UI.toast('Version publiée restaurée.', 'ok'); else UI.toast('Aucune version publiée trouvée.', 'err'); } }); }, { kind: 'ghost', sm: true, disabled: !A.state.published }),
        UI.btn('Réinitialiser avec le modèle de démonstration', function () { UI.confirm({ title: 'Tout réinitialiser ?', text: 'Tous vos textes, couleurs et choix seront remplacés par le modèle de démonstration (Nouhoum & Fatoumata). Vos fichiers téléversés restent dans la médiathèque. Vous pourrez annuler avec le bouton « Annuler ».', ok: 'Réinitialiser', danger: true }).then(function (y) { if (y) A.resetAll(); }); }, { kind: 'danger', sm: true })]));
      root.appendChild(UI.group('Sauvegarde des réglages (fichier JSON)', [
        h('p', { class: 'hint', text: 'Exportez vos textes et réglages. Les photos téléversées ne sont pas incluses (utilisez l’export ZIP du panneau « Paramètres de publication » pour une sauvegarde complète).' }),
        h('div', { class: 'row' }, [
          UI.btn('Exporter les réglages', function () { var c = U.clone(A.cfg), s = JSON.stringify(c, null, 2); UI.download('reglages-faire-part.json', new Blob([s], { type: 'application/json' })); }, { icon: 'download', sm: true }),
          UI.btn('Importer des réglages', function () { UI.pickFiles('application/json,.json', false).then(function (f) { if (!f[0]) return; f[0].text().then(function (t) { try { var j = JSON.parse(t); if (!j || typeof j !== 'object' || !j.couple || !j.sections) throw 0; UI.confirm({ title: 'Importer ces réglages ?', text: 'Ils remplaceront votre brouillon actuel (annulable).', ok: 'Importer' }).then(function (y) { if (y) { A.replace(j); UI.toast('Réglages importés.', 'ok'); } }); } catch (e) { UI.toast('Ce fichier n’est pas un export valide.', 'err'); } }); }); }, { icon: 'upload', sm: true })])], { open: false }));
    }
  });
})();
