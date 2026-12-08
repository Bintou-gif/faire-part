/* ==========================================================================
   FP.patterns — motifs géométriques / ornements SVG générés à la volée
   (colorés par le thème). Retournent des URL data:image/svg+xml.
   ========================================================================== */
(function (root) {
  'use strict';
  var FP = root.FP = root.FP || {};
  var P = FP.patterns = {};

  function uri(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg.replace(/\s+/g, ' ').trim()) + '")'; }
  function star8(cx, cy, r1, r2) { // étoile à 8 branches (khatam)
    var pts = []; for (var i = 0; i < 16; i++) { var a = Math.PI / 8 * i - Math.PI / 2, r = i % 2 ? r2 : r1; pts.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2)); }
    return pts.join(' ');
  }

  /** Motif en tuile répétable. kind: star8 | floral | kente | dots | deco | none */
  P.tile = function (kind, color, opacity) {
    var c = color || '#d4af5a', o = opacity == null ? 0.08 : opacity;
    var s;
    if (kind === 'star8') {
      s = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="' + c + '" stroke-width="1" opacity="' + o * 4 + '">' +
        '<polygon points="' + star8(48, 48, 40, 22) + '"/><polygon points="' + star8(48, 48, 26, 14) + '"/>' +
        '<rect x="0" y="0" width="96" height="96" opacity="0"/>' +
        '<path d="M0 0 L24 24 M96 0 L72 24 M0 96 L24 72 M96 96 L72 72" /><circle cx="0" cy="0" r="6"/><circle cx="96" cy="0" r="6"/><circle cx="0" cy="96" r="6"/><circle cx="96" cy="96" r="6"/></svg>';
    } else if (kind === 'floral') {
      s = '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80" fill="' + c + '" opacity="' + o * 3.2 + '">' +
        '<g transform="translate(40 40)">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-9" rx="4.5" ry="9" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="3" fill="none" stroke="' + c + '"/></g>' +
        '<circle cx="0" cy="0" r="2.5"/><circle cx="80" cy="0" r="2.5"/><circle cx="0" cy="80" r="2.5"/><circle cx="80" cy="80" r="2.5"/></svg>';
    } else if (kind === 'kente') {
      s = '<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72" fill="none" stroke="' + c + '" stroke-width="2" opacity="' + o * 4 + '">' +
        '<path d="M0 18 L18 0 L36 18 L54 0 L72 18"/><path d="M0 54 L18 36 L36 54 L54 36 L72 54"/><path d="M0 72 L18 54 L36 72 L54 54 L72 72"/><rect x="30" y="30" width="12" height="12" transform="rotate(45 36 36)"/></svg>';
    } else if (kind === 'dots') {
      s = '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36" fill="' + c + '" opacity="' + o * 4 + '"><circle cx="18" cy="18" r="1.6"/><circle cx="0" cy="0" r="1"/><circle cx="36" cy="0" r="1"/><circle cx="0" cy="36" r="1"/><circle cx="36" cy="36" r="1"/></svg>';
    } else if (kind === 'deco') {
      s = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="' + c + '" stroke-width="1" opacity="' + o * 4 + '">' +
        '<path d="M0 64 A32 32 0 0 1 64 64 M8 64 A24 24 0 0 1 56 64 M16 64 A16 16 0 0 1 48 64 M24 64 A8 8 0 0 1 40 64"/><path d="M32 0 L32 22" /></svg>';
    } else return 'none';
    return uri(s);
  };
  P.tileSize = { star8: 96, floral: 80, kente: 72, dots: 36, deco: 64 };

  /** Séparateur ornemental centré (SVG inline, string). style: islamic | floral | artdeco | africain | minimal */
  P.divider = function (style, color) {
    var c = color || 'currentColor', line = '<line x1="0" y1="12" x2="70" y2="12" stroke="' + c + '" stroke-width="1" opacity=".7"/>';
    var mid;
    if (style === 'floral') mid = '<g transform="translate(110 12)" fill="' + c + '">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="0" cy="-5" rx="2.6" ry="5" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="1.8" fill="none" stroke="' + c + '"/></g>';
    else if (style === 'artdeco') mid = '<path d="M90 12 L110 2 L130 12 L110 22 Z" fill="none" stroke="' + c + '"/><path d="M100 12 L110 7 L120 12 L110 17 Z" fill="' + c + '"/>';
    else if (style === 'africain') mid = '<path d="M90 18 L100 6 L110 18 L120 6 L130 18" fill="none" stroke="' + c + '" stroke-width="1.5"/>';
    else if (style === 'minimal') mid = '<circle cx="110" cy="12" r="2.5" fill="' + c + '"/>';
    else mid = '<polygon points="' + star8(110, 12, 10, 5) + '" fill="none" stroke="' + c + '"/><circle cx="110" cy="12" r="2.2" fill="' + c + '"/>';
    return '<svg class="orn-div" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 24" width="220" height="24" aria-hidden="true">' + line +
      '<line x1="150" y1="12" x2="220" y2="12" stroke="' + c + '" stroke-width="1" opacity=".7"/><circle cx="76" cy="12" r="2" fill="' + c + '"/><circle cx="144" cy="12" r="2" fill="' + c + '"/>' + mid + '</svg>';
  };

  /** Ornement d'angle (SVG string) — filigrane doré discret. */
  P.corner = function (color) {
    var c = color || 'currentColor';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" fill="none" stroke="' + c + '" stroke-width="1.2" aria-hidden="true">' +
      '<path d="M4 116 V30 Q4 4 30 4 H116"/><path d="M14 116 V38 Q14 14 38 14 H116" opacity=".55"/>' +
      '<path d="M4 60 q14 -2 18 -16 q-14 0 -18 16z M60 4 q-2 14 -16 18 q0 -14 16 -16z" fill="' + c + '" opacity=".6"/><circle cx="30" cy="30" r="3" fill="' + c + '"/></svg>';
  };

  /** Arabesque d'enveloppe (motif intérieur, tuile). */
  P.arabesque = function (color, opacity) {
    var c = color || '#c9a24a', o = opacity == null ? 0.35 : opacity;
    return uri('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60" fill="none" stroke="' + c + '" stroke-width=".8" opacity="' + o + '">' +
      '<path d="M30 0 C30 14 46 30 60 30 C46 30 30 46 30 60 C30 46 14 30 0 30 C14 30 30 14 30 0Z"/><circle cx="30" cy="30" r="4"/></svg>');
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = FP;
})(typeof window !== 'undefined' ? window : globalThis);
