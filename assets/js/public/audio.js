/* ==========================================================================
   Musique de fond : jamais d'autoplay. La lecture ne démarre qu'après une
   action explicite (clic sur l'enveloppe, ou bouton lecture). Piste d'intro
   distincte possible (fondu enchaîné), boucle, volume, bouton flottant et
   lecteur « Ma musique d'ambiance » avec barre de progression.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP, U = FP.util, P = FP.pub;
  var A = P.mods.audio = {}, intro = null, main = null, cfg = null, ui = null, uiShown = false, muted = false, userPaused = false, chime = null;

  function mk(src, loop, vol) { var a = new Audio(); a.addEventListener('error', function () { a._err = true; refresh(); }); a.preload = 'none'; a.loop = !!loop; a.volume = vol; a.src = P.media(src); return a; }
  function fmt(t) { if (!isFinite(t)) return '--:--'; var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
  function fade(a, to, ms, done) {
    if (!a) return; var from = a.volume, t0 = performance.now();
    (function step(n) { var k = Math.min(1, (n - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1) requestAnimationFrame(step); else if (done) done(); })(t0);
  }
  function vol() { return muted ? 0 : U.clamp(cfg.music.volume == null ? 0.5 : cfg.music.volume, 0, 1); }

  A.enabled = function () { return cfg && cfg.music.enabled && (P.media(cfg.music.main.src) || P.media(cfg.music.intro.src)); };

  A.setup = function (c) {
    var changed = !cfg || U.same(cfg.music, c.music) === false; cfg = c;
    var m = c.music;
    if (changed) { [intro, main].forEach(function (a) { if (a) { a.pause(); a.src = ''; } }); intro = main = null; }
    if (m.enabled) {
      if (P.media(m.main.src) && !main) { main = mk(m.main.src, m.loop, vol()); main.preload = 'metadata'; main.addEventListener('timeupdate', refresh); main.addEventListener('loadedmetadata', refresh); main.addEventListener('play', refresh); main.addEventListener('pause', refresh); main.addEventListener('ended', refresh); }
      if (P.media(m.intro.src) && !intro && m.intro.src !== m.main.src) intro = mk(m.intro.src, true, vol());
    }
    if (main) main.volume = vol(); if (intro) intro.volume = vol();
    if (m.enabled && m.chime && P.media(m.chime) && !chime) { chime = new Audio(P.media(m.chime)); chime.preload = 'none'; chime.volume = Math.min(1, vol() * 1.2); }
    ui = null; buildStrip(); if (P.state.introDone || P.state.preview) A.showUi();
  };

  function buildStrip() {
    var host = document.getElementById('music-strip'); if (host) host.remove();
    if (!A.enabled() || cfg.music.strip === false || !main) return;
    var sec = document.getElementById('sec-gallery'); if (!sec) { var act = P.activeSections(cfg); sec = document.getElementById('sec-' + act[act.length - 1]); }
    if (!sec) return;
    var d = document.createElement('div'); d.id = 'music-strip'; d.className = 'music-strip tone-primary';
    d.innerHTML = '<button type="button" class="ms-play" aria-label="Lecture / pause">' + P.icon.music + '</button><div class="ms-body"><div class="ms-lbl">' + P.txInline(cfg, 'music.label') + ' <span class="ms-title"></span></div>' +
      '<div class="ms-bar"><input class="ms-seek" type="range" min="0" max="1000" value="0" aria-label="Position dans la musique"><span class="ms-time">0:00 / --:--</span></div></div>' +
      '<button type="button" class="ms-pp" aria-label="Lecture / pause"></button><button type="button" class="ms-vol" aria-label="Couper / remettre le son">' + P.icon.vol + '</button>';
    sec.appendChild(d); ui = d;
    d.querySelector('.ms-title').textContent = cfg.music.main.title ? '· ' + cfg.music.main.title : '';
    d.querySelector('.ms-play').onclick = d.querySelector('.ms-pp').onclick = function () { A.toggle(); };
    d.querySelector('.ms-vol').onclick = function () { muted = !muted; applyVol(); refresh(); };
    var seek = d.querySelector('.ms-seek');
    seek.oninput = function () { if (main && isFinite(main.duration)) main.currentTime = main.duration * seek.value / 1000; };
    refresh();
  }
  function applyVol() { if (main) main.volume = vol(); if (intro) intro.volume = vol(); }
  function playing() { return (main && !main._err && !main.paused) || (intro && !intro._err && !intro.paused); }
  function refresh() {
    var pp = document.querySelector('.mb-pp'), on = playing();
    if (ui) {
      ui.querySelector('.ms-pp').innerHTML = on ? P.icon.pause : P.icon.play; ui.classList.toggle('playing', on);
      ui.querySelector('.ms-vol').innerHTML = muted ? P.icon.mute : P.icon.vol;
      if (main && isFinite(main.duration)) { var s = ui.querySelector('.ms-seek'); if (document.activeElement !== s) s.value = Math.round(main.currentTime / main.duration * 1000); ui.querySelector('.ms-time').textContent = fmt(main.currentTime) + ' / ' + fmt(main.duration); }
    }
    var btn = document.getElementById('music-btn'); if (btn) { btn.classList.toggle('playing', on); btn.querySelector('.mb-pp').innerHTML = on ? P.icon.pause : P.icon.play; btn.setAttribute('aria-pressed', String(on)); }
  }

  A.showUi = function () {
    if (!A.enabled() || uiShown && document.getElementById('music-btn')) return; uiShown = true;
    if (cfg.music.topButton === false) return;
    var b = document.getElementById('music-btn'); if (b) b.remove();
    b = document.createElement('button'); b.id = 'music-btn'; b.type = 'button'; b.className = 'music-btn'; b.setAttribute('aria-label', 'Musique : lecture / pause');
    b.innerHTML = P.icon.music + '<span class="mb-t">Musique</span><span class="mb-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="mb-pp">' + P.icon.play + '</span>';
    b.onclick = function () { A.toggle(); }; document.body.appendChild(b); refresh();
  };

  /** Appelé par un clic de l'invité (ouverture de l'enveloppe) : démarre l'intro musicale. */
  A.startFromGesture = function () {
    if (!A.enabled() || !cfg.music.startOnOpen || userPaused) return;
    var a = intro || main; if (!a) return; a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () { }); refresh();
  };
  A.chime = function () { if (chime && cfg.intro.chime && !muted) { var p = chime.play(); if (p && p.catch) p.catch(function () { }); } };
  /** Passage de la musique d'intro à la musique principale (fondu enchaîné). */
  A.toMain = function () {
    if (!main) return; if (!intro) { refresh(); return; }
    if (!intro.paused) { var was = true; main.volume = 0; var p = main.play(); if (p && p.catch) p.catch(function () { }); fade(main, vol(), 2200); fade(intro, 0, 2200, function () { intro.pause(); intro.volume = vol(); refresh(); }); }
    refresh();
  };
  A.toggle = function () {
    if (!A.enabled()) return;
    if (playing()) { [intro, main].forEach(function (a) { a && a.pause(); }); userPaused = true; }
    else { userPaused = false; var a = P.state.introDone ? (main || intro) : (intro || main); applyVol(); var p = a.play(); if (p && p.catch) p.catch(function () { }); }
    refresh();
  };
  A.stopAll = function () { [intro, main].forEach(function (a) { a && a.pause(); }); refresh(); };
})();
