/* ==========================================================================
   FP.zip — création d'archives ZIP (méthode « stockée », sans compression),
   noms UTF-8. Sert à l'export manuel du site (repli si GitHub n'est pas relié).
   FP.zip.build([{name:'dossier/fichier.txt', data:Uint8Array|string}]) → Uint8Array
   ========================================================================== */
(function (root) {
  'use strict';
  var FP = root.FP = root.FP || {};
  var table = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(buf) { var c = 0xFFFFFFFF; for (var i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function u16(v, o, n) { v[o] = n & 255; v[o + 1] = n >>> 8 & 255; }
  function u32(v, o, n) { v[o] = n & 255; v[o + 1] = n >>> 8 & 255; v[o + 2] = n >>> 16 & 255; v[o + 3] = n >>> 24 & 255; }

  function build(files, date) {
    var enc = new TextEncoder(), d = date || new Date();
    var dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    var parts = [], central = [], offset = 0;
    files.forEach(function (f) {
      var name = enc.encode(f.name.replace(/^\/+/, '')), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
      var h = new Uint8Array(30 + name.length);
      u32(h, 0, 0x04034b50); u16(h, 4, 20); u16(h, 6, 0x0800); u16(h, 8, 0); u16(h, 10, dosTime); u16(h, 12, dosDate);
      u32(h, 14, crc); u32(h, 18, data.length); u32(h, 22, data.length); u16(h, 26, name.length); u16(h, 28, 0); h.set(name, 30);
      var c = new Uint8Array(46 + name.length);
      u32(c, 0, 0x02014b50); u16(c, 4, 20); u16(c, 6, 20); u16(c, 8, 0x0800); u16(c, 10, 0); u16(c, 12, dosTime); u16(c, 14, dosDate);
      u32(c, 16, crc); u32(c, 20, data.length); u32(c, 24, data.length); u16(c, 28, name.length); u32(c, 42, offset); c.set(name, 46);
      parts.push(h, data); central.push(c); offset += h.length + data.length;
    });
    var cdSize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var end = new Uint8Array(22);
    u32(end, 0, 0x06054b50); u16(end, 8, files.length); u16(end, 10, files.length); u32(end, 12, cdSize); u32(end, 16, offset);
    var all = parts.concat(central, [end]), total = all.reduce(function (s, p) { return s + p.length; }, 0), out = new Uint8Array(total), pos = 0;
    all.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }
  function download(bytes, filename) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' })); a.download = filename || 'faire-part.zip';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  FP.zip = { build: build, crc32: crc32, download: download };
  if (typeof module !== 'undefined' && module.exports) module.exports = FP;
})(typeof window !== 'undefined' ? window : globalThis);
