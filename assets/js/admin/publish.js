/* ==========================================================================
   FP.publish — mise en ligne du faire-part.
   • Publication : un seul commit atomique dans le dépôt GitHub (API Git Data) contenant
     data/site.json, index.html, mariage/<slug>/index.html (balises de partage), 404.html,
     les médias téléversés (assets/uploads/) et l'image de partage (assets/share/og.jpg).
     GitHub Pages republie ensuite automatiquement (≈ 1 min).
   • Secours : export ZIP complet à déposer à la main dans le dépôt (sans jeton).
   Le jeton GitHub est conservé chiffré (FP.vault) ; il n'est envoyé qu'à api.github.com.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {}, U = FP.util, S = FP.store, M = FP.media, A = FP.A, V = FP.vault;
  var API = 'https://api.github.com';

  function b64OfBlob(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1] || ''); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  function sha1Blob(blob) {
    return blob.arrayBuffer().then(function (buf) {
      var head = new TextEncoder().encode('blob ' + buf.byteLength + '\0'), all = new Uint8Array(head.length + buf.byteLength); all.set(head, 0); all.set(new Uint8Array(buf), head.length);
      return crypto.subtle.digest('SHA-1', all).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); });
    });
  }
  function friendly(status, msg) {
    if (status === 401) return 'Jeton GitHub refusé ou expiré. Créez-en un nouveau et enregistrez-le.';
    if (status === 403) return /rate limit/i.test(msg || '') ? 'GitHub limite temporairement les requêtes. Réessayez dans quelques minutes.' : 'Le jeton n’a pas l’autorisation d’écrire dans ce dépôt (permission « Contents : Read and write » requise).';
    if (status === 404) return 'Dépôt ou branche introuvable, ou jeton sans accès à ce dépôt. Vérifiez le nom du dépôt et les accès du jeton.';
    if (status === 409) return 'Le dépôt a changé pendant la publication. Réessayez.';
    if (status === 422) return 'GitHub a refusé la mise à jour' + (msg ? ' (' + msg + ')' : '') + '.';
    return 'Erreur GitHub ' + status + (msg ? ' : ' + msg : '');
  }
  function api(method, path, body, token) {
    return fetch(API + path, { method: method, headers: Object.assign({ Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined })
      .catch(function () { throw new Error('Connexion à GitHub impossible (réseau ?).'); })
      .then(function (r) {
        if (r.ok) return r.status === 204 ? null : r.json();
        return r.json().catch(function () { return {}; }).then(function (j) { var e = new Error(friendly(r.status, j.message)); e.status = r.status; throw e; });
      });
  }
  function slugOk(s) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s || ''); }

  /* ---------- image de partage (1200×630) ---------- */
  function loadImg(url) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = url; }); }
  function ogImage(cfg) {
    var th = FP.resolveTheme(cfg), c = th.colors, W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g = cv.getContext('2d');
    var lines = FP.coupleLines(cfg), when = U.dateFr(cfg.event.date) + ' · ' + U.timeFr(cfg.event.time), pl = cfg.sections.place;
    var heroRef = (cfg.sections.hero.photo || {}).src, custom = cfg.meta.shareImage, jobs = [];
    var df = FP.fontById(th.fonts.display), hf = FP.fontById(th.fonts.heading);
    [df, hf].forEach(function (f) { if (f && f.gf && document.fonts && document.fonts.load) { FP.ui && FP.ui.loadFont(f); jobs.push(document.fonts.load('64px "' + f.name + '"').catch(function () { })); } });
    function src(ref) { return ref ? M.display(ref) : ''; }
    return Promise.all([M.ensure([heroRef, custom].filter(function (r) { return /^idb:/.test(r || ''); })), Promise.race([Promise.all(jobs), new Promise(function (r) { setTimeout(r, 3500); })])]).then(function () {
      return Promise.all([custom ? loadImg(src(custom)) : null, heroRef ? loadImg(src(heroRef)) : null]);
    }).then(function (im) {
      function cover(img, x, y, w, h) { var k = Math.max(w / img.width, h / img.height), sw = w / k, sh = h / k; g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); }
      if (im[0]) { cover(im[0], 0, 0, W, H); return cv; }
      var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, c.primary.bg2 || c.primary.bg); gr.addColorStop(1, c.primary.bg); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = c.border; g.lineWidth = 3; g.strokeRect(26, 26, W - 52, H - 52); g.lineWidth = 1; g.globalAlpha = .6; g.strokeRect(40, 40, W - 80, H - 80); g.globalAlpha = 1;
      var hasPhoto = !!im[1], cx = hasPhoto ? 760 : W / 2;
      if (hasPhoto) { // photo en arche à gauche
        var px = 110, py = 70, pw = 380, ph = 490, r = pw / 2; g.save(); g.beginPath(); g.moveTo(px, py + ph); g.lineTo(px, py + r); g.arc(px + r, py + r, r, Math.PI, 0); g.lineTo(px + pw, py + ph); g.closePath(); g.clip(); cover(im[1], px, py, pw, ph); g.restore();
        g.strokeStyle = c.border; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py + ph); g.lineTo(px, py + r); g.arc(px + r, py + r, r, Math.PI, 0); g.lineTo(px + pw, py + ph); g.closePath(); g.stroke();
      }
      function fit(txt, stack, maxW, start, minS) { var s = start; do { g.font = s + 'px ' + stack; if (g.measureText(txt).width <= maxW) break; s -= 3; } while (s > minS); return s; }
      g.textAlign = 'center'; g.textBaseline = 'middle'; var maxW = hasPhoto ? 560 : 980;
      // 1 à 3 couples : les lignes de prénoms se resserrent pour laisser la place à la date et au lieu
      var nL = Math.min(3, Math.max(1, lines.length)), L = [null, { ys: [262], d: 340, w: 404, p: 462, b: 120, s: 110, m: 44 }, { ys: [222, 298], d: 356, w: 414, p: 468, b: 104, s: 84, m: 38 }, { ys: [190, 262, 334], d: 388, w: 440, p: 494, b: 88, s: 68, m: 32 }][nL];
      g.fillStyle = c.accent; g.font = (nL === 3 ? 32 : 38) + 'px ' + FP.fontStack(th.fonts.arabic); g.fillText('بِسْمِ ٱللَّهِ', cx, L.b);
      g.fillStyle = c.primary.title; var fs0 = Math.min.apply(null, lines.slice(0, 3).map(function (ln) { return fit(ln, FP.fontStack(th.fonts.display), maxW, L.s, L.m); }));   // même taille pour tous les couples
      lines.slice(0, 3).forEach(function (ln, i) { g.font = fs0 + 'px ' + FP.fontStack(th.fonts.display); g.fillText(ln, cx, L.ys[i]); });
      g.strokeStyle = c.ornament; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 90, L.d); g.lineTo(cx + 90, L.d); g.stroke(); g.fillStyle = c.ornament; g.beginPath(); g.moveTo(cx, L.d - 10); g.lineTo(cx + 9, L.d); g.lineTo(cx, L.d + 10); g.lineTo(cx - 9, L.d); g.fill();
      g.fillStyle = c.primary.text; fit(when, FP.fontStack(th.fonts.heading), maxW, nL === 3 ? 34 : 40, 22); g.fillText(when, cx, L.w);
      var place = (pl.name && pl.address && pl.address.toLowerCase().indexOf(pl.name.toLowerCase()) >= 0) ? pl.address : [pl.name, pl.address].filter(Boolean).join(' — '); if (place) { g.globalAlpha = .85; fit(place, FP.fontStack(th.fonts.body), maxW, 28, 16); g.fillText(place, cx, L.p); g.globalAlpha = 1; }
      return cv;
    }).then(function (cv2) { return new Promise(function (res) { cv2.toBlob(function (b) { res(b); }, 'image/jpeg', 0.86); }); });
  }

  /* ---------- configuration du dépôt ---------- */
  function detect() {
    var host = location.hostname, m = /^([^.]+)\.github\.io$/.exec(host), parts = location.pathname.split('/').filter(Boolean), out = { owner: '', repo: '', branch: 'main', siteUrl: '' };
    if (m) {
      out.owner = m[1];
      if (parts[0] && parts[0] !== 'admin' && !/\.html?$/.test(parts[0])) { out.repo = parts[0]; out.siteUrl = 'https://' + host + '/' + parts[0] + '/'; }
      else { out.repo = host; out.siteUrl = 'https://' + host + '/'; }
    } else { out.siteUrl = location.origin + location.pathname.replace(/admin\/?(index\.html)?$/, ''); }
    return out;
  }
  function getConfig() { return S.get('kv', 'gh').then(function (c) { var d = detect(); return Object.assign({}, d, c || {}); }); }
  function saveConfig(c) { return S.set('kv', 'gh', c); }
  function pageUrl(cfg, gh) { var base = (cfg.meta.siteUrl || gh.siteUrl || '').replace(/\/?$/, '/'); return base + 'mariage/' + cfg.meta.slug + '/'; }

  /* ---------- fabrication des fichiers du site ---------- */
  /** Retourne { cfg, files:[{path,text|blob}], map:{ref→chemin}, pageUrl, siteUrl } à partir du brouillon */
  function build(draft, gh, o) {
    o = o || {}; var base = (gh.siteUrl || draft.meta.siteUrl || '').replace(/\/?$/, '/');
    var slug = draft.meta.slug; if (!slugOk(slug)) return Promise.reject(new Error('Le nom du lien (slug) est invalide : utilisez des lettres minuscules, chiffres et tirets.'));
    return M.prepareForPublish(draft).then(function (prep) {
      if (prep.missing.length) throw new Error('Certaines images/sons ajoutés sont introuvables sur cet appareil (' + prep.missing.length + '). Remplacez-les puis réessayez.');
      var cfg = FP.normalize(prep.cfg); cfg.meta.published = o.published !== false; cfg.meta.siteUrl = /^https?:\/\//.test(base) ? base : ''; cfg.meta.rev = Date.now().toString(36); cfg.meta.publishedAt = new Date().toISOString();
      var map = {}; prep.files.forEach(function (f) { map[f.ref] = f.path; });
      return ogImage(cfg.meta.shareImage ? Object.assign({}, cfg, { meta: Object.assign({}, cfg.meta, { shareImage: '' }) }) : cfg).catch(function () { return null; }).then(function (og) {
        var files = [
          { path: 'data/site.json', text: JSON.stringify(cfg, null, 2) + '\n' },
          { path: 'data/site.js', text: U.siteJs(cfg) },
          { path: 'index.html', text: FP.template.page({ base: './', cfg: cfg, siteUrl: base, pagePath: '' }) },
          { path: 'mariage/' + slug + '/index.html', text: FP.template.page({ base: '../../', cfg: cfg, siteUrl: base, pagePath: 'mariage/' + slug + '/' }) },
          { path: '404.html', text: FP.template.notFound(cfg) },
          { path: '.nojekyll', text: '' }
        ];
        if (og) files.push({ path: 'assets/share/og.jpg', blob: og });
        prep.files.forEach(function (f) { files.push({ path: f.path, blob: f.blob }); });
        return { cfg: cfg, files: files, map: map, pageUrl: base + 'mariage/' + slug + '/', siteUrl: base };
      });
    });
  }

  /* ---------- test de connexion ---------- */
  function test(gh, token) {
    if (!gh.owner || !gh.repo) return Promise.reject(new Error('Indiquez le propriétaire et le nom du dépôt.'));
    if (!token) return Promise.reject(new Error('Collez votre jeton GitHub.'));
    return api('GET', '/repos/' + gh.owner + '/' + gh.repo, null, token).then(function (r) {
      return api('GET', '/repos/' + gh.owner + '/' + gh.repo + '/branches/' + encodeURIComponent(gh.branch || r.default_branch), null, token).then(function () {
        return { ok: true, name: r.full_name, private: r.private, branch: gh.branch || r.default_branch, defaultBranch: r.default_branch, push: r.permissions ? !!r.permissions.push : null, hasPages: r.has_pages };
      });
    });
  }

  /* ---------- publication ---------- */
  function publish(o) {
    o = o || {}; var say = o.onStep || function () { };
    var token = V.secrets().ghToken; if (!token) return Promise.reject(new Error('Aucun jeton GitHub enregistré (section « Paramètres de publication »).'));
    var gh, built, branch, parentSha, baseTree, existing = {};
    return getConfig().then(function (c) {
      gh = c; if (!gh.owner || !gh.repo) throw new Error('Indiquez le dépôt GitHub dans « Paramètres de publication ».');
      branch = gh.branch || 'main'; say('Préparation des fichiers…');
      if (o.published === false) A.set('meta.published', false); else A.set('meta.published', true);
      return build(A.cfg, gh, { published: o.published !== false });
    }).then(function (b) {
      built = b; say('Connexion à GitHub…');
      var rp = '/repos/' + gh.owner + '/' + gh.repo;
      return api('GET', rp + '/git/ref/heads/' + encodeURIComponent(branch), null, token).then(function (ref) { parentSha = ref.object.sha; return api('GET', rp + '/git/commits/' + parentSha, null, token); })
        .then(function (cm) { baseTree = cm.tree.sha; return api('GET', rp + '/git/trees/' + baseTree + '?recursive=1', null, token); })
        .then(function (tr) {
          (tr.tree || []).forEach(function (e) { if (e.type === 'blob') existing[e.path] = e.sha; });
          var tree = [], queue = [], keep = {}, n = 0, total = built.files.filter(function (f) { return f.blob; }).length;
          built.files.forEach(function (f) { keep[f.path] = 1; });
          var p = Promise.resolve();
          built.files.forEach(function (f) {
            if (f.text != null) { tree.push({ path: f.path, mode: '100644', type: 'blob', content: f.text }); return; }
            p = p.then(function () {
              return sha1Blob(f.blob).then(function (sha) {
                if (existing[f.path] === sha) { n++; return; }
                say('Envoi des médias (' + (++n) + '/' + total + ')…');
                return b64OfBlob(f.blob).then(function (b64) { return api('POST', rp + '/git/blobs', { content: b64, encoding: 'base64' }, token); }).then(function (bl) { tree.push({ path: f.path, mode: '100644', type: 'blob', sha: bl.sha }); });
              });
            });
          });
          return p.then(function () {
            // nettoie les médias devenus inutiles — mais JAMAIS ceux que la configuration publiée référence encore
            // (cas d'un brouillon rechargé depuis la version en ligne : les médias y sont déjà des chemins, pas des références locales)
            var used = {}; (JSON.stringify(built.cfg).match(/assets\/uploads\/[A-Za-z0-9._-]+/g) || []).forEach(function (u) { used[u] = 1; });
            Object.keys(existing).forEach(function (path) { if (/^assets\/uploads\//.test(path) && !keep[path] && !used[path]) tree.push({ path: path, mode: '100644', type: 'blob', sha: null }); });
            say('Création de la version…');
            return api('POST', rp + '/git/trees', { base_tree: baseTree, tree: tree }, token);
          });
        })
        .then(function (t) { return api('POST', rp + '/git/commits', { message: o.published === false ? 'Faire-part : mise hors ligne' : 'Faire-part : mise à jour du ' + new Date().toLocaleString('fr-FR'), tree: t.sha, parents: [parentSha] }, token); })
        .then(function (cm) { say('Enregistrement dans le dépôt…'); return api('PATCH', rp + '/git/refs/heads/' + encodeURIComponent(branch), { sha: cm.sha }, token).then(function () { return cm; }); });
    }).then(function (cm) {
      A.markPublished(built.cfg, built.map);
      return { commit: cm.sha, url: built.pageUrl, rev: built.cfg.meta.rev, siteUrl: built.siteUrl, published: built.cfg.meta.published };
    });
  }
  /** Attend que GitHub Pages serve la nouvelle version (compare data/site.json) */
  function waitLive(res, onTick, maxMs) {
    var t0 = Date.now(), max = maxMs || 240000;
    return new Promise(function (resolve) {
      (function poll() {
        fetch(res.siteUrl + 'data/site.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (j) {
          if (j && j.meta && j.meta.rev === res.rev) return resolve(true);
          if (Date.now() - t0 > max) return resolve(false);
          onTick && onTick(Math.round((Date.now() - t0) / 1000)); setTimeout(poll, 5000);
        });
      })();
    });
  }

  /* ---------- export ZIP ---------- */
  function exportZip(o) {
    o = o || {}; var say = o.onStep || function () { }, gh;
    return getConfig().then(function (c) { gh = c; say('Préparation des fichiers…'); return build(A.cfg, gh, {}); }).then(function (b) {
      return fetch('../assets/manifest.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return null; }).then(function (mf) {
        var partial = !mf; if (partial) mf = { files: [] };   // dossier ouvert en local : seuls les fichiers modifiés par l'éditeur sont exportés
        var have = {}; b.files.forEach(function (f) { have[f.path] = 1; });
        var list = mf.files.filter(function (f) { return !have[f] && !/^admin\/.*\.map$/.test(f); }), out = [], n = 0, p = Promise.resolve();
        list.forEach(function (path) { p = p.then(function () { say('Récupération des fichiers (' + (++n) + '/' + list.length + ')…'); return fetch('../' + path, { cache: 'no-store' }).then(function (r) { if (!r.ok) return null; return r.arrayBuffer(); }).then(function (buf) { if (buf) out.push({ name: path, data: new Uint8Array(buf) }); }).catch(function () { }); }); });
        return p.then(function () {
          return Promise.all(b.files.map(function (f) { return f.blob ? f.blob.arrayBuffer().then(function (buf) { return { name: f.path, data: new Uint8Array(buf) }; }) : Promise.resolve({ name: f.path, data: f.text }); })).then(function (own) {
            var bytes = FP.zip.build(own.concat(out)); return { blob: new Blob([bytes], { type: 'application/zip' }), count: own.length + out.length, built: b, partial: partial };
          });
        });
      });
    });
  }

  FP.publish = { api: api, detect: detect, getConfig: getConfig, saveConfig: saveConfig, pageUrl: pageUrl, build: build, test: test, publish: publish, waitLive: waitLive, exportZip: exportZip, ogImage: ogImage, slugOk: slugOk };
})();
