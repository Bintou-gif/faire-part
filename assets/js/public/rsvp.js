/* ==========================================================================
   Confirmation de présence : formulaire configurable, anti-spam (piège à robots,
   délai minimal, limite par appareil), envoi vers Google Apps Script (réponses
   privées dans un Google Sheet), mode démo local, bouton WhatsApp honnête.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP, U = FP.util, P = FP.pub, T = P.tx;

  function closed(cfg, s) {
    if (!s.deadline) return false;
    var end = U.zonedToUtcMs(s.deadline, '23:59', cfg.event.timezone);
    return !isNaN(end) && Date.now() > end;
  }
  P.rsvpLocal = function () { try { return JSON.parse(localStorage.getItem('fp_rsvp_local') || '[]'); } catch (e) { return []; } };
  function hasWa(s) { return s.whatsapp && s.whatsapp.enabled && String(s.whatsapp.number || '').replace(/\D/g, '').length >= 6; }

  P.sections.rsvp = function (cfg, s) {
    var f = s.fields, head = T(cfg, 'rsvp.title', 'h2', 'sec-title') + T(cfg, 'rsvp.intro', 'p', 'sec-sub');
    if (closed(cfg, s)) return P.sec(cfg, 'rsvp', head + '<div class="rsvp-card rv">' + T(cfg, 'rsvp.closed', 'p', 'rsvp-closed') + '</div>');
    var be = (s.backend && s.backend.type) || 'local', useForm = be !== 'none';
    var fld = function (k, inner, cls) { return f[k] && f[k].enabled ? '<div class="fld ' + (cls || '') + '" data-f="' + k + '">' + inner + '</div>' : ''; };
    var lab = function (k, extra) { return '<label for="rsvp-' + k + '">' + U.esc(f[k].label) + (f[k].required ? ' <abbr title="obligatoire">*</abbr>' : '') + (extra || '') + '</label>'; };
    var evs = (s.events || []).filter(function (e) { return e.label; });
    var form = !useForm ? '' : '<form class="rsvp-form" novalidate autocomplete="on">' +
      '<div class="hp" aria-hidden="true"><label>Ne pas remplir <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      fld('name', lab('name') + '<input id="rsvp-name" name="name" type="text" maxlength="80" autocomplete="name"' + (f.name.required ? ' required' : '') + '><span class="fld-err" role="alert"></span>') +
      fld('attendance', '<fieldset><legend>' + U.esc(f.attendance.label) + '</legend><label class="radio"><input type="radio" name="attendance" value="yes" checked><span>' + U.esc(f.attendance.yes) + '</span></label><label class="radio"><input type="radio" name="attendance" value="no"><span>' + U.esc(f.attendance.no) + '</span></label></fieldset>') +
      fld('guests', lab('guests') + '<input id="rsvp-guests" name="guests" type="number" inputmode="numeric" min="1" max="' + (+f.guests.max || 10) + '" value="1">', 'if-yes') +
      fld('companions', lab('companions') + '<input id="rsvp-companions" name="companions" type="text" maxlength="200">', 'if-yes') +
      (f.event && f.event.enabled && evs.length >= 2 ? '<div class="fld" data-f="event">' + lab('event') + '<select id="rsvp-event" name="event">' + evs.map(function (e) { return '<option>' + U.esc(e.label) + '</option>'; }).join('') + '</select></div>' : '') +
      fld('message', lab('message') + '<textarea id="rsvp-message" name="message" rows="3" maxlength="' + (+f.message.max || 500) + '"></textarea>') +
      '<div class="rsvp-actions"><button type="submit" class="pill pill-gold">' + P.txInline(cfg, 'rsvp.submit') + '</button>' + (hasWa(s) ? '<button type="button" class="pill pill-wa" data-wa>' + P.icon.wa + P.txInline(cfg, 'rsvp.whatsapp') + '</button>' : '') + '</div>' +
      '<p class="rsvp-note" role="status" aria-live="polite"></p>' +
      (be === 'local' && s.demoNotice !== false ? '<p class="rsvp-demo">Mode démonstration : les réponses restent sur cet appareil et ne sont pas transmises aux mariés tant que l’envoi n’est pas configuré.</p>' : '') + '</form>';
    var waOnly = !useForm ? (hasWa(s) ? '<div class="rsvp-actions"><button type="button" class="pill pill-wa" data-wa>' + P.icon.wa + P.txInline(cfg, 'rsvp.whatsapp') + '</button></div><p class="rsvp-note" role="status" aria-live="polite"></p>' : '<p class="rsvp-note">Merci de contacter directement les mariés pour confirmer votre présence.</p>') : '';
    var dl = s.deadline ? '<p class="rsvp-deadline">Merci de répondre avant le ' + U.esc(U.dateFr(s.deadline)) + '.</p>' : '';
    return P.sec(cfg, 'rsvp', head + '<div class="rsvp-card rv" data-rsvp>' + form + waOnly + dl + '</div>');
  };

  P.inits.rsvp = function (cfg, s, el) {
    var card = el.querySelector('[data-rsvp]'); if (!card) return;
    var form = card.querySelector('form'), note = card.querySelector('.rsvp-note'), t0 = Date.now(), busy = false;
    function say(msg, kind) { if (note) { note.textContent = msg; note.className = 'rsvp-note ' + (kind || ''); } }
    function values() {
      var g = function (n) { var e = form && form.elements[n]; return e ? (e.value || '').trim() : ''; };
      var att = form ? (form.elements.attendance ? (card.querySelector('input[name=attendance]:checked') || {}).value : 'yes') : 'yes';
      return { name: g('name'), attendance: att || 'yes', guests: att === 'no' ? 0 : Math.max(1, Math.min(+(s.fields.guests.max || 10), parseInt(g('guests'), 10) || 1)), companions: att === 'no' ? '' : g('companions'), event: g('event'), message: g('message') };
    }
    if (form) {
      var sync = function () { var no = (card.querySelector('input[name=attendance]:checked') || {}).value === 'no'; card.querySelectorAll('.if-yes').forEach(function (x) { x.hidden = no; }); };
      form.addEventListener('change', sync); sync();
    }
    /* WhatsApp : ouvre seulement l'application, ne prétend JAMAIS qu'une réponse est enregistrée */
    var wa = card.querySelector('[data-wa]');
    if (wa) wa.addEventListener('click', function () {
      var v = values();
      if (form && s.fields.name.required && !v.name) { markErr('name', 'Merci d’indiquer votre nom.'); return; }
      var tpl = s.whatsapp.template || '', rep = {
        maries: FP.namesProse(cfg), date: U.dateFr(cfg.event.date, 'plain'), lieu: cfg.sections.place.name || cfg.sections.place.address || '', nom: v.name || '…',
        nombre: v.attendance === 'no' ? '0' : String(v.guests), presence: v.attendance === 'no' ? 'Non' : 'Oui', message: v.message, accompagnants: v.companions
      };
      if (FP.isMulti(cfg)) tpl = tpl.replace(/au mariage de \{maries\}/g, 'aux mariages de {maries}');
      var text = tpl.replace(/\{(\w+)\}/g, function (m, k) { return rep[k] != null ? rep[k] : m; });
      window.open(U.waLink(s.whatsapp.number, text), '_blank', 'noopener');
      say('WhatsApp s’est ouvert avec un message prérempli. Envoyez-le pour finaliser : votre réponse n’est pas encore enregistrée sur ce site.', 'info');
    });
    if (!form) return;
    function markErr(k, msg) { var f = card.querySelector('[data-f="' + k + '"]'); if (!f) return; f.classList.add('bad'); var e = f.querySelector('.fld-err'); if (e) e.textContent = msg; var i = f.querySelector('input,select,textarea'); if (i) i.focus(); }
    form.addEventListener('input', function (e) { var f = e.target.closest('.fld'); if (f) f.classList.remove('bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      card.querySelectorAll('.fld.bad').forEach(function (x) { x.classList.remove('bad'); });
      var v = values(), hp = form.elements.website && form.elements.website.value;
      if (hp) { say(FP.text(cfg, 'rsvp.thanks'), 'ok'); return; }                                   // robot : on fait semblant
      var min = (s.antispam && s.antispam.minSeconds) || 0;
      if (Date.now() - t0 < min * 1000) { say('Merci de patienter quelques secondes avant d’envoyer.', 'warn'); return; }
      var log = []; try { log = JSON.parse(localStorage.getItem('fp_rsvp_log') || '[]').filter(function (x) { return Date.now() - x < 3600e3; }); } catch (er) { }
      if (log.length >= ((s.antispam && s.antispam.maxPerHour) || 3)) { say('Trop de réponses envoyées depuis cet appareil. Merci de réessayer plus tard.', 'warn'); return; }
      if (s.fields.name.required && !v.name) { markErr('name', 'Merci d’indiquer votre nom et prénom.'); return; }
      var payload = { name: v.name.slice(0, 80), attendance: v.attendance, guests: v.guests, companions: v.companions.slice(0, 200), event: v.event.slice(0, 80), message: v.message.slice(0, +s.fields.message.max || 500), ts: new Date().toISOString() };
      var be = (s.backend && s.backend.type) || 'local', btn = form.querySelector('[type=submit]');
      busy = true; btn.disabled = true; say('Envoi en cours…', 'info');
      var done = function (msg, kind) { busy = false; btn.disabled = false; try { log.push(Date.now()); localStorage.setItem('fp_rsvp_log', JSON.stringify(log)); } catch (er) { } say(msg, kind); if (kind === 'ok') form.reset(); };
      if (be === 'apps-script' && s.backend.url) {
        fetch(s.backend.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), redirect: 'follow' })
          .then(function (r) { return r.json(); })
          .then(function (j) { if (j && j.ok) done(FP.text(cfg, 'rsvp.thanks'), 'ok'); else throw new Error((j && j.error) || 'refus'); })
          .catch(function (err) {
            if (err instanceof TypeError) { // CORS : envoi « à l'aveugle » possible, mais réception non vérifiable
              fetch(s.backend.url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
                .then(function () { done('Votre réponse a été envoyée (la réception n’a pas pu être vérifiée). En cas de doute, utilisez aussi WhatsApp.', 'ok'); })
                .catch(function () { done('Envoi impossible pour le moment (connexion ?). Merci de réessayer ou d’utiliser WhatsApp.', 'err'); });
            } else done('La réponse n’a pas pu être enregistrée (' + (err.message || 'erreur') + '). Merci de réessayer ou d’utiliser WhatsApp.', 'err');
          });
      } else {                                                                                             // mode démo : stockage local uniquement
        try { var arr = P.rsvpLocal(); arr.push(payload); localStorage.setItem('fp_rsvp_local', JSON.stringify(arr)); } catch (er) { }
        done('Mode démonstration : votre réponse est enregistrée sur cet appareil uniquement et n’a pas été transmise aux mariés.', 'ok');
      }
    });
  };
})();
