/* conditions-explorer.js — T20. Educational Symptom Explorer for conditions.html.
   Replaces the T19 tick-box explorer inside #symptom-explorer. It compares what a visitor
   types and picks with the symptom, duration and onset fields of the 282 entries in
   conditions-data.js (each read from the English Wikipedia "Infobox medical condition").
   Every reason it shows quotes those fields. It does not diagnose anything. */
(function () {
  'use strict';
  var D = window.LLL_CONDITIONS, box = document.getElementById('symptom-explorer');
  if (!D || !box) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  var SYM = {}; D.sym.forEach(function (s) { SYM[s[0]] = s[1]; });
  var SYS = {}; D.sys.forEach(function (s) { SYS[s[0]] = s[1]; });
  var BY = {}; D.c.forEach(function (c) { BY[c.id] = c; });

  /* everyday words → the Lab's symptom groups (the same groups the encyclopedia uses) */
  var WORDS = [
    ['fever', /\b(fever|feverish|high temperature|temperature|hot and cold)\b/],
    ['chills', /\b(chills?|shiver\w*)\b/], ['sweat', /\b(sweat\w*|night sweats?)\b/],
    ['cough', /\b(cough\w*)\b/], ['breath', /\b(short of breath|out of breath|breathless\w*|can'?t breathe|hard to breathe|trouble breathing|breathing)\b/],
    ['wheeze', /\b(wheez\w*)\b/], ['chest', /\b(chest)\b/], ['throat', /\b(sore throat|throat)\b/], ['nose', /\b(runny nose|blocked nose|stuffy|sneez\w*|nose)\b/],
    ['rash', /\b(rash\w*|spots?|hives|blisters?|bumps?)\b/], ['itch', /\b(itch\w*)\b/], ['redskin', /\b(red skin|dry skin|scaly|flaky|patches)\b/],
    ['belly', /\b(belly|tummy|stomach ?ache|stomach|abdominal|abdomen|cramps?)\b/], ['diarrhea', /\b(diarrh\w*|loose stools?|runny poo)\b/],
    ['vomit', /\b(vomit\w*|throwing up|threw up|being sick)\b/], ['nausea', /\b(nause\w*|queasy|feel sick|feeling sick)\b/], ['constip', /\b(constipat\w*)\b/], ['bloat', /\b(bloat\w*|gassy|wind)\b/],
    ['weightloss', /\b(weight loss|losing weight|lost weight)\b/], ['weightgain', /\b(weight gain|gaining weight|put on weight)\b/], ['appetite', /\b(no appetite|not hungry|appetite)\b/],
    ['joint', /\b(joints?|knees?|elbows?|wrists?|ankles?)\b/], ['muscle', /\b(muscles?|weak(ness)?|body aches?)\b/], ['bone', /\b(bones?)\b/], ['back', /\b(back ?ache|back pain|lower back|back)\b/],
    ['swell', /\b(swell\w*|swollen|puffy)\b/], ['nodes', /\b(glands?|lymph nodes?|lumps? in (the )?neck)\b/], ['bleed', /\b(bleed\w*|bruis\w*|nosebleeds?)\b/], ['pale', /\b(pale|pallor)\b/],
    ['jaundice', /\b(jaundice|yellow skin|yellow eyes)\b/], ['thirst', /\b(thirst\w*)\b/], ['urinate', /\b(pee\w*|urin\w*|wee\w*|toilet a lot)\b/],
    ['vision', /\b(blurr\w*|vision|can'?t see|seeing double|double vision)\b/], ['eye', /\b(eyes?|red eye|sore eye)\b/], ['hearing', /\b(hearing|deaf|ear\w*|ringing)\b/],
    ['dizzy', /\b(dizz\w*|light-?headed|spinning|vertigo)\b/], ['faint', /\b(faint\w*|passed out|blackout|collaps\w*)\b/], ['seizure', /\b(seizures?|fits?|convulsions?)\b/],
    ['numb', /\b(numb\w*|tingl\w*|pins and needles)\b/], ['tremor', /\b(trembl\w*|tremors?|shak\w*)\b/], ['memory', /\b(memory|forget\w*|confus\w*)\b/], ['speech', /\b(slurred|speech|speaking|talking)\b/],
    ['mood', /\b(sad|low mood|depress\w*|mood)\b/], ['anxiety', /\b(anxi\w*|worr\w*|panic\w*|nervous)\b/], ['sleep', /\b(sleep\w*|insomnia)\b/],
    ['heartbeat', /\b(palpitations?|racing heart|heartbeat|heart racing|pounding heart)\b/], ['stiff', /\b(stiff\w*)\b/], ['cold', /\b(feel cold|always cold|cold hands)\b/], ['hair', /\b(hair loss|losing hair|bald\w*)\b/],
    ['tired', /\b(tired\w*|fatigue\w*|exhaust\w*|no energy|sleepy|weary)\b/], ['headache', /\b(headaches?|migraines?|head hurts|head pain|sore head)\b/]
  ];
  var GROUPS = [
    ['fever', 'Fever or chills', ['fever', 'chills', 'sweat']],
    ['rash', 'Rash or skin changes', ['rash', 'itch', 'redskin']],
    ['tired', 'Tiredness or fatigue', ['tired']],
    ['resp', 'Breathing or chest', ['cough', 'breath', 'wheeze', 'throat', 'nose', 'chest']],
    ['dig', 'Stomach or digestion', ['belly', 'diarrhea', 'vomit', 'nausea', 'constip', 'bloat', 'appetite']],
    ['neuro', 'Head, nerves or senses', ['headache', 'dizzy', 'faint', 'seizure', 'numb', 'tremor', 'memory', 'speech', 'vision']]
  ];
  var REGIONS = [
    ['', 'Anywhere or whole body', [], []],
    ['head', 'Head and face', ['brain', 'ent', 'eyes', 'mouth'], ['headache', 'dizzy', 'vision', 'eye', 'hearing']],
    ['eyes', 'Eyes', ['eyes'], ['vision', 'eye']],
    ['ent', 'Ears, nose, mouth or throat', ['ent', 'mouth'], ['throat', 'nose', 'hearing']],
    ['chest', 'Chest and breathing', ['heart', 'lungs'], ['chest', 'breath', 'cough', 'wheeze', 'heartbeat']],
    ['belly', 'Belly (abdomen)', ['gut', 'kidney'], ['belly', 'diarrhea', 'vomit', 'nausea', 'constip', 'bloat']],
    ['back', 'Back', ['bones', 'kidney'], ['back']],
    ['limbs', 'Arms, legs or joints', ['bones'], ['joint', 'muscle', 'bone', 'swell', 'numb']],
    ['skin', 'Skin, hair or nails', ['skin'], ['rash', 'itch', 'redskin', 'hair']],
    ['uro', 'Bladder, kidneys or private parts', ['kidney', 'repro'], ['urinate']],
    ['mind', 'Mood, thinking or sleep', ['mind'], ['mood', 'anxiety', 'sleep', 'memory']]
  ];
  var PAIN = [['', 'No pain, or not sure'], ['ache', 'Dull or aching'], ['sharp', 'Sharp or stabbing'], ['burn', 'Burning'], ['cramp', 'Cramping'], ['throb', 'Throbbing or pounding']];
  var PAINRX = { ache: /ach(e|ing)|dull/i, sharp: /sharp|stabbing/i, burn: /burn/i, cramp: /cramp/i, throb: /throb|pounding|pulsat/i };
  var ACUTE = /hours?|minutes?|days?|weeks?\b(?! to (months|years))|short|sudden|rapid|after exposure|post.?exposure|acute|heals/i;
  var CHRONIC = /long.?term|lifelong|lifetime|years|months|chronic|gradual|decades/i;
  /* Urgent warning signs: each one quotes the symptoms field of an emergency entry in the encyclopedia. */
  var URGENT = [
    ['stroke', ['numb', 'speech', 'vision', 'dizzy', 'muscle', 'headache'], 'neuro'],
    ['myocardial-infarction', ['chest', 'breath', 'heartbeat', 'faint', 'sweat'], 'resp'],
    ['anaphylaxis', ['rash', 'itch', 'swell', 'breath', 'throat', 'faint'], ''],
    ['meningitis', ['fever', 'headache', 'stiff', 'rash'], ''],
    ['sepsis', ['fever', 'chills', 'heartbeat', 'memory', 'breath'], ''],
    ['pulmonary-embolism', ['breath', 'chest', 'cough'], ''],
    ['appendicitis', ['belly', 'vomit', 'nausea', 'fever'], ''],
    ['epilepsy', ['seizure', 'faint'], ''],
    ['heat-stroke', ['fever', 'dizzy', 'headache', 'memory'], ''],
    ['dehydration', ['thirst', 'dizzy', 'urinate', 'diarrhea', 'vomit'], ''],
    ['carbon-monoxide-poisoning', ['headache', 'dizzy', 'vomit', 'chest'], '']
  ];

  function opt(list) { return list.map(function (x) { return '<option value="' + x[0] + '">' + esc(x[1]) + '</option>'; }).join(''); }
  var symCounts = {}; D.c.forEach(function (c) { c.sym.forEach(function (s) { symCounts[s] = (symCounts[s] || 0) + 1; }); });
  box.innerHTML = '<h2 id="cond-sx-title">Symptom Explorer</h2>' +
    '<div class="cond-disclaimer sx-notice" role="note"><strong>Learning tool only. This is not medical advice and it cannot diagnose you.</strong> It compares your words with symptom lists in encyclopedia entries, and many conditions share the same signs. Always talk to a licensed doctor, nurse or pharmacist about your health. Children and teenagers: tell a parent, carer or teacher. In an emergency, call your local emergency number now.</div>' +
    '<form class="sx-form" id="sx-form" novalidate>' +
    '<label class="sx-field sx-wide"><span>1. Describe what you notice, in your own words</span><textarea id="sx-text" rows="3" maxlength="400" placeholder="e.g. sore throat and a temperature for two days, feeling very tired"></textarea></label>' +
    '<p class="sx-heard" id="sx-heard" aria-live="polite"></p>' +
    '<fieldset class="sx-field"><legend>2. Kinds of symptoms</legend><div class="sx-chips">' + GROUPS.map(function (g) { return '<label><input type="checkbox" name="sx-g" value="' + g[0] + '"> ' + esc(g[1]) + '</label>'; }).join('') + '</div></fieldset>' +
    '<div class="sx-row">' +
    '<label class="sx-field"><span>3. Where in the body?</span><select id="sx-region">' + opt(REGIONS) + '</select></label>' +
    '<fieldset class="sx-field"><legend>4. When did it start?</legend><div class="sx-seg"><label><input type="radio" name="sx-on" value="" checked> Not sure</label><label><input type="radio" name="sx-on" value="acute"> Suddenly, hours or days ago</label><label><input type="radio" name="sx-on" value="chronic"> Weeks, months or longer</label></div></fieldset>' +
    '<label class="sx-field"><span>5. If there is pain, what is it like?</span><select id="sx-pain">' + opt(PAIN) + '</select></label></div>' +
    '<details class="sx-more"><summary>Pick exact signs (optional)</summary><div class="cond-syms" id="cond-syms">' + D.sym.filter(function (s) { return symCounts[s[0]] && s[0] !== 'pain'; }).map(function (s) { return '<label><input type="checkbox" value="' + s[0] + '"> ' + esc(s[1]) + '</label>'; }).join('') + '</div></details>' +
    '<div class="cond-sx-acts"><button type="submit" class="cond-btn" id="cond-sx-go">Show what the encyclopedia says</button><button type="button" class="cond-btn ghost" id="cond-sx-clear">Clear</button></div></form>' +
    '<div id="cond-sx-out" aria-live="polite"></div>';

  var $ = function (id) { return document.getElementById(id); };
  function heard(text) {
    var t = ' ' + String(text || '').toLowerCase().replace(/[’']/g, "'") + ' ', out = [];
    WORDS.forEach(function (w) { if (w[1].test(t) && out.indexOf(w[0]) < 0) out.push(w[0]); });
    return out;
  }
  var STOP = /^(and|the|for|with|have|has|had|been|feel|feeling|very|really|some|that|this|days?|weeks?|since|from|into|just|also|after|when|there|about|more|than|like|it's|its|my|i'm|ive|cant|can't|time|times|all|lot|bit|getting|keep|still|today|yesterday|night|morning)$/;
  function words(text) { return String(text || '').toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3 && !STOP.test(w); }); }
  $('sx-text').addEventListener('input', function () {
    var h = heard(this.value);
    $('sx-heard').textContent = h.length ? 'Heard: ' + h.map(function (k) { return SYM[k] || k; }).join(', ') + '.' : '';
  });
  function read() {
    var text = $('sx-text').value, tags = heard(text);
    [].forEach.call(box.querySelectorAll('#cond-syms input:checked'), function (i) { if (tags.indexOf(i.value) < 0) tags.push(i.value); });
    return {
      text: text, tags: tags, raw: words(text),
      groups: [].map.call(box.querySelectorAll('input[name="sx-g"]:checked'), function (i) { return i.value; }),
      region: $('sx-region').value, onset: (box.querySelector('input[name="sx-on"]:checked') || {}).value || '', pain: $('sx-pain').value
    };
  }
  function score(c, q) {
    var why = [], s = 0, symText = String(c.f.symptoms || '').toLowerCase();
    var hit = q.tags.filter(function (t) { return c.sym.indexOf(t) > -1; });
    if (hit.length) { s += 3 * hit.length; why.push('Its symptoms include ' + hit.map(function (h) { return SYM[h].toLowerCase(); }).join(', ') + '.'); }
    var extra = q.raw.filter(function (w, i, a) { return a.indexOf(w) === i && symText.indexOf(w) > -1; }).slice(0, 3);
    if (extra.length) { s += extra.length; why.push('Your words “' + extra.join('”, “') + '” appear in its symptom list.'); }
    var gHit = GROUPS.filter(function (g) { return q.groups.indexOf(g[0]) > -1 && g[2].some(function (t) { return c.sym.indexOf(t) > -1; }); });
    if (gHit.length) { s += 1.5 * gHit.length; why.push('Matches the kinds you chose: ' + gHit.map(function (g) { return g[1].toLowerCase(); }).join(', ') + '.'); }
    var strong = s;
    var R = REGIONS.filter(function (r) { return r[0] === q.region; })[0];
    if (R && R[0]) {
      var sysHit = R[2].filter(function (x) { return c.sys.indexOf(x) > -1; });
      var rTag = R[3].filter(function (t) { return c.sym.indexOf(t) > -1; });
      if (sysHit.length || rTag.length) { s += 2; why.push('Fits the area you chose (' + R[1].toLowerCase() + ')' + (sysHit.length ? ': the Lab files it under ' + sysHit.map(function (x) { return SYS[x]; }).join(' and ') : '') + '.'); }
    }
    /* timing: the infobox duration, or an onset that describes speed (not an age) */
    var dur = c.f.duration || '', on = /sudden|rapid|gradual|hours|minutes|after exposure|post.?exposure/i.test(c.f.onset || '') ? c.f.onset : '';
    var tm = dur || on;
    if (tm && q.onset === 'acute' && ACUTE.test(tm) && !CHRONIC.test(tm)) { s += 1; why.push('Its timing fits a sudden start (' + (dur ? 'duration' : 'onset') + ': ' + cap(tm) + ').'); }
    if (tm && q.onset === 'chronic' && CHRONIC.test(tm)) { s += 1; why.push('Its timing fits a long-lasting problem (' + (dur ? 'duration' : 'onset') + ': ' + cap(tm) + ').'); }
    if (q.pain && PAINRX[q.pain] && PAINRX[q.pain].test(symText)) { s += 1; why.push('Its symptom list mentions that kind of pain.'); }
    /* the first symptom an infobox lists is usually the main sign; if the visitor described none of it, rank the condition a little lower */
    var first = symText.split(/[,;(]/)[0], prim = WORDS.filter(function (w) { return w[1].test(first); }).map(function (w) { return w[0]; });
    if (prim.length && !prim.some(function (t) { return q.tags.indexOf(t) > -1; })) s -= 1.5;
    /* prefer conditions whose listed symptoms are mostly the ones described: a narrow match beats a long list that merely includes them */
    if (c.sym.length && hit.length) s += 2.5 * hit.length / c.sym.length;
    s -= 0.05 * Math.max(0, c.sym.length - hit.length);
    return { c: c, s: s, strong: strong, why: why };
  }
  function urgent(q) {
    var set = q.tags.slice();
    GROUPS.forEach(function (g) { if (q.groups.indexOf(g[0]) > -1) set = set.concat(g[2]); });
    return URGENT.filter(function (u) {
      if (!BY[u[0]]) return false;
      var n = u[1].filter(function (t) { return set.indexOf(t) > -1; }).length;
      return n >= 2 || (n >= 1 && (u[0] === 'epilepsy' || u[0] === 'stroke' && set.indexOf('speech') > -1));
    }).map(function (u) { return BY[u[0]]; });
  }
  function sentences(v) { return v ? esc(cap(v)) : '<span class="cond-ns">Not given in the infobox</span>'; }
  function go(e) {
    if (e) e.preventDefault();
    var q = read(), out = $('cond-sx-out');
    if (!q.tags.length && !q.groups.length && !q.raw.length) { out.innerHTML = '<p>Type a few words or pick at least one kind of symptom first.</p>'; return; }
    var res = D.c.map(function (c) { return score(c, q); }).filter(function (x) { return x.strong > 0; })
      .sort(function (a, b) { return b.s - a.s || a.c.n.localeCompare(b.c.n); });
    var top = res.slice(0, 5); if (top.length > 3) top = top.filter(function (x, i) { return i < 3 || x.s >= top[0].s * 0.5; });
    var red = urgent(q);
    var html = '<div class="sx-urgent" role="note"><h3>When to get urgent care</h3><p><strong>Call your local emergency number or go to an emergency department now if symptoms are severe, come on suddenly, or keep getting worse, or if you are frightened.</strong> Do not wait for an explorer, a website or this museum.</p>' +
      (red.length ? '<p>Some of what you chose also appears in emergencies in the encyclopedia. These are the warning signs each Wikipedia infobox lists:</p><ul>' + red.map(function (c) { return '<li><b>' + esc(c.n) + ':</b> ' + esc(cap(c.f.symptoms)) + ' <a href="#c-' + c.id + '" data-open="' + c.id + '">Read the entry</a></li>'; }).join('') + '</ul>' : '') + '</div>';
    if (!top.length) html += '<p>No entry lists those signs. That says nothing about your health: if you feel unwell, see a licensed doctor, nurse or pharmacist.</p>';
    else html += '<p class="cond-sx-note">The ' + top.length + ' entries below share the most with what you told the explorer, out of 282. A word match is not a diagnosis, and the right answer may not be in this list at all.</p><ol class="sx-results">' + top.map(function (x, i) {
      var c = x.c;
      return '<li class="sx-res"><div class="sx-res-h"><span class="sx-rank">' + (i + 1) + '</span><h3><a href="#c-' + c.id + '" data-open="' + c.id + '">' + esc(c.n) + '</a></h3><span class="sx-sys">' + c.sys.map(function (s) { return esc(SYS[s]); }).join(' · ') + '</span></div>' +
        '<h4>Why it is on this list</h4><ul class="sx-why">' + x.why.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
        '<dl class="sx-facts"><dt>Symptoms in the source</dt><dd>' + sentences(c.f.symptoms) + '</dd><dt>How it is diagnosed</dt><dd>' + sentences(c.f.diagnosis) + '</dd><dt>Usual care</dt><dd>' + sentences(c.f.treatment) + '</dd>' + (c.f.prevention ? '<dt>Prevention</dt><dd>' + sentences(c.f.prevention) + '</dd>' : '') + '</dl>' +
        '<p class="sx-src">From the infobox of <a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(c.w) + '" target="_blank" rel="noopener noreferrer">Wikipedia, “' + esc(c.w.replace(/_/g, ' ')) + '” ↗</a>, read 15 December 2026.</p></li>';
    }).join('') + '</ol>';
    html += '<div class="sx-next"><h3>Sensible next steps</h3><ul><li>Write down what you notice, when it started, and what makes it better or worse.</li><li>Take that note to a licensed doctor, nurse or pharmacist, who can examine you and ask the right questions.</li><li>Do not start, stop or change any medicine because of this page.</li><li>Children and teenagers: show this to a parent, carer or teacher.</li></ul></div>';
    out.innerHTML = html;
    var h = out.querySelector('.sx-urgent'); if (h && !RM) h.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  $('sx-form').addEventListener('submit', go);
  $('cond-sx-clear').addEventListener('click', function () { $('sx-form').reset(); $('sx-heard').textContent = ''; $('cond-sx-out').innerHTML = ''; });
  window.LLLSymptomExplorer = { heard: heard, run: go };
})();
