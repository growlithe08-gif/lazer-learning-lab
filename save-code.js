/* Export / Import Lab Save Code panel (Passport and Study Room).
   The save code is the Explorer state kept in this browser (key lll_explorer_v1: avatar, passport chops, trophies and keepsakes, quest and room progress),
   packed into one copyable string. Nothing is uploaded; the code lives only in the text you copy. */
(function () {
  'use strict';
  var KEY = 'lll_explorer_v1', PFX = 'LLL1.', PFXZ = 'LLL1Z.', KEYS = ['avatar', 'trophies', 'chops', 'quests', 'rooms'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  /* T22: hard limits. A pasted code is capped before anything is decoded, decompression stops at MAX_JSON bytes
     (so a tiny hostile code cannot inflate into gigabytes), and the result must match the save-code schema. */
  var MAX_CODE = 500000, MAX_JSON = 2000000;
  function stream(bytes, Ctor, fmt, cap) {
    var cs = new Ctor(fmt), w = cs.writable.getWriter(); w.write(bytes).catch(function () {}); w.close().catch(function () {});
    var rd = cs.readable.getReader(), parts = [], n = 0;
    function pump() { return rd.read().then(function (r) {
      if (r.done) { var out = new Uint8Array(n), o = 0; parts.forEach(function (p) { out.set(p, o); o += p.length; }); return out; }
      n += r.value.length; if (cap && n > cap) { rd.cancel().catch(function () {}); throw new Error('The save code is too large to import.'); }
      parts.push(r.value); return pump(); }); }
    return pump();
  }
  /* Schema: { avatar, trophies, chops, quests, rooms }, each a plain object. Values may be strings, finite numbers,
     booleans, null, arrays or objects, at most 6 levels deep and 60,000 values in all. Keys that could reach the
     object prototype are dropped, keys are capped at 120 characters, and strings lose angle brackets and control
     characters and are capped at 5,000 characters, so nothing in a code can become markup on the page. */
  var FORBID = { '__proto__': 1, 'constructor': 1, 'prototype': 1 }, STRIP = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/g;
  function bad() { return new Error('The save code failed its check.'); }
  function vet(o, depth, budget) {
    if (depth > 6 || --budget.n < 0) throw bad();
    if (o === null || typeof o === 'boolean') return o;
    if (typeof o === 'number') { if (!isFinite(o)) throw bad(); return o; }
    if (typeof o === 'string') return o.replace(STRIP, '').slice(0, 5000);
    if (Array.isArray(o)) { if (o.length > 5000) throw bad(); return o.map(function (x) { return vet(x, depth + 1, budget); }); }
    if (typeof o === 'object') { var out = {}; Object.keys(o).forEach(function (k) { if (FORBID[k] || k.length > 120) return; out[k.replace(STRIP, '')] = vet(o[k], depth + 1, budget); }); return out; }
    throw bad();
  }
  function schema(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('The save code is empty.');
    var budget = { n: 60000 }, out = {};
    KEYS.forEach(function (k) { var v = o[k]; if (v === undefined) { out[k] = {}; return; } if (!v || typeof v !== 'object' || Array.isArray(v)) throw bad(); out[k] = vet(v, 1, budget); });
    return out;
  }
  function current() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; } var o = {}; KEYS.forEach(function (k) { o[k] = s && s[k] && typeof s[k] === 'object' ? s[k] : {}; }); return o; }
  function encode(state) {
    var json = JSON.stringify(state), bytes = new TextEncoder().encode(json), tag = hash(json);
    if (typeof CompressionStream === 'function') return stream(bytes, CompressionStream, 'deflate-raw').then(function (z) { return PFXZ + tag + '.' + b64(z); }, function () { return PFX + tag + '.' + b64(bytes); });
    return Promise.resolve(PFX + tag + '.' + b64(bytes));
  }
  function decode(code) {
    code = String(code || ''); if (code.length > MAX_CODE) return Promise.reject(new Error('The save code is too large to import.'));
    code = code.replace(/\s+/g, ''); if (!/^[A-Za-z0-9._-]*$/.test(code)) return Promise.reject(new Error('The save code has damaged characters. Copy it again in full.'));
    var z = code.indexOf(PFXZ) === 0, p = z ? PFXZ : PFX;
    if (code.indexOf(p) !== 0) return Promise.reject(new Error('That does not look like a Lab save code. It should start with LLL1.'));
    var rest = code.slice(p.length), dot = rest.indexOf('.'); if (dot < 1) return Promise.reject(new Error('The save code is incomplete.'));
    var tag = rest.slice(0, dot), body = rest.slice(dot + 1), bytes; try { bytes = unb64(body); } catch (e) { return Promise.reject(new Error('The save code has damaged characters. Copy it again in full.')); }
    var done = function (b) {
      if (b.length > MAX_JSON) throw new Error('The save code is too large to import.');
      var json = new TextDecoder().decode(b); if (hash(json) !== tag) throw new Error('The save code failed its check. It was probably cut short when copied.');
      var o; try { o = JSON.parse(json); } catch (x) { throw bad(); } o = schema(o); if (window.LLLSecurity) { try { o = window.LLLSecurity.cleanState(o); } catch (x) { throw new Error('The save code failed its check.'); } }
      var out = {}; KEYS.forEach(function (k) { out[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? o[k] : {}; }); return out;
    };
    if (z) { if (typeof DecompressionStream !== 'function') return Promise.reject(new Error('This browser cannot open compressed codes. Try a current Chrome, Edge, Firefox or Safari.')); return stream(bytes, DecompressionStream, 'deflate-raw', MAX_JSON).then(done); }
    return Promise.resolve().then(function () { return done(bytes); });
  }
  function merge(a, b) { var o = {}; KEYS.forEach(function (k) { o[k] = Object.assign({}, b[k], a[k]); }); o.chops = Object.assign({}, a.chops); Object.keys(b.chops).forEach(function (c) { var x = o.chops[c], y = b.chops[c]; o.chops[c] = x ? Object.assign({}, y, x, { visits: Math.max(+x.visits || 1, +y.visits || 1) }) : y; }); return o; }
  function counts(s) { return Object.keys(s.trophies).length + ' trophies and keepsakes, ' + Object.keys(s.chops).length + ' passport chops'; }
  var css = '#lll-save{margin:28px auto;max-width:900px;padding:18px 20px;border:1px solid rgba(212,175,55,.45);border-radius:14px;background:#141A2E;color:#e8ecf5;font:15px/1.5 system-ui,sans-serif}#lll-save h2{margin:0 0 6px;font-size:1.2rem;color:#D4AF37}#lll-save p{margin:.3rem 0 .6rem;color:#c3cade}#lll-save textarea{width:100%;min-height:84px;box-sizing:border-box;background:#0B1021;color:#e8ecf5;border:1px solid #3a4468;border-radius:8px;padding:8px;font:12px ui-monospace,Menlo,monospace}#lll-save .sv-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#lll-save button{background:#0B1021;color:#e8ecf5;border:1px solid #D4AF37;border-radius:8px;padding:.5rem .9rem;cursor:pointer;font:600 14px system-ui}#lll-save button.pri{background:#D4AF37;color:#0B1021}#lll-save button:focus-visible,#lll-save textarea:focus-visible{outline:3px solid #45e8d6;outline-offset:2px}#lll-save label{display:inline-flex;gap:6px;align-items:center;margin-right:10px}#lll-save .sv-msg{min-height:1.4em;font-weight:600}#lll-save .sv-msg.bad{color:#ff9a9a}#lll-save .sv-msg.ok{color:#7dffb2}';
  function build() {
    if (document.getElementById('lll-save')) return; var host = document.querySelector('main') || document.body;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var sec = document.createElement('section'); sec.id = 'lll-save'; sec.setAttribute('aria-labelledby', 'sv-h');
    sec.innerHTML = '<h2 id="sv-h">Lab Save Code</h2><p>Back up or move your passport chops, Duty-Free keepsakes, trophies and room progress to another browser or device. Your progress is stored only in this browser, so copy the code somewhere safe.</p>' +
      '<div class="sv-row"><button type="button" class="pri" id="sv-exp">Create my save code</button><button type="button" id="sv-copy" hidden>Copy code</button></div>' +
      '<label for="sv-box" class="sv-lab">Save code</label><textarea id="sv-box" spellcheck="false" autocomplete="off" maxlength="500000" placeholder="Create a code to copy it, or paste a code here to import."></textarea>' +
      '<div class="sv-row"><button type="button" id="sv-imp">Import this code</button><label><input type="radio" name="sv-mode" value="merge" checked> Combine with what is here</label><label><input type="radio" name="sv-mode" value="replace"> Replace what is here</label></div>' +
      '<p class="sv-msg" id="sv-msg" role="status" aria-live="polite"></p>';
    host.appendChild(sec);
    var box = sec.querySelector('#sv-box'), msg = sec.querySelector('#sv-msg'), cp = sec.querySelector('#sv-copy');
    function say(t, c) { msg.textContent = t; msg.className = 'sv-msg ' + (c || ''); }
    sec.querySelector('#sv-exp').addEventListener('click', function () { var s = current(); encode(s).then(function (c) { box.value = c; cp.hidden = false; say('Save code ready: ' + counts(s) + '. Copy it and keep it somewhere safe.', 'ok'); box.focus(); box.select(); }); });
    cp.addEventListener('click', function () { box.select(); var ok = function () { say('Copied to the clipboard.', 'ok'); }, no = function () { say('Press Ctrl+C (or Cmd+C) to copy the selected code.'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(box.value).then(ok, function () { try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(); } }); else { try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(); } } });
    sec.querySelector('#sv-imp').addEventListener('click', function () {
      var mode = sec.querySelector('input[name=sv-mode]:checked').value;
      decode(box.value).then(function (inc) {
        var has = counts(current()), out = mode === 'replace' ? inc : merge(current(), inc);
        if (mode === 'replace' && !window.confirm('Replace the progress in this browser (' + has + ') with the code (' + counts(inc) + ')?')) { say('Import cancelled. Nothing changed.'); return; }
        try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) { say('This browser is not letting the Lab save progress, so the import could not be stored.', 'bad'); return; }
        say('Imported: now ' + counts(out) + '. Reloading to show it…', 'ok'); setTimeout(function () { location.reload(); }, 900);
      }).catch(function (e) { say(/Lab save code|incomplete|damaged|failed its check|empty|compressed|too large/.test(e.message || '') ? e.message : 'That code is damaged or incomplete. Copy it again in full.', 'bad'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.LLLSaveCode = { encode: encode, decode: decode, current: current };
})();
