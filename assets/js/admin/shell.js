/* ==========================================================================
   FP.shell — écrans d'accès (installation, connexion, récupération) puis
   tableau de bord : barre du haut, navigation des 12 sections, panneau
   d'édition + aperçu en direct, verrouillage automatique.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {}, U = FP.util, A = FP.A, V = FP.vault, M = FP.media, S = FP.store, UI = FP.ui, h = UI.h;
  var root, cur = null, pv = null, els = {}, memWarn = false;

  function mount(node) { root.innerHTML = ''; root.appendChild(node); }
  function meter(inp) {
    var bar = h('div', { class: 'meter', 'aria-hidden': 'true' }, [h('i'), h('i'), h('i'), h('i')]), txt = h('small', { class: 'hint', text: 'Au moins 10 caractères. Une phrase de passe longue est idéale.' });
    inp.addEventListener('input', function () { var s = V.strength(inp.value); UI.$$('i', bar).forEach(function (i, k) { i.className = k < s ? 's' + s : ''; }); txt.textContent = inp.value.length < 10 ? 'Au moins 10 caractères (' + inp.value.length + ' saisis).' : ['', 'Faible', 'Correct', 'Bon', 'Excellent'][s] || 'Correct'; });
    return [bar, txt];
  }
  function pw(label, id, auto) { return h('div', { class: 'fld' }, [h('label', { for: id, text: label }), h('input', { id: id, type: 'password', autocomplete: auto || 'current-password', spellcheck: 'false' })]); }
  function card(title, lead, kids) {
    return h('main', { class: 'auth' }, h('div', { class: 'auth-card' }, [h('div', { class: 'auth-mark', 'aria-hidden': 'true', text: '◆' }), h('h1', { text: title }), lead ? h('p', { class: 'lead', text: lead }) : null, kids]));
  }

  /* ------------------------------------------------------------ codes */
  function showRecovery(code, then) {
    var chk = h('input', { type: 'checkbox', id: 'rc-ok' }), go = UI.btn('Continuer', function () { m.close(); then && then(); }, { kind: 'primary', disabled: true }), m;
    chk.addEventListener('change', function () { go.disabled = !chk.checked; });
    var body = h('div', {}, [
      h('p', { text: 'Voici votre code de récupération. Il permet de retrouver l’accès si vous oubliez votre mot de passe. Il ne sera plus jamais affiché : conservez-le hors de cet ordinateur (papier, gestionnaire de mots de passe).' }),
      h('div', { class: 'code', 'aria-label': 'Code de récupération', text: code }),
      h('div', { class: 'row' }, [UI.btn('Copier', function () { UI.copy(code, 'Code copié.'); }, { icon: 'copy', sm: true }), UI.btn('Télécharger en .txt', function () { UI.download('code-de-recuperation-faire-part.txt', new Blob(['Faire-part de mariage — code de récupération administrateur\n\n' + code + '\n\nGardez ce fichier en lieu sûr. Quiconque possède ce code peut redéfinir le mot de passe sur l’appareil où le faire-part est édité.\n'], { type: 'text/plain' })); }, { icon: 'download', sm: true })]),
      h('label', { class: 'chk' }, [chk, h('span', { text: 'J’ai noté ce code dans un endroit sûr.' })])]);
    m = UI.modal({ title: 'Code de récupération', body: body, actions: [go], noClose: true });
  }

  /* ----------------------------------------------------------- écrans */
  function setup() {
    var p1 = pw('Choisissez un mot de passe', 'su-p1', 'new-password'), p2 = pw('Confirmez le mot de passe', 'su-p2', 'new-password'), err = h('p', { class: 'err', role: 'alert' });
    var i1 = UI.$('input', p1), i2 = UI.$('input', p2);
    var form = h('form', { class: 'auth-form', novalidate: true, on: { submit: function (e) {
      e.preventDefault(); err.textContent = '';
      if (i1.value.length < 10) { err.textContent = 'Le mot de passe doit contenir au moins 10 caractères.'; return; }
      if (i1.value !== i2.value) { err.textContent = 'Les deux mots de passe ne sont pas identiques.'; return; }
      btn.disabled = true; btn.firstChild.textContent = 'Création…';
      V.create(i1.value).then(function (code) { showRecovery(code, start); }).catch(function (x) { err.textContent = x.message; btn.disabled = false; });
    } } }, [p1, meter(i1), p2, err]);
    var btn = h('button', { type: 'submit', class: 'btn btn-primary btn-lg' }, h('span', { text: 'Créer mon accès' })); form.appendChild(btn);
    mount(card('Bienvenue — créez votre accès', 'Première utilisation sur cet appareil : choisissez le mot de passe qui protégera l’espace d’édition de votre faire-part.', [form,
      UI.note('Le mot de passe reste sur cet appareil (il n’est jamais envoyé). Il verrouille l’éditeur et le jeton de publication GitHub. Pensez à utiliser le même navigateur pour modifier votre faire-part.')]));
    i1.focus();
  }
  function login(msg) {
    var p = pw('Mot de passe', 'lg-p'), inp = UI.$('input', p), err = h('p', { class: 'err', role: 'alert', text: msg || '' }), btn, tm;
    function wait() { var w = V.waitLeft(); if (w > 0) { err.textContent = 'Trop de tentatives. Patientez ' + w + ' s avant de réessayer.'; btn.disabled = true; clearTimeout(tm); tm = setTimeout(wait, 1000); } else if (btn.disabled && btn.dataset.lock) { btn.disabled = false; err.textContent = ''; delete btn.dataset.lock; } }
    var form = h('form', { class: 'auth-form', novalidate: true, on: { submit: function (e) {
      e.preventDefault(); if (!inp.value) { err.textContent = 'Saisissez votre mot de passe.'; return; } err.textContent = ''; btn.disabled = true;
      V.unlock(inp.value).then(start).catch(function (x) { err.textContent = x.message; inp.value = ''; btn.disabled = false; if (V.waitLeft() > 0) { btn.dataset.lock = '1'; wait(); } inp.focus(); });
    } } }, [p, err]);
    btn = h('button', { type: 'submit', class: 'btn btn-primary btn-lg' }, h('span', { text: 'Se connecter' })); form.appendChild(btn);
    mount(card('Espace administrateur', 'Entrez votre mot de passe pour modifier le faire-part.', [form, h('p', { class: 'auth-links' }, [h('a', { href: '#', text: 'Mot de passe oublié ?', on: { click: function (e) { e.preventDefault(); recover(); } } }), h('a', { href: '../index.html', text: 'Voir le faire-part' })])]));
    inp.focus(); if (V.waitLeft() > 0) { btn.dataset.lock = '1'; wait(); }
  }
  function recover() {
    var c = h('div', { class: 'fld' }, [h('label', { for: 'rc-c', text: 'Code de récupération' }), h('input', { id: 'rc-c', type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'XXXXX-XXXXX-XXXXX-XXXXX' })]);
    var p1 = pw('Nouveau mot de passe', 'rc-p1', 'new-password'), p2 = pw('Confirmez le nouveau mot de passe', 'rc-p2', 'new-password'), err = h('p', { class: 'err', role: 'alert' });
    var ic = UI.$('input', c), i1 = UI.$('input', p1), i2 = UI.$('input', p2), btn;
    var form = h('form', { class: 'auth-form', novalidate: true, on: { submit: function (e) {
      e.preventDefault(); err.textContent = '';
      if (!ic.value.trim()) { err.textContent = 'Saisissez votre code de récupération.'; return; }
      if (i1.value.length < 10) { err.textContent = 'Le nouveau mot de passe doit contenir au moins 10 caractères.'; return; }
      if (i1.value !== i2.value) { err.textContent = 'Les deux mots de passe ne sont pas identiques.'; return; }
      btn.disabled = true; V.recover(ic.value, i1.value).then(function (nc) { showRecovery(nc, start); }).catch(function (x) { err.textContent = x.message; btn.disabled = false; });
    } } }, [c, p1, meter(i1), p2, err]);
    btn = h('button', { type: 'submit', class: 'btn btn-primary btn-lg' }, h('span', { text: 'Redéfinir le mot de passe' })); form.appendChild(btn);
    var last = h('details', { class: 'last-resort' }, [h('summary', { text: 'Je n’ai plus ni mot de passe ni code' }), h('p', { text: 'Dernier recours : vous pouvez effacer l’accès enregistré sur cet appareil et en créer un nouveau. Le brouillon local est supprimé ; le faire-part déjà publié en ligne n’est pas touché (il pourra être rechargé depuis le site publié).' }),
      UI.btn('Effacer l’accès et recommencer', function () { UI.confirm({ title: 'Tout effacer sur cet appareil ?', text: 'Le mot de passe, le jeton GitHub chiffré et le brouillon local seront supprimés. Cette action est définitive.', ok: 'Oui, tout effacer', danger: true }).then(function (y) { if (y) V.wipe().then(function () { location.reload(); }); }); }, { kind: 'danger', sm: true })]);
    mount(card('Récupérer l’accès', 'Saisissez le code de récupération remis lors de la création de l’accès, puis choisissez un nouveau mot de passe.', [form, last, h('p', { class: 'auth-links' }, h('a', { href: '#', text: '← Retour à la connexion', on: { click: function (e) { e.preventDefault(); login(); } } }))]));
    ic.focus();
  }
  function fatal(msg) { mount(card('Accès impossible', msg, null)); }

  /* ------------------------------------------------------------ sécurité */
  function security() {
    var old = pw('Mot de passe actuel', 'sc-o'), n1 = pw('Nouveau mot de passe', 'sc-n1', 'new-password'), n2 = pw('Confirmer le nouveau mot de passe', 'sc-n2', 'new-password'), err = h('p', { class: 'err', role: 'alert' });
    var io = UI.$('input', old), i1 = UI.$('input', n1), i2 = UI.$('input', n2);
    var body = h('div', {}, [
      UI.group('Changer le mot de passe', [old, n1, meter(i1), n2, err, UI.btn('Changer le mot de passe', function () {
        err.textContent = ''; if (i1.value !== i2.value) { err.textContent = 'Les deux mots de passe ne sont pas identiques.'; return; }
        V.changePassword(io.value, i1.value).then(function () { io.value = i1.value = i2.value = ''; UI.toast('Mot de passe modifié.', 'ok'); }).catch(function (x) { err.textContent = x.message; });
      }, { kind: 'primary' })]),
      UI.group('Code de récupération', [h('p', { class: 'hint', text: 'Générez un nouveau code si vous avez perdu l’ancien (l’ancien code cesse alors de fonctionner).' }), UI.btn('Générer un nouveau code', function () { V.regenRecovery().then(function (c) { showRecovery(c); }); }, { icon: 'key' })], { open: false }),
      UI.note('Le mot de passe et le code protègent l’éditeur et le jeton GitHub de cet appareil. Pour qu’une autre personne ne puisse pas modifier votre site, ne partagez jamais votre jeton GitHub.')]);
    UI.modal({ title: 'Sécurité de l’accès', body: body, actions: [UI.btn('Se déconnecter', logout, { icon: 'lock' })] });
  }
  function logout() { A.flush().then(function () { V.lock(); location.reload(); }); }

  /* ------------------------------------------------------------ tableau de bord */
  function start() {
    Promise.all([M.init(), A.init(), S.isMemory()]).then(function (r) { memWarn = r[2]; dash(); }).catch(function (e) { console.error(e); fatal('Le chargement du brouillon a échoué : ' + (e && e.message)); });
  }
  function chipText() {
    var s = A.status(), t = A.state.autoAt ? new Date(A.state.autoAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
    return { k: s.k, t: s.t, sub: A.state.storageOk ? (t ? 'Brouillon conservé sur cet appareil à ' + t : '') : 'Attention : brouillon non conservé (stockage du navigateur indisponible)' };
  }
  function refreshBar() {
    var c = chipText(); els.chip.className = 'chip ' + c.k; els.chipT.textContent = c.t; els.sub.textContent = c.sub;
    if (els.pubBanner) {   // bannière « pas encore chez vos invités »
      var off = (c.k !== 'live') && !(cur && cur.id === 'publish'); els.pubBanner.hidden = !off;
      els.pubTxt.textContent = (c.k === 'dirty' ? 'Pensez à enregistrer. ' : '') + 'Ces modifications ne sont visibles que dans cet aperçu : vos invités voient encore l’ancienne version tant que vous n’avez pas cliqué sur « Publier ».' + (U.isFile() ? ' (Le site est ouvert depuis un dossier de votre ordinateur : la mise en ligne passe par GitHub, voir « Paramètres de publication ».)' : '');
    }
    els.undo.disabled = !A.canUndo(); els.redo.disabled = !A.canRedo(); els.cancel.disabled = !A.isDirty(); els.save.disabled = !A.isDirty();
    els.save.classList.toggle('btn-primary', A.isDirty());
  }
  function go(id, noScroll) {
    var p = FP.panels.filter(function (x) { return x.id === id; })[0] || FP.panels[0]; if (!p) return; cur = p; if (FP.preview) FP.preview.keepIntro = (p.id === 'envelope'); if (els.pubBanner) refreshBar();
    try { sessionStorage.setItem('fp_panel', p.id); } catch (e) { }
    UI.$$('.nav-item', els.nav).forEach(function (b) { var on = b.dataset.id === p.id; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var sc = els.main.scrollTop; els.main.innerHTML = '';
    try { p.render(els.main); } catch (e) { console.error(e); els.main.appendChild(UI.note('Cette section a rencontré une erreur : ' + e.message, 'err')); }
    els.main.scrollTop = noScroll ? sc : 0; els.app.classList.remove('nav-open'); els.main.focus({ preventScroll: true });
    if (!noScroll && p.section) setTimeout(function () { FP.preview.scrollTo(p.section); }, 60);
  }
  function dash() {
    var app = els.app = h('div', { class: 'app', 'data-view': 'edit' });
    var bar = h('header', { class: 'topbar' });
    els.undo = UI.btn('', function () { A.undo(); }, { icon: 'undo', title: 'Annuler la dernière modification', cls: 'btn-ghost' });
    els.redo = UI.btn('', function () { A.redo(); }, { icon: 'redo', title: 'Rétablir', cls: 'btn-ghost' });
    els.cancel = UI.btn('Annuler les modifications', function () { UI.confirm({ title: 'Annuler les modifications ?', text: 'Vous reviendrez à la dernière version enregistrée. (Le bouton « Annuler » de la barre permet aussi de défaire pas à pas.)', ok: 'Annuler les modifications', danger: true }).then(function (y) { if (y) { A.revertToSaved(); UI.toast('Retour à la dernière version enregistrée.', 'ok'); } }); }, { cls: 'btn-ghost hide-sm', sm: true });
    els.save = UI.btn('Enregistrer', function () { A.save().then(function () { UI.toast('Brouillon enregistré. Rien n’est encore publié.', 'ok'); }).catch(function () { UI.toast('Enregistrement impossible : stockage du navigateur indisponible.', 'err'); }); }, { icon: 'save', sm: true, cls: 'btn-save', title: 'Enregistrer le brouillon (Ctrl+S)' });
    els.chipT = h('span'); els.chip = h('div', { class: 'chip', role: 'status' }, [h('i', { 'aria-hidden': 'true' }), els.chipT]); els.sub = h('small', { class: 'chip-sub' });
    var userBtn = UI.btn('', function () { security(); }, { icon: 'lock', title: 'Sécurité et déconnexion', cls: 'btn-ghost' });
    bar.appendChild(UI.btn('', function () { app.classList.toggle('nav-open'); }, { icon: 'menu', title: 'Menu des sections', cls: 'btn-ghost burger' }));
    bar.appendChild(h('div', { class: 'brand' }, [h('span', { class: 'brand-mark', 'aria-hidden': 'true', text: '◆' }), h('span', { class: 'brand-t' }, [h('strong', { text: 'Mon faire-part' }), h('small', { text: 'Tableau de bord' })])]));
    bar.appendChild(h('div', { class: 'chipbox' }, [els.chip, els.sub]));
    bar.appendChild(h('div', { class: 'bar-sp' }));
    [els.undo, els.redo, els.cancel, els.save,
      UI.btn('Aperçu', function () { FP.preview.fullscreen(); }, { icon: 'expand', sm: true, cls: 'hide-sm', title: 'Aperçu plein écran' }),
      UI.btn('Publier', function () { go('publish'); }, { icon: 'upload', kind: 'primary', sm: true, title: 'Aller à la publication' }),
      UI.btn('', function () { window.open('../index.html', '_blank', 'noopener'); }, { icon: 'out', title: 'Ouvrir le faire-part publié', cls: 'btn-ghost hide-sm' }), userBtn].forEach(function (b) { bar.appendChild(b); });
    app.appendChild(bar);
    els.pubTxt = h('span', { class: 'pub-txt' });
    els.pubBanner = h('div', { class: 'banner pub', role: 'status', hidden: true }, [els.pubTxt, UI.btn('Publier maintenant', function () { go('publish'); }, { icon: 'upload', kind: 'primary', sm: true })]);
    app.appendChild(els.pubBanner);
    if (memWarn) app.appendChild(h('div', { class: 'banner warn', role: 'alert', text: 'Le stockage du navigateur est indisponible (navigation privée ?) : vos modifications seront perdues à la fermeture. Utilisez une fenêtre normale.' }));

    var nav = els.nav = h('nav', { class: 'side', 'aria-label': 'Sections' }), list = h('ol', { class: 'nav-list' });
    FP.panels.forEach(function (p) { list.appendChild(h('li', {}, h('button', { type: 'button', class: 'nav-item', 'data-id': p.id, on: { click: function () { go(p.id); } } }, [h('b', { text: p.n }), h('span', { text: p.title })]))); });
    nav.appendChild(list); nav.appendChild(h('p', { class: 'side-foot', text: 'Les modifications s’affichent à droite en direct. Rien n’est visible par vos invités avant d’avoir publié.' }));
    var main = els.main = h('main', { class: 'main', id: 'panel', tabindex: '-1' });
    pv = FP.preview.main = FP.preview.create({ mode: 'desktop' }); var pane = h('aside', { class: 'pane', 'aria-label': 'Aperçu en direct' }, pv.el);
    app.appendChild(h('div', { class: 'body' }, [nav, main, pane]));
    app.appendChild(h('div', { class: 'mtabs', role: 'tablist' }, [['edit', 'Modifier'], ['view', 'Aperçu']].map(function (t) { return h('button', { type: 'button', role: 'tab', 'data-v': t[0], class: t[0] === 'edit' ? 'on' : '', text: t[1], on: { click: function () { app.dataset.view = t[0]; UI.$$('.mtabs button', app).forEach(function (b) { b.classList.toggle('on', b.dataset.v === t[0]); }); setTimeout(function () { pv.layout(); }, 30); } } }); })));
    mount(app);

    A.on('status', refreshBar); A.on('history', refreshBar); A.on('saved', refreshBar);
    A.on('jump', function () { if (cur) go(cur.id, true); });
    refreshBar();
    var start0 = ''; try { start0 = sessionStorage.getItem('fp_panel') || ''; } catch (e) { }
    go(start0 || 'general', true);

    document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (A.isDirty()) els.save.click(); } });
    var last = 0; ['pointerdown', 'keydown', 'input'].forEach(function (ev) { document.addEventListener(ev, function () { var t = Date.now(); if (t - last > 15000) { last = t; V.touch(); } }, true); });
    setInterval(function () { if (V.isUnlocked() && V.idleExpired()) { A.flush().then(function () { V.lock(); location.reload(); }); } }, 30000);
    window.addEventListener('pagehide', function () { A.flush(); });
    FP.shell.ready = true; document.dispatchEvent(new CustomEvent('fp-admin-ready'));
  }

  FP.shell = {
    ready: false, go: go, logout: logout, security: security, showRecovery: showRecovery,
    boot: function () {
      root = document.getElementById('root');
      if (!V.supported()) return fatal('Ce navigateur ne permet pas le chiffrement nécessaire. Ouvrez cette page en HTTPS (le site GitHub Pages l’est automatiquement) avec un navigateur récent.');
      S.persist();
      V.exists().then(function (ex) { if (!ex) return setup(); return V.restore().then(function (ok) { if (ok) start(); else login(); }); }).catch(function (e) { console.error(e); fatal('Erreur de démarrage : ' + (e && e.message)); });
    }
  };
  document.addEventListener('DOMContentLoaded', function () { FP.shell.boot(); });
})();
