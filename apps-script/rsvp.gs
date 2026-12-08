/**
 * Faire-part de mariage — réception PRIVÉE des confirmations de présence
 * ----------------------------------------------------------------------
 * À coller dans un projet Google Apps Script (script.google.com) lié à un Google Sheet.
 * Les réponses sont écrites dans la feuille « Réponses » ; seule la personne qui possède
 * la clé administrateur (ci-dessous) peut les lire ou les supprimer depuis l'éditeur.
 * Le public ne peut qu'ENVOYER une réponse : il ne peut jamais lire celles des autres.
 *
 * Déploiement : Déployer ▸ Nouveau déploiement ▸ Type « Application Web »
 *   Exécuter en tant que : Moi        Qui a accès : Tout le monde
 * Copiez ensuite l'URL « …/exec » dans l'éditeur (section Confirmation de présence).
 */
var ADMIN_KEY = '__ADMIN_KEY__';      // clé secrète (générée par l'éditeur) — ne la partagez pas
var NOTIFY_EMAIL = '';                // facultatif : une adresse e-mail pour être prévenu(e) à chaque réponse
var SHEET_NAME = 'Réponses';
var HEADERS = ['Reçue le', 'Nom', 'Présence', 'Personnes', 'Accompagnants', 'Cérémonie', 'Message', 'ID'];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold'); }
  return sh;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean_(v, max) {                      // texte brut, limité, sans injection de formule
  v = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function isAdmin_(key) { return ADMIN_KEY && ADMIN_KEY.indexOf('__') !== 0 && key === ADMIN_KEY; }

function doGet(e) {                            // simple test de disponibilité (aucune donnée n'est exposée)
  return out_({ ok: true, service: 'faire-part-rsvp' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    /* ---- actions réservées à l'administrateur ---- */
    if (d.action === 'ping') return out_({ ok: true, service: 'faire-part-rsvp', admin: isAdmin_(d.key) });
    if (d.action === 'list') {
      if (!isAdmin_(d.key)) return out_({ ok: false, error: 'clé invalide' });
      var sh = sheet_(), vals = sh.getDataRange().getValues(), rows = [];
      for (var i = 1; i < vals.length; i++) rows.push({ ts: vals[i][0] instanceof Date ? vals[i][0].toISOString() : String(vals[i][0]), name: vals[i][1], attendance: vals[i][2] === 'Oui' ? 'yes' : (vals[i][2] === 'Non' ? 'no' : String(vals[i][2])), guests: Number(vals[i][3]) || 0, companions: vals[i][4], event: vals[i][5], message: vals[i][6], id: vals[i][7] });
      return out_({ ok: true, rows: rows });
    }
    if (d.action === 'delete') {
      if (!isAdmin_(d.key)) return out_({ ok: false, error: 'clé invalide' });
      var s2 = sheet_(), v2 = s2.getDataRange().getValues();
      for (var j = v2.length - 1; j >= 1; j--) if (String(v2[j][7]) === String(d.id)) { s2.deleteRow(j + 1); return out_({ ok: true }); }
      return out_({ ok: false, error: 'introuvable' });
    }

    /* ---- réponse d'un invité ---- */
    var name = clean_(d.name, 80);
    var att = d.attendance === 'no' ? 'Non' : 'Oui';
    var guests = att === 'Non' ? 0 : Math.max(1, Math.min(50, parseInt(d.guests, 10) || 1));
    if (!name) return out_({ ok: false, error: 'nom manquant' });
    var comp = clean_(d.companions, 200), ev = clean_(d.event, 80), msg = clean_(d.message, 1000);

    var sheet = sheet_(), last = sheet.getLastRow();
    if (last > 1) {                            // anti-doublon : même réponse dans les 2 dernières minutes
      var start = Math.max(2, last - 19), recent = sheet.getRange(start, 1, last - start + 1, 8).getValues(), now = Date.now();
      for (var k = 0; k < recent.length; k++) {
        var t = recent[k][0] instanceof Date ? recent[k][0].getTime() : 0;
        if (now - t < 120000 && recent[k][1] === name && recent[k][2] === att && String(recent[k][6]) === msg) return out_({ ok: true, duplicate: true });
      }
    }
    sheet.appendRow([new Date(), name, att, guests, comp, ev, msg, Utilities.getUuid()]);
    if (NOTIFY_EMAIL) { try { MailApp.sendEmail(NOTIFY_EMAIL, 'Nouvelle réponse au faire-part : ' + name, name + ' — ' + att + (att === 'Oui' ? ' (' + guests + ' pers.)' : '') + (msg ? '\n\n' + msg : '')); } catch (x) { } }
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: 'erreur serveur' });
  } finally {
    try { lock.releaseLock(); } catch (x) { }
  }
}
