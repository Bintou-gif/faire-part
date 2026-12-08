/* Panneau 6 — Date, heure, fuseau horaire et compte à rebours */
(function () {
  'use strict';
  var FP = window.FP, UI = FP.ui, A = FP.A, h = UI.h, U = FP.util;
  var TZ = [['Africa/Bamako', 'Bamako (Mali) — GMT'], ['Africa/Abidjan', 'Abidjan (Côte d’Ivoire) — GMT'], ['Africa/Dakar', 'Dakar (Sénégal) — GMT'], ['Africa/Ouagadougou', 'Ouagadougou (Burkina Faso) — GMT'], ['Africa/Conakry', 'Conakry (Guinée) — GMT'], ['Africa/Niamey', 'Niamey (Niger) — GMT+1'], ['Africa/Lagos', 'Lagos (Nigeria) — GMT+1'], ['Africa/Casablanca', 'Casablanca (Maroc)'], ['Africa/Algiers', 'Alger (Algérie) — GMT+1'], ['Africa/Tunis', 'Tunis (Tunisie) — GMT+1'], ['Africa/Cairo', 'Le Caire (Égypte)'], ['Africa/Nairobi', 'Nairobi (Kenya) — GMT+3'], ['Africa/Johannesburg', 'Johannesburg — GMT+2'], ['Europe/Paris', 'Paris (France)'], ['Europe/Brussels', 'Bruxelles (Belgique)'], ['Europe/London', 'Londres (Royaume-Uni)'], ['Europe/Madrid', 'Madrid (Espagne)'], ['Europe/Rome', 'Rome (Italie)'], ['America/Toronto', 'Toronto / Montréal'], ['America/New_York', 'New York (États-Unis, Est)'], ['Asia/Dubai', 'Dubaï (Émirats)'], ['Asia/Riyadh', 'Riyad (Arabie saoudite)'], ['Asia/Istanbul', 'Istanbul (Turquie)'], ['UTC', 'Temps universel (UTC)']];
  function tzOk(z) { try { new Intl.DateTimeFormat('fr', { timeZone: z }); return true; } catch (e) { return false; } }

  FP.registerPanel({
    id: 'date', n: 6, title: 'Date et compte à rebours', section: 'countdown',
    render: function (root) {
      root.appendChild(UI.head('Date, heure et compte à rebours', 'La date et l’heure servent à la présentation, au compte à rebours, à la section « Lieu » et au message de confirmation.'));
      var sum = h('div', { class: 'note' }), cd = h('div', { class: 'cd-live' });
      function upd() {
        var e = A.cfg.event, ms = FP.eventMs(A.cfg), ok = isFinite(ms) && e.date && /^\d{1,2}:\d{2}/.test(e.time || '');
        sum.className = 'note' + (ok ? '' : ' err'); sum.innerHTML = '';
        if (!ok) { sum.appendChild(h('span', { text: 'Date ou heure invalide : vérifiez les champs ci-dessous.' })); cd.textContent = ''; return; }
        var tzLabel = (TZ.filter(function (t) { return t[0] === e.timezone; })[0] || [0, e.timezone])[1];
        sum.appendChild(h('span', {}, [h('strong', { text: U.dateFr(e.date) + ' à ' + U.timeFr(e.time, e.timeFormat === 'spaced' ? 'spaced' : '') }), ' — fuseau : ' + tzLabel]));
        var c = U.countdown(ms); cd.textContent = c.done ? 'Cette date est déjà passée : le message « après la date » sera affiché.' : 'Dans ' + c.days + ' j ' + c.hours + ' h ' + c.minutes + ' min.';
      }
      root.appendChild(sum); root.appendChild(cd);
      root.appendChild(UI.group('Date et heure du mariage', [
        h('div', { class: 'row' }, [UI.field({ type: 'date', label: 'Date', path: 'event.date', onChange: upd }), UI.field({ type: 'time', label: 'Heure de début', path: 'event.time', onChange: upd })]),
        UI.field({ type: 'select', label: 'Fuseau horaire du lieu', path: 'event.timezone', options: (TZ.some(function (t) { return t[0] === A.cfg.event.timezone; }) ? TZ : TZ.concat([[A.cfg.event.timezone, A.cfg.event.timezone]])), onChange: upd, hint: 'Le compte à rebours se règle sur l’heure locale du lieu, quel que soit le pays de l’invité.' }),
        UI.field({ type: 'text', label: 'Autre fuseau (nom IANA, ex. Africa/Dakar)', get: function () { return ''; }, set: function (v) { v = (v || '').trim(); if (v && tzOk(v)) { A.set('event.timezone', v); upd(); } }, placeholder: 'Facultatif', hint: 'Remplit le fuseau ci-dessus si le nom est valide.' }),
        UI.field({ type: 'seg', label: 'Écriture de l’heure', path: 'event.timeFormat', options: [['compact', '16h00'], ['spaced', '16 h 00']], onChange: upd })]));
      root.appendChild(UI.group('Compte à rebours', [
        UI.field({ type: 'toggle', label: 'Afficher la section « Compte à rebours »', path: 'sections.countdown.enabled' }),
        UI.field({ type: 'seg', label: 'Style', path: 'sections.countdown.style', options: [['ornate', 'Cercles dorés'], ['oval', 'Ovales dorés'], ['flip', 'Cartes'], ['minimal', 'Minimal']] }),
        UI.field({ type: 'toggle', label: 'Afficher le titre', path: 'sections.countdown.showTitle', def: true }),
        textField('countdown.title', 'Titre', false), textField('countdown.done', 'Message affiché après la date du mariage', true),
        UI.field({ type: 'toggle', label: 'Décorations (alliances, lanterne)', get: function () { return A.get('decor.rings.enabled') && A.get('decor.lantern.enabled'); }, set: function (v) { A.set('decor.rings.enabled', v); A.set('decor.lantern.enabled', v); } })]));
      root.appendChild(UI.note('Les libellés « Jours / Heures / Minutes / Secondes » se modifient dans « Textes et typographies ».'));
      upd();
    }
  });
  function textField(id, label, multi) {
    return UI.field({ type: multi ? 'area' : 'text', label: label, rows: 2, maxlength: 300, get: function () { return FP.text(A.cfg, id); }, set: function (v) { A.update(function (c) { (c.texts[id] = c.texts[id] || FP.blankText(FP.textBlockById(id))).t = v; }, 'tx:' + id + ':t'); } });
  }
})();
