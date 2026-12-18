/* Beam record reader (T16). Runs in a Web Worker: loads one room's own data scripts from this site,
   walks the records they define and returns the entries that match the visitor's words.
   Only same-site files are read; nothing is sent anywhere. */
self.window = self;
var BASE = Object.keys(self).reduce(function (o, k) { o[k] = 1; return o; }, {});
var cache = {}, pageKeys = {};
function load(page, files) {
  if (pageKeys[page]) return pageKeys[page];
  var before = {}; Object.keys(self).forEach(function (k) { before[k] = 1; });
  files.forEach(function (f) { if (cache[f]) return; cache[f] = 1; try { importScripts(f); } catch (e) { /* page code that needs a document is skipped */ } });
  return (pageKeys[page] = Object.keys(self).filter(function (k) { return !before[k] && !BASE[k] && k !== 'window' && k !== 'onmessage'; }));
}
var KEYP = /name|title|winner|won|year|season|edition|country|category|team|driver|rider|champion|author|work|film|book|date|venue|city|result|score|status|nation|club|chef|restaurant|stars|award|prize|laureate|place|role|born|died|species|class|record/i;
function prim(v) { return v != null && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'); }
function fold(t) { return ' ' + String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' '; }
onmessage = function (ev) {
  var d = ev.data || {}, keys = load(d.page || '', d.files || []), toks = d.tokens || [], nums = d.numbers || [], ctx = fold(d.context || '');
  var hits = [], seen = 0, LIMIT = 400000;
  function rec(o, path) {
    var fields = [], text = '';
    for (var k in o) { if (!Object.prototype.hasOwnProperty.call(o, k)) continue; var v = o[k];
      if (prim(v)) { if (String(v).length > 400) continue; fields.push([k, String(v)]); text += ' ' + v; }
      else if (Array.isArray(v) && v.length && v.length < 6 && v.every(prim)) { fields.push([k, v.join(', ')]); text += ' ' + v.join(' '); }
      else if (Array.isArray(v) && v.length && v.length < 5 && v.every(function (x) { return x && typeof x === 'object' && !Array.isArray(x); })) {
        var parts = v.map(function (x) { return Object.keys(x).filter(function (q) { return prim(x[q]) && !/^(id|src|url|img|photo|source)$/i.test(q); }).map(function (q) { return x[q]; }).join(' — '); }).filter(Boolean);
        if (parts.length && parts.join('; ').length < 300) { fields.push([k, parts.join('; ')]); text += ' ' + parts.join(' '); } }
      else if (v && typeof v === 'object' && !Array.isArray(v)) {
        var sub = Object.keys(v).filter(function (q) { return prim(v[q]); }); if (sub.length && sub.length < 6) { fields.push([k, sub.map(function (q) { return v[q]; }).join(' — ')]); text += ' ' + sub.map(function (q) { return v[q]; }).join(' '); } } }
    if (fields.length < 2 || fields.length > 30 || fields.filter(function (x) { return /^\d+$/.test(x[0]) || / /.test(x[0]); }).length > fields.length / 3) return;
    var f = fold(text + ' ' + path + ' ' + fields.map(function (x) { return x[0].replace(/([a-z])([A-Z])/g, '$1 $2'); }).join(' ')), s = 0, inRec = 0;
    for (var i = 0; i < nums.length; i++) if (f.indexOf(' ' + nums[i] + ' ') < 0) return;
    var cov = 0;
    for (i = 0; i < toks.length; i++) { var t = toks[i]; if (f.indexOf(' ' + t) >= 0) { s += 2; inRec++; cov++; } else if (ctx.indexOf(' ' + t) >= 0) { s += .6; cov++; } }
    if (toks.length && ((!inRec && !(nums.length && cov === toks.length)) || cov / toks.length < .6)) return;
    s += nums.length * 3 + Math.min(fields.filter(function (x) { return KEYP.test(x[0]); }).length, 4) * .2;
    var want = toks.concat(nums);
    fields.forEach(function (x) { var fx = fold(x[0] + ' ' + x[1]); x[2] = want.some(function (t) { return fx.indexOf(' ' + t) >= 0; }) ? 1 : 0; });
    hits.push({ s: s, f: fields.slice(0, 40), p: path });
  }
  function walk(v, path, depth) {
    if (++seen > LIMIT || depth > 7 || v == null) return;
    if (Array.isArray(v)) { for (var i = 0; i < v.length && seen < LIMIT; i++) walk(v[i], path, depth + 1); return; }
    if (typeof v === 'object') { rec(v, path); for (var k in v) { var x = v[k]; if (x && typeof x === 'object') walk(x, /^\d+$/.test(k) ? path : (path + ' ' + k).slice(-120), depth + 1); } }
  }
  keys.forEach(function (k) { try { var v = self[k]; if (v && typeof v === 'object') walk(v, k.replace(/^LLL_/, ''), 0); } catch (e) {} });
  hits.sort(function (a, b) { return b.s - a.s; });
  postMessage({ id: d.id, hits: hits.slice(0, 4), scanned: seen });
};
