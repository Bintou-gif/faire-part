/* ==========================================================================
   FP.qr — générateur de QR code (mode octets, correction d'erreur M,
   versions 1 à 14). Sans dépendance. Algorithme standard ISO/IEC 18004.
   FP.qr.make(texte) → { size, modules[y][x] } ; FP.qr.svg(texte, opts) → chaîne SVG
   ========================================================================== */
(function (root) {
  'use strict';
  var FP = root.FP = root.FP || {};
  var ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24];   // niveau M, index = version
  var NUM_BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9];
  var MAX_VER = 14;

  function rawModules(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function dataCodewords(v) { return Math.floor(rawModules(v) / 8) - ECC_PER_BLOCK[v] * NUM_BLOCKS[v]; }
  function alignPositions(v) {
    if (v === 1) return [];
    var n = Math.floor(v / 7) + 2, size = v * 4 + 17, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, res = [6];
    for (var pos = size - 7; res.length < n; pos -= step) res.splice(1, 0, pos);
    return res;
  }

  /* --- Reed-Solomon sur GF(256) / 0x11D --- */
  function gfMul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; }
  function rsDivisor(deg) {
    var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1);
    var root = 1;
    for (var i2 = 0; i2 < deg; i2++) {
      for (var j = 0; j < r.length; j++) { r[j] = gfMul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      root = gfMul(root, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    var res = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ res.shift(); res.push(0);
      div.forEach(function (c, i) { res[i] ^= gfMul(c, f); });
    });
    return res;
  }

  function utf8(str) { return Array.prototype.slice.call(new TextEncoder().encode(str)); }
  function bit(x, i) { return ((x >>> i) & 1) !== 0; }

  function make(text) {
    var bytes = utf8(String(text)), ver, cap;
    for (ver = 1; ver <= MAX_VER; ver++) {
      var ccBits = ver < 10 ? 8 : 16, used = 4 + ccBits + bytes.length * 8;
      if (used <= dataCodewords(ver) * 8) break;
    }
    if (ver > MAX_VER) throw new Error('Texte trop long pour le QR code');
    cap = dataCodewords(ver) * 8;
    /* flux de bits */
    var bits = [];
    function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    push(4, 4); push(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(function (b) { push(b, 8); });
    push(0, Math.min(4, cap - bits.length));
    push(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) push(pad, 8);
    var data = []; for (var i = 0; i < bits.length; i += 8) { var v = 0; for (var k = 0; k < 8; k++) v = (v << 1) | bits[i + k]; data.push(v); }
    /* blocs + ECC + entrelacement */
    var nb = NUM_BLOCKS[ver], eccLen = ECC_PER_BLOCK[ver], raw = Math.floor(rawModules(ver) / 8);
    var nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), blocks = [], div = rsDivisor(eccLen);
    for (var b = 0, pos = 0; b < nb; b++) {
      var dat = data.slice(pos, pos + shortLen - eccLen + (b < nShort ? 0 : 1)); pos += dat.length;
      var ecc = rsRemainder(dat, div); if (b < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var all = [];
    for (var c = 0; c < blocks[0].length; c++) blocks.forEach(function (blk, j) { if (c !== shortLen - eccLen || j >= nShort) all.push(blk[c]); });

    /* matrice */
    var size = ver * 4 + 17, mod = [], fn = [];
    for (var y = 0; y < size; y++) { mod.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
    function setFn(x, y, dark) { mod[y][x] = dark; fn[y][x] = true; }
    for (var t = 0; t < size; t++) { setFn(6, t, t % 2 === 0); setFn(t, 6, t % 2 === 0); }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var ap = alignPositions(ver), na = ap.length;
    for (var a = 0; a < na; a++) for (var bb = 0; bb < na; bb++) {
      if ((a === 0 && bb === 0) || (a === 0 && bb === na - 1) || (a === na - 1 && bb === 0)) continue;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setFn(ap[a] + dx, ap[bb] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    function formatBits(mask) {
      var d = (0 << 3) | mask, rem = d; // niveau M = 0
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      return ((d << 10) | rem) ^ 0x5412;
    }
    function drawFormat(mask) {
      var bs = formatBits(mask), i;
      for (i = 0; i <= 5; i++) setFn(8, i, bit(bs, i));
      setFn(8, 7, bit(bs, 6)); setFn(8, 8, bit(bs, 7)); setFn(7, 8, bit(bs, 8));
      for (i = 9; i < 15; i++) setFn(14 - i, 8, bit(bs, i));
      for (i = 0; i < 8; i++) setFn(size - 1 - i, 8, bit(bs, i));
      for (i = 8; i < 15; i++) setFn(8, size - 15 + i, bit(bs, i));
      setFn(8, size - 8, true);
    }
    drawFormat(0);
    if (ver >= 7) {
      var rem = ver; for (var q = 0; q < 12; q++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      var vb = (ver << 12) | rem;
      for (var z = 0; z < 18; z++) { var bv = bit(vb, z), aa = size - 11 + z % 3, b2 = Math.floor(z / 3); setFn(aa, b2, bv); setFn(b2, aa, bv); }
    }
    /* données en zigzag */
    var idx = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (var j = 0; j < 2; j++) {
        var x = right - j, upward = ((right + 1) & 2) === 0, yy2 = upward ? size - 1 - vert : vert;
        if (!fn[yy2][x] && idx < all.length * 8) { mod[yy2][x] = bit(all[idx >>> 3], 7 - (idx & 7)); idx++; }
      }
    }
    /* masques */
    function maskFn(m, x, y) {
      switch (m) {
        case 0: return (x + y) % 2 === 0; case 1: return y % 2 === 0; case 2: return x % 3 === 0; case 3: return (x + y) % 3 === 0;
        case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; case 5: return x * y % 2 + x * y % 3 === 0;
        case 6: return (x * y % 2 + x * y % 3) % 2 === 0; default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
    }
    function applyMask(m) { for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (!fn[y][x] && maskFn(m, x, y)) mod[y][x] = !mod[y][x]; }
    function penalty() {
      var p = 0, dark = 0, x, y, line, re1 = /00001011101/g, re2 = /10111010000/g;
      function lineScore(s) {
        var sc = 0, run = 1;
        for (var i = 1; i <= s.length; i++) { if (s[i] === s[i - 1]) run++; else { if (run >= 5) sc += 3 + run - 5; run = 1; } }
        sc += 40 * ((s.match(re1) || []).length + (s.match(re2) || []).length);
        return sc;
      }
      for (y = 0; y < size; y++) { line = ''; for (x = 0; x < size; x++) { line += mod[y][x] ? '1' : '0'; if (mod[y][x]) dark++; } p += lineScore(line); }
      for (x = 0; x < size; x++) { line = ''; for (y = 0; y < size; y++) line += mod[y][x] ? '1' : '0'; p += lineScore(line); }
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var c0 = mod[y][x]; if (c0 === mod[y][x + 1] && c0 === mod[y + 1][x] && c0 === mod[y + 1][x + 1]) p += 3; }
      var total = size * size, k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1; p += Math.max(0, k) * 10;
      return p;
    }
    var best = 0, bestP = Infinity;
    for (var m = 0; m < 8; m++) { applyMask(m); drawFormat(m); var pen = penalty(); if (pen < bestP) { bestP = pen; best = m; } applyMask(m); }
    applyMask(best); drawFormat(best);
    return { size: size, modules: mod, version: ver };
  }

  /** SVG propre (modules fusionnés en un seul <path>) */
  function svg(text, o) {
    o = o || {}; var q = make(text), m = o.margin == null ? 4 : o.margin, n = q.size + m * 2, d = '';
    for (var y = 0; y < q.size; y++) for (var x = 0; x < q.size; x++) if (q.modules[y][x]) d += 'M' + (x + m) + ',' + (y + m) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" width="' + (o.size || 256) + '" height="' + (o.size || 256) + '" shape-rendering="crispEdges" role="img" aria-label="QR code">' +
      '<rect width="100%" height="100%" fill="' + (o.bg || '#ffffff') + '"/><path d="' + d + '" fill="' + (o.fg || '#000000') + '"/></svg>';
  }
  /** PNG (Blob) du QR code — navigateur uniquement */
  function png(text, px, o) {
    return new Promise(function (resolve, reject) {
      var s = svg(text, Object.assign({}, o, { size: px || 512 })), img = new Image();
      img.onload = function () { var c = document.createElement('canvas'); c.width = c.height = px || 512; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, c.width, c.height); c.toBlob(resolve, 'image/png'); };
      img.onerror = reject; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  FP.qr = { make: make, svg: svg, png: png };
  if (typeof module !== 'undefined' && module.exports) module.exports = FP;
})(typeof window !== 'undefined' ? window : globalThis);
