/* ==========================================================================
   FP.media — médiathèque de l'admin.
   Les fichiers ajoutés sont traités dans le navigateur (images réduites à 1920 px +
   miniature 640 px ; vidéos conservées telles quelles + image d'affiche ; audio vérifié)
   puis conservés dans IndexedDB. La config y fait référence par « idb:<id> » ;
   à la publication, chaque fichier est envoyé dans assets/uploads/ et la référence remplacée.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {}, U = FP.util, S = FP.store;
  var LIM = { image: 30 * 1048576, video: 40 * 1048576, audio: 15 * 1048576 };
  var idx = [], urls = {}, loaded = false;

  function ext(mime) { return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/webm': 'weba' }[mime] || 'bin'; }
  function saveIndex() { return S.set('kv', 'mediaIndex', idx); }
  function toBlob(canvas, type, q) { return new Promise(function (res) { canvas.toBlob(function (b) { res(b); }, type, q); }); }
  function newId() { return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function put(key, blob) { return S.set('media', key, blob).then(function () { urls[key] = URL.createObjectURL(blob); }); }

  function decode(file) {
    if (window.createImageBitmap) return createImageBitmap(file).catch(function () { return viaImg(file); });
    return viaImg(file);
  }
  function viaImg(file) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('decode')); }; im.src = u;
    });
  }
  function hasAlpha(img) {
    try {
      var c = document.createElement('canvas'); c.width = c.height = 48; var x = c.getContext('2d'); x.drawImage(img, 0, 0, 48, 48);
      var d = x.getImageData(0, 0, 48, 48).data; for (var i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
    } catch (e) { }
    return false;
  }
  function scaled(img, edge, png, q) {
    var w = img.width || img.naturalWidth, h = img.height || img.naturalHeight, k = Math.min(1, edge / Math.max(w, h));
    var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    var x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
    x.drawImage(img, 0, 0, c.width, c.height);
    return toBlob(c, png ? 'image/png' : 'image/jpeg', q || 0.84).then(function (b) { return { blob: b, w: c.width, h: c.height }; });
  }
  function videoInfo(url) {
    return new Promise(function (res) {
      var v = document.createElement('video'), done = false;
      v.muted = true; v.playsInline = true; v.preload = 'metadata'; v.crossOrigin = 'anonymous';
      function fin(o) { if (done) return; done = true; v.removeAttribute('src'); v.load(); res(o); }
      var to = setTimeout(function () { fin({ duration: 0, w: 0, h: 0, poster: null }); }, 9000);
      v.onerror = function () { clearTimeout(to); fin(null); };
      v.onloadedmetadata = function () { try { v.currentTime = Math.min(1, (v.duration || 2) / 3); } catch (e) { clearTimeout(to); fin({ duration: v.duration, w: v.videoWidth, h: v.videoHeight, poster: null }); } };
      v.onseeked = function () {
        clearTimeout(to);
        try {
          var k = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
          c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
          toBlob(c, 'image/jpeg', 0.8).then(function (b) { fin({ duration: v.duration, w: v.videoWidth, h: v.videoHeight, poster: b }); });
        } catch (e) { fin({ duration: v.duration, w: v.videoWidth, h: v.videoHeight, poster: null }); }
      };
      v.src = url;
    });
  }
  function audioInfo(url) {
    return new Promise(function (res) {
      var a = new Audio(); a.preload = 'metadata'; var to = setTimeout(function () { res(null); }, 8000);
      a.onloadedmetadata = function () { clearTimeout(to); res({ duration: a.duration }); }; a.onerror = function () { clearTimeout(to); res(null); }; a.src = url;
    });
  }

  var M = FP.media = {
    LIM: LIM,
    init: function () {
      if (loaded) return Promise.resolve();
      return S.get('kv', 'mediaIndex').then(function (v) { idx = v || []; loaded = true; });
    },
    list: function (kind) { return idx.filter(function (m) { return !kind || m.kind === kind; }).sort(function (a, b) { return b.created - a.created; }); },
    meta: function (id) { for (var i = 0; i < idx.length; i++) if (idx[i].id === id) return idx[i]; return null; },
    idOf: function (ref) { return String(ref || '').replace(/^idb:/, '').replace(/\.(sm|poster)$/, ''); },

    /** Ajoute une image : retourne {id, src, srcSm, w, h} */
    addImage: function (file, opt) {
      opt = opt || {};
      if (!/^image\/(jpeg|png|webp|gif|avif|bmp)$/.test(file.type)) return Promise.reject(new Error('Format d’image non pris en charge (utilisez JPG, PNG ou WebP). Les photos HEIC doivent d’abord être converties en JPG.'));
      if (file.size > LIM.image) return Promise.reject(new Error('Image trop lourde (' + U.bytes(file.size) + '). Maximum : ' + U.bytes(LIM.image) + '.'));
      var id = newId(), meta;
      return decode(file).catch(function () { throw new Error('Impossible de lire cette image (fichier abîmé ?).'); }).then(function (img) {
        var png = file.type !== 'image/jpeg' && (opt.png || (file.type !== 'image/avif' && hasAlpha(img)));
        return Promise.all([scaled(img, opt.maxEdge || 1920, png, 0.84), scaled(img, 640, png, 0.8)]).then(function (r) {
          meta = { id: id, kind: 'image', name: file.name, mime: r[0].blob.type, size: r[0].blob.size, w: r[0].w, h: r[0].h, created: Date.now(), sm: true };
          return Promise.all([put(id, r[0].blob), put(id + '.sm', r[1].blob)]);
        });
      }).then(function () { idx.push(meta); return saveIndex(); }).then(function () { return { id: id, src: 'idb:' + id, srcSm: 'idb:' + id + '.sm', w: meta.w, h: meta.h, name: file.name }; });
    },
    /** Ajoute une vidéo : retourne {id, src, poster, duration} */
    addVideo: function (file) {
      if (!/^video\/(mp4|webm|quicktime)$/.test(file.type)) return Promise.reject(new Error('Format vidéo non pris en charge (utilisez MP4 ou WebM).'));
      if (file.size > LIM.video) return Promise.reject(new Error('Vidéo trop lourde (' + U.bytes(file.size) + '). Maximum : ' + U.bytes(LIM.video) + '. Réduisez-la (résolution 720p suffit) avant de l’ajouter.'));
      var id = newId(), u = URL.createObjectURL(file), meta, info;
      return videoInfo(u).then(function (i) {
        if (!i) throw new Error('Cette vidéo ne peut pas être lue par le navigateur (essayez le format MP4 H.264).');
        info = i; meta = { id: id, kind: 'video', name: file.name, mime: file.type === 'video/quicktime' ? 'video/mp4' : file.type, size: file.size, w: i.w, h: i.h, duration: i.duration, created: Date.now(), poster: !!i.poster };
        var ps = [put(id, new Blob([file], { type: meta.mime }))]; if (i.poster) ps.push(put(id + '.poster', i.poster)); return Promise.all(ps);
      }).then(function () { URL.revokeObjectURL(u); idx.push(meta); return saveIndex(); })
        .then(function () { return { id: id, src: 'idb:' + id, poster: info.poster ? 'idb:' + id + '.poster' : '', duration: info.duration, name: file.name, size: file.size }; });
    },
    /** Ajoute un fichier audio (l'utilisateur doit avoir confirmé qu'il en détient les droits) */
    addAudio: function (file, rights) {
      if (!rights) return Promise.reject(new Error('Cochez la case confirmant que vous avez le droit d’utiliser ce morceau.'));
      if (!/^audio\//.test(file.type) && !/\.(mp3|m4a|aac|ogg|wav)$/i.test(file.name)) return Promise.reject(new Error('Format audio non pris en charge (MP3, M4A, OGG ou WAV).'));
      if (file.size > LIM.audio) return Promise.reject(new Error('Fichier audio trop lourd (' + U.bytes(file.size) + '). Maximum : ' + U.bytes(LIM.audio) + '.'));
      var id = newId(), mime = /^audio\//.test(file.type) ? file.type : 'audio/mpeg', u = URL.createObjectURL(file), meta;
      return audioInfo(u).then(function (i) {
        URL.revokeObjectURL(u); if (!i) throw new Error('Ce fichier audio ne peut pas être lu par le navigateur.');
        meta = { id: id, kind: 'audio', name: file.name, mime: mime, size: file.size, duration: i.duration, created: Date.now(), rights: true };
        return put(id, new Blob([file], { type: mime }));
      }).then(function () { idx.push(meta); return saveIndex(); }).then(function () { return { id: id, src: 'idb:' + id, duration: meta.duration, name: file.name }; });
    },
    /** Supprime de la médiathèque (la config n'est pas modifiée : utiliser usage() avant) */
    remove: function (id) {
      var keys = [id, id + '.sm', id + '.poster'];
      keys.forEach(function (k) { if (urls[k]) { URL.revokeObjectURL(urls[k]); delete urls[k]; } });
      idx = idx.filter(function (m) { return m.id !== id; });
      return Promise.all(keys.map(function (k) { return S.del('media', k); })).then(saveIndex);
    },
    rename: function (id, name) { var m = M.meta(id); if (m) { m.name = name; return saveIndex(); } return Promise.resolve(); },

    /** Références idb:… présentes dans une config */
    refsIn: function (cfg) {
      var out = {}, s = JSON.stringify(cfg), re = /"(idb:[A-Za-z0-9]+(?:\.(?:sm|poster))?)"/g, m;
      while ((m = re.exec(s))) out[m[1]] = 1; return Object.keys(out);
    },
    usage: function (id, cfg) {
      var s = JSON.stringify(cfg || FP.A.cfg), n = 0;
      ['idb:' + id, 'idb:' + id + '.sm', 'idb:' + id + '.poster'].forEach(function (r) { n += s.split('"' + r + '"').length - 1; });
      return n;
    },
    /** URL d'objet pour une référence (si déjà chargée) */
    url: function (ref) { return urls[String(ref).replace(/^idb:/, '')] || ''; },
    /** Table ref → URL d'objet pour toutes les références de la config (charge les blobs manquants) */
    urlMap: function (cfg) {
      var refs = M.refsIn(cfg || FP.A.cfg), map = {}, miss = [];
      refs.forEach(function (r) { var k = r.slice(4); if (urls[k]) map[r] = urls[k]; else miss.push(k); });
      if (!miss.length) return Promise.resolve(map);
      return Promise.all(miss.map(function (k) { return S.get('media', k).then(function (b) { if (b) { urls[k] = URL.createObjectURL(b); map['idb:' + k] = urls[k]; } }); })).then(function () { return map; });
    },
    /** Aperçu (images) : renvoie une URL affichable pour un chemin relatif OU une référence idb */
    display: function (ref) {
      if (!ref) return '';
      if (/^idb:/.test(ref)) return M.url(ref);
      return /^(https?:|data:|blob:)/.test(ref) ? ref : '../' + ref;
    },
    ensure: function (refs) { return Promise.all((refs || []).map(function (r) { var k = String(r).slice(4); return urls[k] ? 0 : S.get('media', k).then(function (b) { if (b) urls[k] = URL.createObjectURL(b); }); })); },

    /** Prépare la publication : remplace chaque idb:… par assets/uploads/… et renvoie les fichiers à envoyer */
    prepareForPublish: function (cfg) {
      var refs = M.refsIn(cfg), files = [], map = {}, c = U.clone(cfg);
      return Promise.all(refs.map(function (r) {
        var k = r.slice(4), base = k.replace(/\.(sm|poster)$/, ''), suf = /\.sm$/.test(k) ? '-sm' : /\.poster$/.test(k) ? '-poster' : '';
        return S.get('media', k).then(function (b) {
          if (!b) return; var path = 'assets/uploads/' + base + suf + '.' + ext(b.type); map[r] = path; files.push({ path: path, blob: b, ref: r });
        });
      })).then(function () {
        var s = JSON.stringify(c); Object.keys(map).forEach(function (r) { s = s.split('"' + r + '"').join('"' + map[r] + '"'); });
        var missing = M.refsIn(JSON.parse(s)); return { cfg: JSON.parse(s), files: files, missing: missing };
      });
    },
    /** Médiathèque « par défaut » (démo), filtrée par type */
    demo: function (kind) { var d = FP.defaultMedia; return kind === 'video' ? d.videos : kind === 'audio' ? d.audio : kind === 'deco' ? d.deco : d.images; },
    usageInfo: function () { return S.usage(); },
    ext: ext
  };
})();
