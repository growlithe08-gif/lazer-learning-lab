/* Policy page: author, licence and source of every open-licence photograph on the site (photo-credits-data.js). Without entries the section stays hidden. */
(function () {
  'use strict'; var C = window.LLL_PHOTO_CREDITS || {}, K = Object.keys(C), s = document.getElementById('photo-credits'), u = s && s.querySelector('ul'); if (!u || !K.length) return;
  var link = function (h, t) { if (!/^https?:\/\//.test(h || '')) return document.createTextNode(t); var a = document.createElement('a'); a.href = h; a.rel = 'noopener noreferrer'; a.target = '_blank'; a.textContent = t; return a; };
  K.forEach(function (k) { var c = C[k], l = document.createElement('li'); l.append(k + ': ' + (c.author || 'unknown author') + ', ', link(c.licence_url, c.licence), ', ', link(c.source_url, 'source'), '. Resized for this site.'); u.appendChild(l); }); s.hidden = false;
})();
