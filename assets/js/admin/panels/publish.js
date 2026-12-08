/* Panneau 11 — Paramètres de publication : lien permanent, partage (WhatsApp / QR), dépôt GitHub, publier / mettre hors ligne, export ZIP */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, V = FP.vault, P = FP.publish, h = UI.h, U = FP.util, lastGh = '';

  function linkBlock(gh) {
    var url = P.pageUrl(A.cfg, gh), box = h('div', { class: 'link-block' });
    box.appendChild(h('div', { class: 'link-box' }, [h('code', { text: url }), UI.btn('', function () { UI.copy(url, 'Lien copié.'); }, { icon: 'copy', title: 'Copier le lien', sm: true }), UI.btn('', function () { window.open(url, '_blank', 'noopener'); }, { icon: 'out', title: 'Ouvrir le lien', sm: true, cls: 'btn-ghost' })]));
    var msg = FP.meta(A.cfg).shareTitle + '\n' + url, qrbox = h('div', { class: 'qr', html: FP.qr.svg(url, { size: 180 }) });
    box.appendChild(h('div', { class: 'row share-row' }, [
      UI.btn('Partager sur WhatsApp', function () { window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener'); }, { icon: 'link', sm: true, kind: 'primary' }),
      UI.btn('Télécharger le QR code (PNG)', function () { FP.qr.png(url, 1024).then(function (b) { UI.download('qr-faire-part.png', b); }); }, { icon: 'download', sm: true }),
      navigator.share ? UI.btn('Partager…', function () { navigator.share({ title: FP.meta(A.cfg).shareTitle, text: FP.meta(A.cfg).shareDescription, url: url }).catch(function () { }); }, { sm: true }) : null]));
    box.appendChild(qrbox);
    if (!/^https?:\/\/[^/]+\.github\.io/.test(url) && !/^https:\/\//.test(url)) box.appendChild(UI.note('Ce lien est provisoire (adresse locale). Il sera définitif une fois le site hébergé sur GitHub Pages et le dépôt renseigné ci-dessous.', 'warn'));
    return box;
  }

  function sharePreview(gh) {
    var img = h('div', { class: 'wa-img', text: 'Aperçu de l’image…' }), card = h('div', { class: 'wa-card' }, [img, h('div', { class: 'wa-txt' }, [h('strong', { class: 'wa-t' }), h('span', { class: 'wa-d' }), h('small', { class: 'wa-u' })])]);
    var t = UI.$('.wa-t', card), d = UI.$('.wa-d', card), u = UI.$('.wa-u', card);
    function txt() { var mt = FP.meta(A.cfg); t.textContent = mt.shareTitle; d.textContent = mt.shareDescription; try { u.textContent = new URL(P.pageUrl(A.cfg, gh)).hostname; } catch (e) { u.textContent = ''; } }
    var timer = null;
    function pic() { clearTimeout(timer); timer = setTimeout(function () { P.ogImage(A.cfg).then(function (b) { img.textContent = ''; img.style.backgroundImage = 'url("' + URL.createObjectURL(b) + '")'; }).catch(function () { img.textContent = 'Aperçu indisponible'; }); }, 400); }
    txt(); pic(); card.refresh = function () { txt(); pic(); }; card.txt = txt; return card;
  }

  function ghForm(gh, rerender) {
    var box = h('div'), stat = h('p', { class: 'hint', text: lastGh }), tokFld;
    var f = function (k, label, ph, hint) { return UI.field({ label: label, get: function () { return gh[k] || ''; }, set: function (v) { gh[k] = v.trim(); P.saveConfig(gh); }, placeholder: ph, hint: hint, spellcheck: false }); };
    box.appendChild(h('ol', { class: 'steps' }, [
      h('li', { html: 'Créez un compte sur <a href="https://github.com/signup" target="_blank" rel="noopener">github.com</a>, puis un <b>dépôt public</b> (ex. <code>faire-part</code>) et envoyez-y les fichiers du site (voir le fichier README).' }),
      h('li', { html: 'Dans le dépôt : <b>Settings ▸ Pages</b> ▸ « Deploy from a branch » ▸ branche <code>main</code>, dossier <code>/ (root)</code>.' }),
      h('li', { html: 'Créez un <b>jeton à accès limité</b> : <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub ▸ Settings ▸ Developer settings ▸ Fine-grained tokens</a> ▸ <i>Repository access : Only select repositories</i> (votre dépôt) ▸ <i>Permissions ▸ Contents : Read and write</i>. Durée : 1 an.' }),
      h('li', { html: 'Collez le jeton ci-dessous, puis cliquez sur « Enregistrer et tester ».' })]));
    box.appendChild(h('div', { class: 'row' }, [f('owner', 'Propriétaire (compte GitHub)', 'mon-compte'), f('repo', 'Nom du dépôt', 'faire-part')]));
    box.appendChild(h('div', { class: 'row' }, [f('branch', 'Branche', 'main'), f('siteUrl', 'Adresse du site (si différente)', 'https://mon-compte.github.io/faire-part/', 'Laissez la valeur détectée sauf si vous utilisez un nom de domaine personnalisé.')]));
    tokFld = UI.field({ type: 'password', label: 'Jeton GitHub', get: function () { return ''; }, set: function () { }, placeholder: V.secrets().ghToken ? '•••••••••• (enregistré, chiffré)' : 'github_pat_…', autocomplete: 'off', hint: 'Conservé chiffré sur cet appareil, protégé par votre mot de passe administrateur. Il n’est envoyé qu’à GitHub.' });
    box.appendChild(tokFld);
    box.appendChild(h('div', { class: 'row' }, [UI.btn('Enregistrer et tester', function () {
      var typed = tokFld.control.value.trim(), tok = typed || V.secrets().ghToken; stat.textContent = 'Test en cours…';
      (typed ? V.save({ ghToken: typed }) : Promise.resolve()).then(function () { return P.saveConfig(gh); }).then(function () { return P.test(gh, tok); })
        .then(function (r) { tokFld.control.value = ''; tokFld.control.placeholder = '•••••••••• (enregistré, chiffré)'; stat.textContent = lastGh = '✔ Connexion réussie au dépôt ' + r.name + ' (branche ' + r.branch + ')' + (r.private ? ' — dépôt privé : GitHub Pages gratuit exige un dépôt public.' : '.') + (r.push === false ? ' ⚠ Le jeton semble en lecture seule.' : ''); UI.toast('Connexion GitHub réussie.', 'ok'); rerender && rerender(); })
        .catch(function (e) { stat.textContent = lastGh = '✖ ' + e.message; });
    }, { kind: 'primary', sm: true, icon: 'check' }), V.secrets().ghToken ? UI.btn('Oublier le jeton', function () { UI.confirm({ title: 'Oublier le jeton ?', text: 'Il sera effacé de cet appareil. Vous pourrez en enregistrer un autre.', ok: 'Oublier', danger: true }).then(function (y) { if (y) V.save({ ghToken: '' }).then(function () { rerender(); }); }); }, { sm: true, kind: 'ghost' }) : null]));
    box.appendChild(stat);
    box.appendChild(UI.note('Sécurité : le jeton ne donne accès qu’à ce dépôt. Si vous le perdez ou le soupçonnez compromis, révoquez-le sur GitHub : le site publié ne bouge pas.'));
    return box;
  }

  FP.registerPanel({
    id: 'publish', n: 11, title: 'Paramètres de publication', section: 'thanks',
    render: function (root) {
      root.appendChild(UI.head('Paramètres de publication', 'Lien permanent, aperçu de partage, mise en ligne sur GitHub Pages et sauvegarde.'));
      var holder = h('div'); root.appendChild(holder);
      P.getConfig().then(function (gh) {
        function rerender() { var y = root.scrollTop; holder.innerHTML = ''; holder.appendChild(build()); }
        function build() {
          var box = h('div'), live = A.cfg.meta.published !== false, log = h('ul', { class: 'pub-log', 'aria-live': 'polite' });
          var lnk = h('div'), prev = sharePreview(gh);
          function relink() { lnk.innerHTML = ''; lnk.appendChild(linkBlock(gh)); prev.txt(); }
          box.appendChild(UI.group('Lien permanent', [
            UI.field({ label: 'Nom du lien (slug)', path: 'meta.slug', maxlength: 60, get: function () { return A.cfg.meta.slug; }, set: function (v) { var s = U.slugify(v); A.set('meta.slug', s, { key: 'slug' }); }, onChange: function () { var ok = P.slugOk(A.cfg.meta.slug); sl.textContent = ok ? '' : 'Lettres minuscules, chiffres et tirets uniquement.'; if (ok) relink(); }, hint: 'Apparaît dans le lien : …/mariage/<nom>/. Choisissez-le avant de partager : il reste valable à chaque mise à jour.' }),
            lnk]));
          var sl = h('small', { class: 'err' }); UI.$('.fld', box).appendChild(sl); relink();
          box.appendChild(UI.group('Aperçu au partage (WhatsApp, Facebook, SMS)', [
            UI.field({ label: 'Titre', path: 'meta.shareTitle', maxlength: 90, placeholder: FP.meta(A.cfg).shareTitle, hint: 'Laissez vide : le titre suit automatiquement les prénoms.', onChange: function () { prev.refresh(); } }),
            UI.field({ type: 'area', label: 'Description', path: 'meta.shareDescription', rows: 2, maxlength: 200, placeholder: FP.meta(A.cfg).shareDescription, onChange: function () { prev.refresh(); }, hint: 'Laissez vide : la description suit automatiquement les prénoms, la date et le lieu. Environ 150 caractères maximum.' }),
            UI.media({ path: 'meta.shareImage', label: 'Image de partage (facultatif)', aspect: '1200/630', onChange: function () { prev.refresh(); }, hint: 'Vide : une carte avec les prénoms et la date est générée automatiquement.' }),
            h('strong', { text: 'Aperçu :' }), prev,
            UI.note('Les aperçus sont mémorisés par WhatsApp et Facebook : après un changement, ils peuvent mettre un moment à se mettre à jour chez vos contacts.')], { open: false }));
          box.appendChild(UI.group('Dépôt GitHub et jeton', ghForm(gh, rerender), { open: !V.secrets().ghToken }));

          var pubBtn = UI.btn(live ? 'Publier les modifications' : 'Publier et mettre en ligne', function () { go(true); }, { icon: 'upload', kind: 'primary' });
          function go(online) {
            if (!P.slugOk(A.cfg.meta.slug)) { UI.toast('Corrigez d’abord le nom du lien.', 'err'); return; }
            function run() {
              pubBtn.disabled = true; log.innerHTML = ''; function step(t) { log.appendChild(h('li', { text: t })); }
              P.publish({ published: online, onStep: step }).then(function (res) {
                step(online ? 'Envoyé à GitHub ✔ — mise en ligne en cours (environ 1 minute)…' : 'Site mis hors ligne ✔');
                return P.waitLive(res, function (s) { if (s % 15 === 0) step('Toujours en cours… (' + s + ' s)'); }).then(function (ok) {
                  step(ok ? '✔ Votre faire-part est en ligne et à jour.' : 'Envoyé, mais GitHub Pages met plus de temps que prévu. Patientez quelques minutes puis ouvrez le lien.');
                  UI.toast(online ? 'Publié !' : 'Mis hors ligne.', 'ok'); pubBtn.disabled = false; A.save().then(rerender, rerender);
                });
              }).catch(function (e) { step('✖ ' + e.message); UI.toast(e.message, 'err'); pubBtn.disabled = false; });
            }
            if (!V.secrets().ghToken) { UI.toast('Enregistrez d’abord votre jeton GitHub (cadre ci-dessus) ou utilisez l’export ZIP.', 'err'); return; }
            UI.confirm({ title: online ? 'Publier le faire-part ?' : 'Mettre le faire-part hors ligne ?', text: online ? 'La version affichée dans l’aperçu sera visible par toute personne ayant le lien.' : 'Le lien affichera un message « momentanément indisponible » jusqu’à la remise en ligne.', ok: online ? 'Publier' : 'Mettre hors ligne' }).then(function (y) { if (y) run(); });
          }
          var upToDate = !A.isPublishedDiff();
          box.appendChild(UI.group('Publier', [
            h('div', { class: 'pub-state ' + (live ? 'live' : 'off') }, [h('b', { text: live ? 'En ligne' : 'Hors ligne' }), h('span', { text: upToDate ? 'La version publiée est à jour.' : 'Des modifications ne sont pas encore publiées.' })]),
            h('div', { class: 'row' }, [pubBtn, live ? UI.btn('Mettre hors ligne', function () { go(false); }, { icon: 'lock', kind: 'danger' }) : null]),
            log,
            UI.field({ label: 'Titre affiché quand le site est hors ligne', path: 'meta.unpublishedTitle', maxlength: 90 }),
            UI.field({ type: 'area', label: 'Message affiché quand le site est hors ligne', rows: 2, path: 'meta.unpublishedMessage', maxlength: 240 })]));
          var zl = h('p', { class: 'hint' });
          box.appendChild(UI.group('Sauvegarde et publication manuelle (sans jeton)', [
            h('p', { text: 'Téléchargez tout le site dans un fichier ZIP : c’est une sauvegarde complète, et vous pouvez le déposer vous-même dans votre dépôt GitHub (bouton « Add file ▸ Upload files » sur github.com, après avoir décompressé le ZIP).' }),
            UI.btn('Exporter le site complet (ZIP)', function () { zl.textContent = 'Préparation…'; P.exportZip({ onStep: function (t) { zl.textContent = t; } }).then(function (r) { UI.download(r.partial ? 'faire-part-mise-a-jour.zip' : 'faire-part-site.zip', r.blob); zl.textContent = r.partial ? '✔ ZIP de mise à jour : ' + r.count + ' fichiers (vos réglages, pages et médias ajoutés). Décompressez-le PAR-DESSUS les fichiers de votre site (même dossier, remplacer les fichiers existants). Le site complet n’a pas pu être lu car cette page est ouverte depuis un dossier.' : '✔ ' + r.count + ' fichiers exportés.'; }).catch(function (e) { zl.textContent = '✖ ' + e.message; }); }, { icon: 'download' }), zl,
            UI.btn('Recharger la version publiée (abandonner mon brouillon)', function () { UI.confirm({ title: 'Abandonner le brouillon ?', text: 'Le contenu actuellement en ligne remplace votre brouillon. (Vous pourrez annuler avec le bouton « Annuler ».)', ok: 'Recharger', danger: true }).then(function (y) { if (!y) return; A.fetchPublished().then(function (p) { if (p) { A.revertToPublished(); UI.toast('Version publiée rechargée.', 'ok'); } else UI.toast('Aucune version publiée trouvée.', 'err'); }); }); }, { sm: true, kind: 'ghost', icon: 'refresh' })], { open: false }));
          box.appendChild(UI.group('Accès administrateur', [UI.btn('Mot de passe et code de récupération…', function () { FP.shell.security(); }, { icon: 'lock' })], { open: false }));
          return box;
        }
        rerender();
      });
    }
  });
})();
