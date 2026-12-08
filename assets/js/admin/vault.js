/* ==========================================================================
   FP.vault — accès administrateur sécurisé.
   • Mot de passe → PBKDF2-SHA256 (310 000 itérations) → clé AES-GCM qui déchiffre
     la clé maîtresse (DEK). La DEK chiffre le « coffre » (jeton GitHub, clé admin RSVP).
   • Code de récupération (100 bits) : second moyen de déchiffrer la DEK
     (mot de passe oublié → on en définit un nouveau sans perdre le coffre).
   • Limitation des tentatives (délai croissant), session limitée à l'onglet
     (sessionStorage) avec expiration après inactivité.
   Honnêteté : sur un site statique, c'est le jeton GitHub (chiffré ici, inutilisable
   sans mot de passe) qui protège réellement la publication. Rien ici n'est secret
   côté serveur : le mot de passe protège l'éditeur et le coffre de CET appareil.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {}, S = FP.store;
  var ITER = 310000, KEY = 'vault', IDLE_MS = 30 * 60 * 1000;
  var enc = new TextEncoder(), dec = new TextDecoder();
  var dek = null, secrets = {}, rec = null;

  var b64 = function (u8) { var s = ''; u8 = new Uint8Array(u8); for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); };
  var unb64 = function (s) { var r = atob(s), u = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u; };
  var rnd = function (n) { return crypto.getRandomValues(new Uint8Array(n)); };

  function kdf(secret, salt, iter) {
    return crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: iter || ITER, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function seal(key, bytes) { var iv = rnd(12); return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, bytes).then(function (ct) { return { iv: b64(iv), ct: b64(ct) }; }); }
  function open(key, o) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.ct)); }
  function dekFrom(raw) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt']); }
  function normCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z2-7]/g, ''); }
  function newCode() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = rnd(20), s = '';
    for (var i = 0; i < 20; i++) { s += A[r[i] % A.length]; if (i % 5 === 4 && i < 19) s += '-'; } return s;
  }
  function normCode2(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  /* ----- tentatives ----- */
  function failState() { try { return JSON.parse(localStorage.getItem('fp_fail') || '{}'); } catch (e) { return {}; } }
  function waitLeft() { var f = failState(); return Math.max(0, Math.ceil(((f.until || 0) - Date.now()) / 1000)); }
  function fail() {
    var f = failState(); f.n = (f.n || 0) + 1; if (f.n >= 3) f.until = Date.now() + Math.min(900, 5 * Math.pow(2, f.n - 3)) * 1000;
    try { localStorage.setItem('fp_fail', JSON.stringify(f)); } catch (e) { }
  }
  function okReset() { try { localStorage.removeItem('fp_fail'); } catch (e) { } }

  function persistData(v) {   // ré-chiffre les secrets avec la DEK
    return seal(dek, enc.encode(JSON.stringify(secrets))).then(function (d) { v.data = d; return S.set('kv', KEY, v); });
  }
  function startSession() {
    return crypto.subtle.exportKey('raw', dek).then(function (raw) {
      try { sessionStorage.setItem('fp_sess', JSON.stringify({ k: b64(raw), exp: Date.now() + IDLE_MS })); } catch (e) { }
    });
  }

  var V = FP.vault = {
    supported: function () { return !!(window.crypto && crypto.subtle); },
    exists: function () { return S.get('kv', KEY).then(function (v) { return !!v; }); },
    isUnlocked: function () { return !!dek; },
    secrets: function () { return secrets; },
    waitLeft: waitLeft,
    strength: function (p) { var s = 0; p = p || ''; if (p.length >= 10) s++; if (p.length >= 14) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++; return Math.min(4, s); },

    /** Première installation : crée le mot de passe, retourne le code de récupération (à montrer UNE fois) */
    create: function (password) {
      if (!password || password.length < 10) return Promise.reject(new Error('Le mot de passe doit contenir au moins 10 caractères.'));
      var raw = rnd(32), saltP = rnd(16), saltR = rnd(16), code = newCode(), v = { v: 1, iter: ITER, saltP: b64(saltP), saltR: b64(saltR) };
      secrets = {};
      return dekFrom(raw).then(function (k) { dek = k; return Promise.all([kdf(password, saltP), kdf(normCode2(code), saltR)]); })
        .then(function (ks) { return Promise.all([seal(ks[0], raw), seal(ks[1], raw)]); })
        .then(function (w) { v.wrapP = w[0]; v.wrapR = w[1]; return persistData(v); })
        .then(startSession).then(function () { okReset(); return code; });
    },
    unlock: function (password) {
      if (waitLeft() > 0) return Promise.reject(new Error('Trop de tentatives. Réessayez dans ' + waitLeft() + ' s.'));
      return S.get('kv', KEY).then(function (v) {
        if (!v) throw new Error('Aucun accès configuré.');
        return kdf(password, unb64(v.saltP), v.iter).then(function (k) { return open(k, v.wrapP); })
          .catch(function () { fail(); throw new Error('Mot de passe incorrect.'); })
          .then(function (raw) { return dekFrom(raw); })
          .then(function (k) { dek = k; return open(k, v.data); })
          .then(function (d) { secrets = JSON.parse(dec.decode(d)); okReset(); return startSession(); });
      });
    },
    /** Reprise de session dans le même onglet (sans ressaisir le mot de passe) */
    restore: function () {
      var s; try { s = JSON.parse(sessionStorage.getItem('fp_sess') || 'null'); } catch (e) { }
      if (!s || s.exp < Date.now()) { try { sessionStorage.removeItem('fp_sess'); } catch (e) { } return Promise.resolve(false); }
      return S.get('kv', KEY).then(function (v) {
        if (!v) return false;
        return dekFrom(unb64(s.k)).then(function (k) { dek = k; return open(k, v.data); })
          .then(function (d) { secrets = JSON.parse(dec.decode(d)); return true; }).catch(function () { dek = null; return false; });
      });
    },
    touch: function () { try { var s = JSON.parse(sessionStorage.getItem('fp_sess') || 'null'); if (s) { s.exp = Date.now() + IDLE_MS; sessionStorage.setItem('fp_sess', JSON.stringify(s)); } } catch (e) { } },
    idleExpired: function () { try { var s = JSON.parse(sessionStorage.getItem('fp_sess') || 'null'); return !s || s.exp < Date.now(); } catch (e) { return true; } },
    lock: function () { dek = null; secrets = {}; try { sessionStorage.removeItem('fp_sess'); } catch (e) { } },
    /** Enregistre les secrets (jeton GitHub, clé RSVP…) chiffrés */
    save: function (obj) { if (!dek) return Promise.reject(new Error('Session verrouillée')); Object.assign(secrets, obj); return S.get('kv', KEY).then(function (v) { return persistData(v); }); },
    changePassword: function (oldPw, newPw) {
      if (!newPw || newPw.length < 10) return Promise.reject(new Error('Le nouveau mot de passe doit contenir au moins 10 caractères.'));
      return S.get('kv', KEY).then(function (v) {
        return kdf(oldPw, unb64(v.saltP), v.iter).then(function (k) { return open(k, v.wrapP); }).catch(function () { throw new Error('Ancien mot de passe incorrect.'); })
          .then(function (raw) { var salt = rnd(16); v.saltP = b64(salt); return kdf(newPw, salt, v.iter).then(function (k) { return seal(k, raw); }); })
          .then(function (w) { v.wrapP = w; return S.set('kv', KEY, v); });
      });
    },
    /** Mot de passe oublié : code de récupération + nouveau mot de passe ; retourne un NOUVEAU code */
    recover: function (code, newPw) {
      if (!newPw || newPw.length < 10) return Promise.reject(new Error('Le nouveau mot de passe doit contenir au moins 10 caractères.'));
      if (waitLeft() > 0) return Promise.reject(new Error('Trop de tentatives. Réessayez dans ' + waitLeft() + ' s.'));
      return S.get('kv', KEY).then(function (v) {
        return kdf(normCode2(code), unb64(v.saltR), v.iter).then(function (k) { return open(k, v.wrapR); })
          .catch(function () { fail(); throw new Error('Code de récupération incorrect.'); })
          .then(function (raw) {
            var sp = rnd(16), sr = rnd(16), nc = newCode(); v.saltP = b64(sp); v.saltR = b64(sr);
            return dekFrom(raw).then(function (k) { dek = k; return Promise.all([kdf(newPw, sp, v.iter), kdf(normCode2(nc), sr, v.iter)]); })
              .then(function (ks) { return Promise.all([seal(ks[0], raw), seal(ks[1], raw)]); })
              .then(function (w) { v.wrapP = w[0]; v.wrapR = w[1]; return open(dek, v.data); })
              .then(function (d) { secrets = JSON.parse(dec.decode(d)); return S.set('kv', KEY, v); })
              .then(startSession).then(function () { okReset(); return nc; });
          });
      });
    },
    /** Nouveau code de récupération (session ouverte) */
    regenRecovery: function () {
      return S.get('kv', KEY).then(function (v) {
        var sr = rnd(16), nc = newCode(); v.saltR = b64(sr);
        return crypto.subtle.exportKey('raw', dek).then(function (raw) { return kdf(normCode2(nc), sr, v.iter).then(function (k) { return seal(k, raw); }); })
          .then(function (w) { v.wrapR = w; return S.set('kv', KEY, v); }).then(function () { return nc; });
      });
    },
    /** Dernier recours (mot de passe ET code perdus) : efface le coffre ET le brouillon local. Le site publié n'est pas touché. */
    wipe: function () { return Promise.all([S.del('kv', KEY), S.del('kv', 'draftWork'), S.del('kv', 'draftSaved')]).then(function () { V.lock(); okReset(); }); }
  };
})();
