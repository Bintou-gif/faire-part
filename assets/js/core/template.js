/* ==========================================================================
   FP.template — génère le HTML de la page publique (racine ou /mariage/<slug>/).
   Les balises Open Graph sont STATIQUES (WhatsApp / Facebook n'exécutent pas
   le JavaScript) : elles sont réécrites à chaque publication.
   Utilisé par l'admin (publication) et par tools/build-pages.js (démo).
   ========================================================================== */
(function (root) {
  'use strict';
  var FP = root.FP = root.FP || {};
  var U = FP.util, E = function (s) { return U.esc(s); };

  FP.SCRIPTS = ['assets/js/core/util.js', 'assets/js/core/defaults.js', 'assets/js/core/patterns.js', 'assets/js/public/core.js', 'assets/js/public/sections.js',
    'assets/js/public/gallery.js', 'assets/js/public/rsvp.js', 'assets/js/public/audio.js', 'assets/js/public/petals.js', 'assets/js/public/intro.js'];
  FP.STYLES = ['assets/css/public.css', 'assets/css/intro.css'];
  /* Numéro de version du « moteur » : ajouté aux adresses des scripts/styles pour que les navigateurs
     rechargent les nouveaux fichiers après une mise à jour du site (sinon cache jusqu'à 10 min sur GitHub Pages). */
  FP.BUILD = '20261208';

  FP.template = {
    /** opts: { base: './' | '../../', cfg, siteUrl?: 'https://…/', pagePath?: 'mariage/slug/' } */
    page: function (opts) {
      var cfg = FP.normalize(opts.cfg), th = FP.resolveTheme(cfg), m = cfg.meta, base = opts.base || './';
      var siteUrl = (opts.siteUrl || m.siteUrl || '').replace(/\/?$/, '/'), hasUrl = /^https?:\/\//.test(siteUrl);
      var url = hasUrl ? siteUrl + (opts.pagePath || '') : '', og = hasUrl ? siteUrl + 'assets/share/og.jpg' : '';
      var fontsUrl = FP.googleFontsUrl(FP.usedFontIds(cfg)), names = FP.namesText(cfg), mt = FP.meta(cfg);
      var pl = cfg.sections.place, when = U.dateFr(cfg.event.date) + ' à ' + U.timeFr(cfg.event.time);
      var h = [];
      h.push('<!doctype html>\n<html lang="' + E(m.lang || 'fr') + '">\n<head>\n<meta charset="utf-8">');
      h.push('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
      h.push('<base href="' + E(base) + '">');
      h.push('<title>' + E(mt.pageTitle) + '</title>');
      h.push('<meta name="description" content="' + E(mt.shareDescription) + '">');
      h.push('<meta name="robots" content="noindex,nofollow">');
      h.push('<meta name="theme-color" content="' + E(th.colors.primary.bg) + '">');
      h.push('<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR">');
      h.push('<meta property="og:title" content="' + E(mt.shareTitle) + '"><meta property="og:description" content="' + E(mt.shareDescription) + '">');
      if (url) h.push('<meta property="og:url" content="' + E(url) + '">');
      if (og) h.push('<meta property="og:image" content="' + E(og) + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="' + E(names + ' — ' + U.dateFr(cfg.event.date)) + '">');
      h.push('<meta name="twitter:card" content="' + (og ? 'summary_large_image' : 'summary') + '"><meta name="twitter:title" content="' + E(mt.shareTitle) + '"><meta name="twitter:description" content="' + E(mt.shareDescription) + '">');
      if (og) h.push('<meta name="twitter:image" content="' + E(og) + '">');
      h.push('<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="' + th.colors.primary.bg + '"/><path d="M32 12l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="' + th.colors.accent + '"/></svg>') + '">');
      if (fontsUrl) h.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link id="fp-fonts" rel="stylesheet" href="' + E(fontsUrl) + '">');
      FP.STYLES.forEach(function (s) { h.push('<link rel="stylesheet" href="' + s + '?v=' + FP.BUILD + '">'); });
      h.push('<style>html,body{background:' + th.colors.primary.bg + '}</style>');
      h.push('</head>\n<body>\n<div id="app"></div>');
      h.push('<noscript><main style="font-family:Georgia,serif;text-align:center;padding:40px 20px;color:' + th.colors.primary.text + '"><h1 style="color:' + th.colors.primary.title + '">' + E(names) + '</h1><p>' + E(FP.text(cfg, 'hero.invitation')) + '</p><p><strong>' + E(when) + '</strong></p><p>' + E(pl.address || pl.name) + '</p><p><em>Activez JavaScript pour afficher l’invitation complète.</em></p></main></noscript>');
      FP.SCRIPTS.forEach(function (s) { h.push('<script src="' + s + '?v=' + FP.BUILD + '" defer></script>'); });
      h.push('</body>\n</html>\n');
      return h.join('\n');
    },
    /** page 404 (GitHub Pages) : message sobre, sans casser le lien racine */
    notFound: function (cfg) {
      var th = FP.resolveTheme(FP.normalize(cfg));
      return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page introuvable</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:' + th.colors.primary.bg + ';color:' + th.colors.primary.text + ';font-family:Georgia,serif;text-align:center;padding:24px"><div><h1 style="color:' + th.colors.primary.title + ';font-weight:400">Lien introuvable</h1><p>Ce lien de faire-part n’existe pas ou a changé.<br>Merci de vérifier l’adresse reçue.</p></div></body></html>';
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = FP;
})(typeof window !== 'undefined' ? window : globalThis);
