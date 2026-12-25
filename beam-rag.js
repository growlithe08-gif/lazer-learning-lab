/* T37: Beam's grounded retrieval. The site loads this file, and a person file for the letters in the question, only when a visitor asks something.
   Rows come from beam-rag/*.json (built from the Lab's own checked data by qa/build-beam-crosswing.js). The block between the markers is copied into
   beam-server/worker.js by that builder, so the live guide and the offline guide pick the same passages. Nothing here writes new facts. */
(function (root) {
  'use strict';
  /* RAG-CORE-START (generated copy in beam-server/worker.js: edit beam-rag.js only) */
  const RAG = (function () {
    const STOP = new Set('a an the of in on at to for and or is are was were be been do does did i me my you your we our it its this that these those what which who whom whose when where why how can could would should will shall may might tell show give find about please with from by as into than then so if but not no any some there here have has had just also know list name names named called compare comparison versus vs real actual much many more most am say said see look want like go lab beam room rooms page museum'.split(' '));
    const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/gi, 'o').replace(/ł/gi, 'l').replace(/đ/gi, 'd').replace(/ß/g, 'ss').toLowerCase().replace(/['’]s\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const SYN = { soccer: 'football', dinosaur: 'fossils', dinosaurs: 'fossils', planets: 'planet', stars: 'constellations', songs: 'song', xmas: 'christmas', carols: 'christmas', gods: 'deity', god: 'deity', wrestlers: 'wrestling', boxers: 'boxing', fighters: 'ufc', abudhabi: 'abu', usa: 'states', uk: 'kingdom', racing: 'motorsport', zoo: 'animals', restaurants: 'michelin' };
    const stem = t => t.length > 4 ? t.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1') : t;
    const terms = q => { const o = []; fold(q).split(' ').forEach(t => { if (t.length < 2 || STOP.has(t)) return; if (o.indexOf(t) < 0) o.push(t); if (SYN[t] && o.indexOf(SYN[t]) < 0) o.push(SYN[t]); }); return o; };
    const prep = r => { const t = fold(r[0]), a = fold(r[3]), x = fold(r[2]); return { r: r, t: ' ' + t.split(' ').map(stem).join(' ') + ' ', a: ' ' + a.split(' ').map(stem).join(' ') + ' ', x: ' ' + x.split(' ').map(stem).join(' ') + ' ', tn: t, names: [t, fold(String(r[0]).replace(/\(.*?\)/g, ''))].concat(String(r[3] || '').split('|').map(fold)).filter(n => n.length > 3) }; };
    const index = rows => { const d = rows.map(prep), df = new Map(); d.forEach(e => { new Set((e.t + e.a + e.x).split(' ')).forEach(t => { if (t) df.set(t, (df.get(t) || 0) + 1); }); }); return { d, df, n: d.length }; };
    /* score: rare words count most; a whole public, legal or former name in the question wins outright; the visitor's own room breaks ties */
    const search = (sets, q, o) => { o = o || {}; const T = terms(q).map(stem), f = ' ' + fold(q) + ' ', out = []; if (!T.length) return out;
      sets.forEach(S => { const w = T.map(t => Math.log(1 + S.n / (1 + (S.df.get(t) || 0))));
        S.d.forEach(e => { let s = 0, hit = 0; T.forEach((t, i) => { const p = ' ' + t + ' '; let v = 0; if (e.t.indexOf(p) >= 0) v = 2.6; else if (e.a.indexOf(p) >= 0) v = 1.5; else if (e.x.indexOf(p) >= 0) v = 1; if (v) { hit++; s += v * w[i]; } });
          if (!hit) return; s *= .55 + .45 * hit / T.length; let full = 0, one = false; e.names.forEach(n => { if (n.indexOf(' ') > 0 && f.indexOf(' ' + n + ' ') >= 0) full = Math.max(full, n.length); }); if (full) s += 24 + full; else if (e.names.some(n => f.indexOf(' ' + n + ' ') >= 0)) { s += S.n < 5000 && S.core ? 14 : 9; one = true; }
          if (full || one) s += Math.min(e.x.length, 300) / 100;   // of two cards for one person, the fuller one leads
          if (o.room && e.r[1].split(/[?#]/)[0] === o.room) s *= 1.15; out.push({ r: e.r, s, hit, full: !!full, one }); }); });
      out.sort((x, y) => y.s - x.s); const seen = new Set(), top = []; for (const h of out) { const k = fold(h.r[0]) + h.r[1]; if (seen.has(k)) continue; seen.add(k); top.push(h); if (top.length >= (o.k || 6)) break; }
      return top.filter(h => h.s >= top[0].s * .3); };
    const letters = q => { const c = new Set(); terms(q).filter(t => t.length > 2).sort((a, b) => b.length - a.length).slice(0, 4).forEach(t => c.add(t.slice(0, 2))); return [...c]; };
    return { fold, terms, index, search, letters };
  })();
  /* RAG-CORE-END */
  if (typeof module !== 'undefined' && module.exports) { module.exports = RAG; return; }
  const cache = {}, base = 'beam-rag/';
  const load = f => cache[f] || (cache[f] = fetch(base + f + '.json').then(r => { if (!r.ok) throw Error(f); return r.json(); }).then(j => { const S = RAG.index(j.rows); S.core = f === 'core'; return S; }).catch(() => { delete cache[f]; return null; }));
  /* top passages for a question; ctx: { room, subject } */
  function retrieve(q, ctx, k) {
    ctx = ctx || {}; const nameish = RAG.letters(q);
    return Promise.all([load('core')].concat(nameish.map(c => load('n-' + c)))).then(S => RAG.search(S.filter(Boolean), q, { room: ctx.room, k: k || 6 }));
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), MED = ' This is general education, not medical advice.';
  /* offline answer: quote the best passages, one link for each room used. Returns null when nothing is close enough, so Beam can say so plainly. */
  function answer(q, ctx) {
    /* a comparison is two questions: the best passage for each side, or no answer if one side is missing */
    const c = /^\s*(?:please\s+)?(?:compare|what(?:'s| is) the difference between)\s+(.+?)\s+(?:and|vs\.?|versus|with|to)\s+(.+?)\s*\??\s*$/i.exec(q) || /^\s*(.+?)\s+(?:vs\.?|versus)\s+(.+?)\s*\??\s*$/i.exec(q);
    if (c) return Promise.all([single(c[1], ctx), single(c[2], ctx)]).then(R => R[0] && R[1] && (R[0].named && R[1].named) ? { byName: true, named: true, answer: R[0].answer + ' ' + R[1].answer, links: R[0].links.slice(0, 1).concat(R[1].links.slice(0, 1).filter(l => l.url !== R[0].links[0].url)), guide: 'rag', hits: R[0].hits.concat(R[1].hits), subj: R[0].subj } : null);
    return single(q, ctx);
  }
  function single(q, ctx) {
    return retrieve(q, ctx, 6).then(H => {
      if (!H.length) return null; const T = RAG.terms(q), best = H[0], cover = best.hit / T.length;
      if (!best.full && (best.s < 7 || cover < .5)) return null;
      /* "Who is Jane Doe?": a person must match by name, a near miss on one word is not an answer */
      const who = /^\s*(?:who(?:'s| is| was)|tell me about|when (?:was|is|did)|how old (?:is|was))\s+(.+?)(?:\s+(?:born|die|died))?\s*\??\s*$/i.exec(q); if (who && !best.full && !best.one) { const N = RAG.terms(who[1]).filter(t => !/^\d+$/.test(t)), t = ' ' + RAG.fold(best.r[0] + ' ' + best.r[3] + ' ' + best.r[2]) + ' '; if (N.length && !N.every(x => t.indexOf(' ' + x) >= 0)) return null; }
      const use = [best];
      const text = use.map(h => { const legal = h.r[3] && h.full && /^(wrestling|boxing|ufc|people|f1|motogp|nba|wnba|nfl|mlb|nhl|cricket|tennis|athlete|olympics)/.test(h.r[1]) ? (h.r[3].split('|').map(s => s.trim()).filter(a => (' ' + RAG.fold(q) + ' ').indexOf(' ' + RAG.fold(a) + ' ') >= 0)[0] || '') : ''; return (legal && RAG.fold(h.r[0]) !== RAG.fold(legal) && h.r[2].indexOf(legal) < 0 ? legal + ' is also a name of ' + h.r[0] + '. ' : '') + cap(h.r[2]); }).join(' ').replace(/\.\.(?=\s|$)/g, '.');
      const links = [], seen = {}; H.filter(h => use.indexOf(h) >= 0 || h.s > best.s * .55).forEach(h => { if (!seen[h.r[1]] && links.length < 4) { seen[h.r[1]] = 1; links.push({ title: h.r[1] === 'people.html' || /wrestling|boxing|ufc|registry/.test(h.r[1]) ? h.r[0] : h.r[0], url: h.r[1] }); } });
      return { byName: !!(best.full || best.one && /^\s*(who|tell me about)\b/i.test(q)), named: !!(best.full || best.one), answer: text + (/\b(disease|symptom|condition|medicine|health)\b/i.test(q) ? MED : ''), links, guide: 'rag', hits: H.map(h => h.r[0]), subj: { name: best.r[0], kind: 'record', room: best.r[1], text } };
    });
  }
  root.LLL_BEAM_RAG = { retrieve, answer, core: RAG };
})(typeof window !== 'undefined' ? window : this);
