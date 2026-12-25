/* T19 · Lab Induction (T26: tells visitors Beam remembers follow-ups and compares across wings; adds Ask Beam): Beam's first-visit welcome. Shown once in the Grand Atrium (remembered in localStorage),
   replayable from any [data-beam-welcome] button (Atrium and Passport). Native <dialog>, keyboard and reduced-motion safe. */
(function () {
  'use strict';
  var KEY = 'lll-induction-v1', d = document;
  var WINGS = [[1, "Cosmos & Astronomy"], [2, "Matter, Physics & Chemistry"], [3, "Wildlife, Fossils & Natural History"], [4, "Discovery, Computing & Innovation"], [5, "World & Cultures: 195 Nations"], [6, "Sports & Champions"], [7, "People & Legacies"], [8, "Library, Language & Connections"], [9, "At the Table"], [10, "Earth, Oceans & Climate"], [11, "Human Body, Mind & Medicine"], [12, "Engineering, Aviation & Megastructures"], [13, "Time Machine & Chronicles"], [14, "Visual Arts & World Museum of Antiquities"], [15, "Screen, Awards & Prizes"], [16, "Conquerors, Empires & Military History"], [17, "Global Brands & Industry"], [18, "Destinations & Journeys"], [19, "Motorsport, Cycling & Endurance"], [20, "Music, Theatre & Performing Arts"], [21, "Laws, Treaties & World Order"]];
  function seen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } }
  function mark() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function css() {
    if (d.getElementById('bw-css')) return;
    var s = d.createElement('style'); s.id = 'bw-css';
    s.textContent = '.bw{border:1px solid #2A3558;border-radius:20px;padding:0;max-width:min(560px,calc(100vw - 24px));width:100%;background:#0f1630;color:#e9e4d6;box-shadow:0 30px 80px rgba(0,0,0,.55)}' +
      '.bw::backdrop{background:rgba(5,8,20,.72)}' +
      '.bw-in{display:grid;grid-template-columns:132px 1fr;gap:20px;padding:26px 26px 22px;position:relative}' +
      '.bw-beam{position:relative;align-self:start;justify-self:start;width:max-content}.bw-beam img{width:132px;height:auto;display:block;border-radius:16px;background:#131B34}' +
      '.bw-seal{position:absolute;right:-10px;bottom:-10px;width:62px;height:62px;border-radius:50%;border:2px solid #d8b46a;color:#d8b46a;background:#0f1630;display:grid;place-items:center;font:700 9px/1.1 ui-monospace,monospace;letter-spacing:.08em;text-align:center;transform:rotate(-12deg)}' +
      '.bw-eye{font:600 11px/1 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#d8b46a;margin:0 0 10px}' +
      '.bw h2{font-size:clamp(22px,3.4vw,28px);line-height:1.15;margin:0 0 10px;color:#f4efe2}' +
      '.bw p{margin:0 0 12px;line-height:1.55;color:#c9c3b3;font-size:15.5px}' +
      '.bw-acts{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px;margin-top:4px;align-items:center}' +
      '.bw-acts a,.bw-acts button{min-height:44px;padding:0 16px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-family:inherit;font-weight:600;font-size:15px;line-height:1.2;text-decoration:none;cursor:pointer;transition:transform 160ms cubic-bezier(.23,1,.32,1),background-color 160ms ease}' +
      '.bw-go{background:#d8b46a;color:#14130f;border:0}.bw-ghost{background:transparent;color:#e9e4d6;border:1px solid #3a4670}' +
      '.bw-acts a:active,.bw-acts button:active{transform:scale(.97)}' +
      '@media (hover:hover) and (pointer:fine){.bw-ghost:hover{background:#1a2445}.bw-go:hover{background:#e4c47f}}' +
      '.bw-jump{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bw-jump label{font-size:14px;color:#c9c3b3}' +
      '.bw-jump select{min-height:44px;border-radius:12px;background:#131B34;color:#e9e4d6;border:1px solid #3a4670;padding:0 10px;font:inherit;max-width:100%}' +
      '.bw-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:#c9c3b3;font-size:22px;cursor:pointer}' +
      '.bw-note{grid-column:1/-1;font-size:13px!important;color:#8f97b3!important;margin:6px 0 0!important}' +
      '.bw[open] .bw-beam{animation:bwStep 520ms cubic-bezier(.23,1,.32,1) both}.bw[open] .bw-seal{animation:bwStamp 420ms 520ms cubic-bezier(.23,1,.32,1) both}' +
      '.bw[open] .bw-in{animation:bwIn 320ms cubic-bezier(.23,1,.32,1) both}' +
      '@keyframes bwIn{from{opacity:0;transform:translateY(10px) scale(.97)}}' +
      '@keyframes bwStep{0%{opacity:0;transform:translateY(16px) scale(.9)}55%{transform:translateY(-3px) scale(1.03,0.97)}100%{opacity:1;transform:none}}' +
      '@keyframes bwStamp{0%{opacity:0;transform:rotate(-12deg) scale(1.5)}70%{transform:rotate(-12deg) scale(.94)}100%{opacity:1;transform:rotate(-12deg) scale(1)}}' +
      '@media (prefers-reduced-motion:reduce){.bw[open] .bw-beam,.bw[open] .bw-seal,.bw[open] .bw-in{animation:none}}' +
      '@media (max-width:520px){.bw-in{grid-template-columns:1fr;padding:22px 18px 18px}.bw-beam img{width:64px}.bw-seal{width:50px;height:50px;font-size:8px}.bw-in{gap:12px}.bw-acts a,.bw-acts button,.bw-jump,.bw-jump select{width:100%;text-align:center}}' +
      '.beam-replay{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #3a4670;background:transparent;color:inherit;font:inherit;cursor:pointer}';
    d.head.appendChild(s);
  }
  var dlg;
  function build() {
    css(); dlg = d.createElement('dialog'); dlg.className = 'bw'; dlg.setAttribute('aria-labelledby', 'bw-title');
    var opts = WINGS.map(function (w) { return '<option value="' + w[0] + '">Wing ' + (w[0] < 10 ? '0' : '') + w[0] + ' · ' + w[1].replace(/&/g, '&amp;') + '</option>'; }).join('');
    var atrium = /(^|\/)(index\.html)?$/.test(location.pathname);
    dlg.innerHTML = '<div class="bw-in"><button class="bw-x" type="button" aria-label="Close the welcome">×</button>' +
      '<div class="bw-beam"><img src="assets/t16/cast/beam-portrait.webp" alt="Beam, the Lab’s guide robot, stepping forward to greet you" width="132" height="260"><span class="bw-seal" aria-hidden="true">LAB<br>ENROLLED</span></div>' +
      '<div><p class="bw-eye">Lab Induction</p><h2 id="bw-title">Welcome, new student. You’re enrolled.</h2>' +
      '<p>I’m Beam, the guide at the information desk. All 21 wings in five districts are free and open to every age: nothing to sign, nothing to pay.</p>' +
      '<p>Ask me anything as you go; I remember what we just talked about and can compare records across wings.</p></div>' +
      '<div class="bw-acts"><a class="bw-go" href="' + (atrium ? '#hall-of-doors' : 'index.html#hall-of-doors') + '" data-bw-close>Enter the Grand Atrium</a>' +
      '<a class="bw-ghost" href="index.html#plan-visit" data-bw-close>Take the guided tour</a>' +
      '<button class="bw-ghost" type="button" data-bw-ask>Ask Beam a question</button>' +
      '<form class="bw-jump" method="dialog"><label for="bw-wing">Jump to a wing</label><select id="bw-wing">' + opts + '</select><button class="bw-ghost" type="button" data-bw-jump>Go</button></form></div>' +
      '<p class="bw-note">You can replay this welcome from the Atrium or your Passport.</p></div>';
    d.body.appendChild(dlg);
    dlg.addEventListener('click', function (e) {
      var t = e.target;
      if (t === dlg || t.closest('.bw-x')) { dlg.close(); return; }
      if (t.closest('[data-bw-close]')) { dlg.close(); return; }
      if (t.closest('[data-bw-ask]')) { dlg.close(); if (window.LLL_BEAM_ASK) window.LLL_BEAM_ASK(); else { var f = d.querySelector('.lab-assist-fab'); if (f) f.click(); } return; }
      if (t.closest('[data-bw-jump]')) { location.href = 'wing-experiences.html?wing=' + d.getElementById('bw-wing').value; }
    });
    dlg.addEventListener('close', mark);
  }
  function open() {
    if (!dlg) build();
    if (dlg.open) return;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    var go = dlg.querySelector('.bw-go'); if (go) go.focus();
  }
  window.LLLInduction = { open: open, reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} } };
  function init() {
    css();
    d.addEventListener('click', function (e) { var q = e.target.closest && e.target.closest('[data-ask-beam]'); if (q) { e.preventDefault(); if (window.LLL_BEAM_ASK) window.LLL_BEAM_ASK(); else { var f = d.querySelector('.lab-assist-fab'); if (f) f.click(); } return; } var b = e.target.closest && e.target.closest('[data-beam-welcome]'); if (b) { e.preventDefault(); open(); } });
    var atrium = /(^|\/)(index\.html)?$/.test(location.pathname);
    /* T37: the Atrium shows the induction on the page itself, so nothing opens over the headline on a first visit. The dialog still opens from the replay buttons. */
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
