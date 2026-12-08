/* Panneau 7 — Lieu, adresse, coordonnées facultatives, carte et itinéraire */
(function () {
  'use strict';
  var addrOf = function (s) { var nm = (s.name || '').trim(), ad = (s.address || '').trim(); return (nm && ad && ad.toLowerCase().indexOf(nm.toLowerCase()) < 0) ? nm + ', ' + ad : (ad || nm); };

  var FP = window.FP, UI = FP.ui, A = FP.A, h = UI.h, U = FP.util;
  function txt(id, label, multi) {
    return UI.field({ type: multi ? 'area' : 'text', label: label, rows: 2, maxlength: 300, get: function () { return FP.text(A.cfg, id); }, set: function (v) { A.update(function (c) { (c.texts[id] = c.texts[id] || FP.blankText(FP.textBlockById(id))).t = v; }, 'tx:' + id + ':t'); } });
  }
  function coordOk(v, max) { if (v === '' || v == null) return true; var n = parseFloat(v); return isFinite(n) && Math.abs(n) <= max; }

  FP.registerPanel({
    id: 'place', n: 7, title: 'Lieu et géolocalisation', section: 'place',
    render: function (root) {
      root.appendChild(UI.head('Lieu et géolocalisation', 'Adresse, carte et boutons d’itinéraire. Rien n’est deviné : si vous ne renseignez pas de coordonnées, la carte et les itinéraires utilisent l’adresse saisie.'));
      var pl = 'sections.place.', test = h('div', { class: 'row' }), warn = h('div');
      function links() {
        var s = A.cfg.sections.place, lat = parseFloat(s.lat), lng = parseFloat(s.lng), has = isFinite(lat) && isFinite(lng) && s.lat !== '' && s.lng !== '';
        var addr = addrOf(s), q = has ? lat + ',' + lng : addr;
        return { google: /^https?:\/\//.test(s.mapLink || '') ? s.mapLink : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q), route: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q), has: has, addr: addr };
      }
      function check() {
        var s = A.cfg.sections.place; warn.innerHTML = '';
        if (!coordOk(s.lat, 90) || !coordOk(s.lng, 180) || ((s.lat === '') !== (s.lng === ''))) warn.appendChild(UI.note('Coordonnées incomplètes ou invalides : la latitude (−90 à 90) et la longitude (−180 à 180) doivent être renseignées ensemble, ou laissées vides.', 'err'));
        if (!s.address && !s.name) warn.appendChild(UI.note('Indiquez au moins le nom ou l’adresse du lieu pour que la carte et l’itinéraire fonctionnent.', 'warn'));
        test.innerHTML = ''; var L = links();
        test.appendChild(UI.btn('Vérifier dans Google Maps', function () { window.open(L.google, '_blank', 'noopener'); }, { icon: 'out', sm: true }));
        test.appendChild(UI.btn('Vérifier l’itinéraire', function () { window.open(L.route, '_blank', 'noopener'); }, { icon: 'out', sm: true }));
      }
      root.appendChild(UI.group('Le lieu', [
        UI.field({ type: 'toggle', label: 'Afficher la section « Informations pratiques »', path: pl + 'enabled' }),
        UI.field({ label: 'Nom du lieu ou du quartier', path: pl + 'name', maxlength: 120, onChange: check, hint: 'Ex. : « Salle Al Baraka » ou « Missabougou ».' }),
        UI.field({ type: 'area', label: 'Adresse complète', path: pl + 'address', rows: 2, maxlength: 250, onChange: check, hint: 'Plus l’adresse est précise, plus la carte sera exacte. Elle est aussi affichée aux invités.' }),
        warn, test]));
      var geoOut = h('div', { class: 'geo-out' });
      var lat = UI.field({ label: 'Latitude (facultatif)', path: pl + 'lat', inputmode: 'decimal', placeholder: 'ex. 12.5994', onChange: check }), lng = UI.field({ label: 'Longitude (facultatif)', path: pl + 'lng', inputmode: 'decimal', placeholder: 'ex. −7.9821', onChange: check });
      root.appendChild(UI.group('Coordonnées GPS (facultatif)', [
        h('p', { class: 'hint', text: 'Utiles pour un point précis. Ne saisissez que des coordonnées vérifiées : le modèle n’en invente jamais.' }),
        h('div', { class: 'row' }, [lat, lng]),
        UI.btn('Chercher les coordonnées à partir de l’adresse', function () {
          var s = A.cfg.sections.place, q = addrOf(s); if (!q) { UI.toast('Saisissez d’abord une adresse.', 'err'); return; }
          geoOut.innerHTML = ''; geoOut.appendChild(h('p', { class: 'hint', text: 'Recherche en cours sur OpenStreetMap (Nominatim)…' }));
          fetch('https://nominatim.openstreetmap.org/search?format=json&limit=4&accept-language=fr&q=' + encodeURIComponent(q), { headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (res) {
            geoOut.innerHTML = '';
            if (!res.length) { geoOut.appendChild(UI.note('Aucun résultat pour cette adresse. Essayez avec le nom de la ville, ou saisissez les coordonnées à la main.', 'warn')); return; }
            geoOut.appendChild(h('p', { class: 'hint', text: 'Choisissez le résultat qui correspond, puis vérifiez-le sur la carte :' }));
            res.forEach(function (r) {
              geoOut.appendChild(UI.btn(r.display_name, function () { A.set(pl + 'lat', String(parseFloat(r.lat).toFixed(6))); A.set(pl + 'lng', String(parseFloat(r.lon).toFixed(6))); geoOut.innerHTML = ''; UI.toast('Coordonnées appliquées. Vérifiez-les dans l’aperçu.', 'ok'); lat.control.value = A.get(pl + 'lat'); lng.control.value = A.get(pl + 'lng'); check(); }, { sm: true, cls: 'geo-res' }));
            });
          }).catch(function () { geoOut.innerHTML = ''; geoOut.appendChild(UI.note('La recherche automatique est indisponible (connexion ?). Vous pouvez saisir les coordonnées à la main, ou laisser vide : l’adresse suffit.', 'warn')); });
        }, { sm: true, icon: 'link' }), geoOut,
        UI.btn('Effacer les coordonnées', function () { A.set(pl + 'lat', ''); A.set(pl + 'lng', ''); lat.control.value = ''; lng.control.value = ''; check(); }, { sm: true, kind: 'ghost' })], { open: !!(A.cfg.sections.place.lat) }));
      root.appendChild(UI.group('Carte et boutons', [
        UI.field({ type: 'seg', label: 'Carte intégrée', path: pl + 'mapMode', options: [['auto', 'Afficher la carte'], ['none', 'Sans carte (adresse et boutons seulement)']] }),
        UI.field({ type: 'url', label: 'Lien Google Maps personnalisé (facultatif)', path: pl + 'mapLink', placeholder: 'https://maps.app.goo.gl/…', onChange: check, hint: 'Dans Google Maps : Partager → Copier le lien. S’il est vide, le lien est construit à partir de l’adresse.' }),
        h('div', { class: 'row' }, [UI.field({ type: 'toggle', label: 'Bouton « Voir l’itinéraire »', path: pl + 'btnRoute' }), UI.field({ type: 'toggle', label: 'Bouton « Google Maps »', path: pl + 'btnGoogle' })]),
        UI.field({ type: 'select', label: 'Bouton « Autre application »', path: pl + 'btnOther', options: [['all', 'Menu : OpenStreetMap, Waze, Plans'], ['osm', 'OpenStreetMap seulement'], ['waze', 'Waze seulement'], ['apple', 'Plans (Apple) seulement'], ['none', 'Ne pas afficher']] })]));
      root.appendChild(UI.group('Textes de la section', [
        UI.field({ type: 'toggle', label: 'Afficher le message d’accueil (encadré)', path: pl + 'showWelcome' }), txt('place.welcome', 'Message d’accueil', true),
        UI.field({ type: 'toggle', label: 'Afficher les indications complémentaires', path: pl + 'showNotes' }), txt('place.notes', 'Indications complémentaires (parking, accès, tenue…)', true),
        UI.note('La date et l’heure affichées dans cette section viennent du panneau « Date et compte à rebours ».')], { open: false }));
      check();
    }
  });
})();
