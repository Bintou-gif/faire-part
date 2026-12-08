/* Panneau 10 — Confirmation de présence : champs, délai, WhatsApp, réception des réponses (Google Sheet privé), liste, statistiques, export CSV */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, V = FP.vault, h = UI.h, U = FP.util;
  var R = 'sections.rsvp.';
  var FIELDS = [['name', 'Nom et prénom', false], ['attendance', 'Présence (oui / non)', true], ['guests', 'Nombre de personnes', true], ['companions', 'Prénoms des accompagnants', true], ['event', 'Choix de la cérémonie', true], ['message', 'Message aux mariés', true]];

  function txt(id, label, multi) {
    return UI.field({ type: multi ? 'area' : 'text', label: label, rows: 2, maxlength: 300, get: function () { return FP.text(A.cfg, id); }, set: function (v) { A.update(function (c) { (c.texts[id] = c.texts[id] || FP.blankText(FP.textBlockById(id))).t = v; }, 'tx:' + id + ':t'); } });
  }
  function randKey() { var a = new Uint8Array(18); crypto.getRandomValues(a); var s = ''; for (var i = 0; i < a.length; i++) s += 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'[a[i] % 56]; return s; }
  function call(body) {
    var url = A.get(R + 'backend.url');
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' }).then(function (r) { return r.json(); });
  }
  function csv(rows) {
    var head = ['Reçue le', 'Nom', 'Présence', 'Personnes', 'Accompagnants', 'Cérémonie', 'Message'];
    function q(v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    return '﻿' + [head.map(q).join(';')].concat(rows.map(function (r) { return [r.ts, r.name, r.attendance === 'no' ? 'Non' : 'Oui', r.guests, r.companions, r.event, r.message].map(q).join(';'); })).join('\r\n');
  }

  /* ---------------------------------------------------------- réponses */
  function responses() {
    var box = h('div', { class: 'resp' }), rows = [], src = 'local', q = '';
    function be() { return A.get(R + 'backend.type'); }
    function stats() {
      var yes = rows.filter(function (r) { return r.attendance !== 'no'; }), no = rows.length - yes.length, ppl = yes.reduce(function (n, r) { return n + (+r.guests || 0); }, 0);
      return h('div', { class: 'stats' }, [['Réponses', rows.length], ['Présents', yes.length], ['Absents', no], ['Personnes attendues', ppl]].map(function (s) { return h('div', { class: 'stat' }, [h('b', { text: s[1] }), h('span', { text: s[0] })]); }));
    }
    function table() {
      var list = rows.filter(function (r) { return !q || (r.name + ' ' + r.message + ' ' + r.companions).toLowerCase().indexOf(q) >= 0; });
      var t = h('table', { class: 'tbl' }, [h('thead', {}, h('tr', {}, ['Date', 'Nom', 'Présence', 'Pers.', 'Accompagnants', 'Message', ''].map(function (x) { return h('th', { text: x }); }))), h('tbody', {}, list.map(function (r) {
        return h('tr', {}, [h('td', { text: r.ts ? new Date(r.ts).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '' }), h('td', { text: r.name }), h('td', {}, h('span', { class: 'pill ' + (r.attendance === 'no' ? 'bad' : 'ok'), text: r.attendance === 'no' ? 'Absent' : 'Présent' })), h('td', { text: r.attendance === 'no' ? '—' : r.guests }), h('td', { text: r.companions || '' }), h('td', { text: r.message || '' }),
          h('td', {}, UI.btn('', function () { UI.confirm({ title: 'Supprimer cette réponse ?', text: 'La réponse de « ' + r.name + ' » sera supprimée définitivement.', ok: 'Supprimer', danger: true }).then(function (y) { if (y) del(r); }); }, { icon: 'trash', title: 'Supprimer cette réponse', sm: true, cls: 'btn-ghost' }))]);
      }))]);
      return h('div', { class: 'tbl-wrap' }, t);
    }
    function paint(msg) {
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'row' }, [UI.btn('Actualiser', load, { icon: 'refresh', sm: true, kind: 'primary' }), rows.length ? UI.btn('Exporter en CSV', function () { UI.download('reponses-faire-part.csv', new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' })); }, { icon: 'download', sm: true }) : null]));
      if (msg) box.appendChild(UI.note(msg, 'warn'));
      if (!rows.length) { if (!msg) box.appendChild(h('p', { class: 'empty', text: 'Aucune réponse pour le moment.' })); return; }
      box.appendChild(h('p', { class: 'hint', text: src === 'local' ? 'Réponses enregistrées sur CET appareil en mode démonstration (invités de ce navigateur uniquement).' : 'Réponses reçues dans votre Google Sheet privé.' }));
      box.appendChild(stats());
      var s = h('input', { type: 'search', placeholder: 'Rechercher une réponse…', 'aria-label': 'Rechercher une réponse', value: q }); s.addEventListener('input', function () { q = s.value.toLowerCase(); var w = table(); var old = UI.$('.tbl-wrap', box); old.replaceWith(w); });
      box.appendChild(h('div', { class: 'fld' }, s)); box.appendChild(table());
    }
    function load() {
      var t = be();
      if (t === 'apps-script') {
        var url = A.get(R + 'backend.url'), key = V.secrets().rsvpKey;
        if (!url) return paint('Renseignez d’abord l’adresse du script Google (ci-dessus).');
        if (!key) return paint('Clé administrateur absente sur cet appareil : générez-la (ou collez celle de votre script) ci-dessus.');
        src = 'sheet'; box.innerHTML = ''; box.appendChild(h('p', { class: 'hint', text: 'Chargement des réponses…' }));
        call({ action: 'list', key: key }).then(function (j) { if (!j.ok) throw new Error(j.error || 'refus'); rows = j.rows || []; paint(); }).catch(function (e) { rows = []; paint('Impossible de lire les réponses (' + (e.message || 'erreur réseau') + '). Vérifiez l’URL, la clé et que le script est déployé avec « Accès : tout le monde ».'); });
      } else {
        src = 'local'; try { rows = JSON.parse(localStorage.getItem('fp_rsvp_local') || '[]'); } catch (e) { rows = []; } paint(t === 'none' ? 'Le formulaire est désactivé : les réponses arrivent par WhatsApp.' : '');
      }
    }
    function del(r) {
      if (src === 'sheet') call({ action: 'delete', key: V.secrets().rsvpKey, id: r.id }).then(function (j) { if (!j.ok) throw new Error(j.error); rows = rows.filter(function (x) { return x !== r; }); paint(); UI.toast('Réponse supprimée.', 'ok'); }).catch(function (e) { UI.toast('Suppression impossible : ' + e.message, 'err'); });
      else { rows = rows.filter(function (x) { return x !== r; }); try { localStorage.setItem('fp_rsvp_local', JSON.stringify(rows)); } catch (e) { } paint(); UI.toast('Réponse supprimée.', 'ok'); }
    }
    paint(); box.reload = load; return box;
  }

  /* ------------------------------------------------------- backend */
  function backend(rerender) {
    var wrap = h('div', {}), t = A.get(R + 'backend.type') || 'local';
    wrap.appendChild(UI.field({ type: 'select', label: 'Où arrivent les réponses ?', path: R + 'backend.type', options: [['local', 'Mode démonstration (réponses gardées sur l’appareil de l’invité — non transmises)'], ['apps-script', 'Google Sheet privé (recommandé, gratuit)'], ['none', 'Pas de formulaire : WhatsApp uniquement']], onChange: function () { rerender(); } }));
    if (t === 'local') wrap.appendChild(UI.note('En mode démonstration, personne ne reçoit les réponses des invités. Passez à « Google Sheet privé » pour les recevoir réellement, ou à « WhatsApp uniquement ».', 'warn'));
    if (t === 'none') wrap.appendChild(UI.note('Le formulaire est remplacé par un bouton WhatsApp. Configurez le numéro dans « WhatsApp » ci-dessous. Les réponses ne sont pas enregistrées automatiquement : elles arrivent dans vos messages.', 'warn'));
    if (t !== 'apps-script') return wrap;
    var key = V.secrets().rsvpKey || '', keyFld, status = h('p', { class: 'hint' });
    wrap.appendChild(h('ol', { class: 'steps' }, [
      h('li', { html: 'Créez un <b>Google Sheet</b> vide sur <a href="https://sheets.new" target="_blank" rel="noopener">sheets.new</a> (nommez-le « Réponses mariage »).' }),
      h('li', { html: 'Menu <b>Extensions ▸ Apps Script</b>. Supprimez le code présent, puis collez le code ci-dessous et enregistrez.' }),
      h('li', { html: 'Cliquez <b>Déployer ▸ Nouveau déploiement</b> ▸ type « Application Web » ▸ <i>Exécuter en tant que : Moi</i> ▸ <i>Accès : Tout le monde</i>. Autorisez l’accès à votre compte Google.' }),
      h('li', { html: 'Copiez l’adresse « …/exec » obtenue et collez-la dans le champ ci-dessous, puis testez la connexion.' })]));
    keyFld = UI.field({ type: 'text', label: 'Clé administrateur (privée)', get: function () { return V.secrets().rsvpKey || ''; }, set: function (v) { V.save({ rsvpKey: v.trim() }); }, hint: 'Stockée chiffrée sur cet appareil. Elle est écrite dans le code du script : ne la partagez pas.', spellcheck: false });
    wrap.appendChild(h('div', { class: 'row' }, [keyFld, UI.btn('Générer une clé', function () { var k = randKey(); V.save({ rsvpKey: k }).then(function () { keyFld.control.value = k; UI.toast('Clé générée : copiez maintenant le code du script (il l’intègre).', 'ok'); }); }, { sm: true, icon: 'key' })]));
    wrap.appendChild(UI.btn('Copier le code du script', function () {
      var k = V.secrets().rsvpKey; if (!k) { UI.toast('Générez d’abord la clé administrateur.', 'err'); return; }
      fetch('../apps-script/rsvp.gs', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (code) { UI.copy(code.replace('__ADMIN_KEY__', k), 'Code copié — collez-le dans Apps Script.'); }).catch(function () { UI.toast('Fichier du script introuvable (apps-script/rsvp.gs).', 'err'); });
    }, { icon: 'copy', kind: 'primary', sm: true }));
    wrap.appendChild(UI.field({ type: 'url', label: 'Adresse du script (URL « …/exec »)', path: R + 'backend.url', placeholder: 'https://script.google.com/macros/s/…/exec' }));
    wrap.appendChild(UI.btn('Tester la connexion', function () {
      if (!A.get(R + 'backend.url')) { status.textContent = 'Renseignez l’adresse du script.'; return; } status.textContent = 'Test en cours…';
      call({ action: 'ping', key: V.secrets().rsvpKey || '' }).then(function (j) { status.textContent = j && j.ok ? (j.admin ? '✔ Connexion réussie, clé administrateur valide.' : '✔ Script joignable, mais la clé ne correspond pas : recopiez le code du script avec la clé actuelle.') : '✖ Réponse inattendue.'; })
        .catch(function () { status.textContent = '✖ Script injoignable : vérifiez l’URL et le déploiement (accès « Tout le monde »).'; });
    }, { sm: true }));
    wrap.appendChild(status);
    wrap.appendChild(UI.note('Les réponses sont écrites dans un Google Sheet <b>privé</b> : les invités ne peuvent qu’envoyer, jamais lire. Pour être prévenu(e) par e-mail, renseignez NOTIFY_EMAIL dans le script.'));
    return wrap;
  }

  /* ------------------------------------------------------- WhatsApp */
  function whatsapp() {
    var prev = h('pre', { class: 'pre wa-prev' }), link = h('p', { class: 'hint' });
    function upd() {
      var s = A.cfg.sections.rsvp, rep = { maries: FP.namesProse(A.cfg), date: U.dateFr(A.cfg.event.date, 'plain'), lieu: A.cfg.sections.place.name || A.cfg.sections.place.address || '', nom: 'Awa Konaté', nombre: '2', presence: 'Oui', message: 'Avec grand plaisir !', accompagnants: 'Moussa' };
      prev.textContent = (FP.isMulti(A.cfg) ? (s.whatsapp.template || '').replace(/au mariage de \{maries\}/g, 'aux mariages de {maries}') : (s.whatsapp.template || '')).replace(/\{(\w+)\}/g, function (m, k) { return rep[k] != null ? rep[k] : m; });
      var n = String(s.whatsapp.number || '').replace(/\D/g, ''); link.textContent = n.length >= 6 ? 'Lien : ' + U.waLink(s.whatsapp.number, '…') : (s.whatsapp.enabled ? 'Numéro manquant ou trop court : le bouton WhatsApp ne sera pas affiché.' : '');
    }
    return h('div', {}, [
      UI.field({ type: 'toggle', label: 'Proposer le bouton « Répondre par WhatsApp »', path: R + 'whatsapp.enabled', onChange: upd }),
      UI.field({ type: 'tel', label: 'Numéro WhatsApp (format international)', path: R + 'whatsapp.number', placeholder: '+223 70 00 00 00', inputmode: 'tel', onChange: upd, hint: 'Avec l’indicatif du pays. Mettez un numéro réel : rien n’est inventé par le modèle.' }),
      UI.field({ type: 'area', label: 'Message prérempli', rows: 4, path: R + 'whatsapp.template', onChange: upd, hint: 'Variables : {maries} {date} {lieu} {nom} {nombre} {presence} {accompagnants} {message}' }),
      h('strong', { text: 'Aperçu du message :' }), prev, link,
      UI.note('Le bouton ouvre WhatsApp avec le message prérempli. Il n’enregistre rien : la réponse n’existe que lorsque l’invité envoie le message.')]);
    // upd est appelé après insertion ci-dessous
  }

  FP.registerPanel({
    id: 'rsvp', n: 10, title: 'Confirmation de présence', section: 'rsvp',
    render: function (root) {
      root.appendChild(UI.head('Confirmation de présence', 'Formulaire de réponse des invités : champs, date limite, réception des réponses, WhatsApp et suivi.'));
      var holder = h('div');
      function rerender() { holder.innerHTML = ''; holder.appendChild(build()); }
      function build() {
        var box = h('div');
        box.appendChild(UI.group('Général', [
          UI.field({ type: 'toggle', label: 'Afficher la section « Confirmation de présence »', path: R + 'enabled' }),
          UI.field({ type: 'date', label: 'Date limite de réponse', path: R + 'deadline', hint: 'Après cette date, le formulaire est remplacé par le message « réponses closes ». Laissez vide pour ne pas limiter.' }),
          txt('rsvp.title', 'Titre'), txt('rsvp.intro', 'Introduction', true), txt('rsvp.submit', 'Bouton d’envoi'), txt('rsvp.thanks', 'Remerciement après envoi', true), txt('rsvp.closed', 'Message si les réponses sont closes', true)]));
        var fl = FIELDS.map(function (f) {
          var k = f[0], p = R + 'fields.' + k + '.', kids = [];
          kids.push(h('div', { class: 'row' }, [f[2] ? UI.field({ type: 'toggle', label: 'Afficher', path: p + 'enabled', onChange: rerender2 }) : h('span', { class: 'pill ok', text: 'Toujours affiché' }), A.get(p + 'enabled') !== false ? UI.field({ type: 'toggle', label: 'Obligatoire', path: p + 'required' }) : null]));
          if (A.get(p + 'enabled') !== false) {
            kids.push(UI.field({ label: 'Intitulé', path: p + 'label', maxlength: 80 }));
            if (k === 'attendance') kids.push(h('div', { class: 'row' }, [UI.field({ label: 'Réponse « oui »', path: p + 'yes', maxlength: 50 }), UI.field({ label: 'Réponse « non »', path: p + 'no', maxlength: 50 })]));
            if (k === 'guests') kids.push(UI.field({ type: 'number', label: 'Nombre maximum de personnes', path: p + 'max', min: 1, max: 30 }));
            if (k === 'message') kids.push(UI.field({ type: 'number', label: 'Longueur maximale (caractères)', path: p + 'max', min: 50, max: 1000, step: 50 }));
            if (k === 'event') { var ev = A.cfg.sections.rsvp.events, lst = h('div', { class: 'items' }); ev.forEach(function (e, i) { lst.appendChild(h('div', { class: 'item' }, [h('div', { class: 'item-main' }, UI.field({ label: 'Cérémonie ' + (i + 1), path: R + 'events.' + i + '.label', maxlength: 80, cls: 'tight' })), UI.btn('', function () { A.update(function (c) { c.sections.rsvp.events.splice(i, 1); }, ''); rerender(); }, { icon: 'trash', title: 'Retirer', sm: true, cls: 'btn-ghost' })])); }); kids.push(lst, UI.btn('Ajouter un choix', function () { A.update(function (c) { c.sections.rsvp.events.push({ id: U.uid('e'), label: 'Nouvel événement' }); }, ''); rerender(); }, { sm: true, icon: 'plus' })); }
          }
          return UI.group(f[1], kids, { open: k === 'name' || k === 'attendance' });
        });
        function rerender2() { rerender(); }
        box.appendChild(UI.group('Champs du formulaire', fl, { hint: 'Choisissez ce que vous demandez à vos invités.', open: false }));
        box.appendChild(UI.group('Réception des réponses', backend(rerender)));
        var wa = whatsapp(); box.appendChild(UI.group('WhatsApp', wa, { open: false })); setTimeout(function () { var ev = new Event('input'); var i = UI.$('textarea', wa); if (i) i.dispatchEvent(ev); }, 0);
        box.appendChild(UI.group('Protection anti-spam', [
          UI.note('Un champ piège invisible et un délai minimum protègent déjà le formulaire contre les robots.'),
          h('div', { class: 'row' }, [UI.field({ type: 'number', label: 'Délai minimum avant envoi (secondes)', path: R + 'antispam.minSeconds', min: 0, max: 30 }), UI.field({ type: 'number', label: 'Envois max. par appareil et par heure', path: R + 'antispam.maxPerHour', min: 1, max: 20 })]),
          UI.field({ type: 'toggle', label: 'Afficher l’avertissement « mode démonstration » aux invités', path: R + 'demoNotice' })], { open: false }));
        var rs = responses(); box.appendChild(UI.group('Réponses reçues', [rs], { open: true })); rs.reload();
        return box;
      }
      root.appendChild(holder); rerender();
    }
  });
})();
