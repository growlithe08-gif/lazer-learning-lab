/* ============================================================
   📍 TAKE ME THERE — the LLL Airways flight.
   Clicking "Take me there" on a country or wonder card plays a short cutscene:
   boarding pass → flight arc on the globe → landing at the real main airport,
   in the sky colours of the local time there → taxi to the gate → the arrivals
   hall (split-flap board, signs, passport control) → a passport stamp.
   Ctrl/Cmd-click (or middle-click) still opens Google Maps straight away.
   Needs airports-data.js. Loads world-data.js for the globe if the page hasn't.
   ============================================================ */
(function () {
  'use strict';
  if (typeof AIRPORTS === 'undefined') return;
  const HOME_KEY = 'lll_home_airport', STAMP_KEY = 'lll_flight_stamps';
  const CRUISE_KMH = 850, EARTH_KM = 6371, DEG = Math.PI / 180;
  const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const country = code => (typeof COUNTRIES !== 'undefined' ? COUNTRIES.find(c => c.code === code) : null);

  /* ---------- home airport ---------- */
  function homeAirport() {
    let code = 'LLL'; try { code = localStorage.getItem(HOME_KEY) || 'LLL'; } catch (e) { /* storage off */ }
    if (code !== 'LLL' && AIRPORTS[code] && country(code)) return Object.assign({ code }, AIRPORTS[code]);
    return Object.assign({ code: 'LLL' }, HOME_AIRPORT_LLL);
  }
  function setHome(code) { try { localStorage.setItem(HOME_KEY, code); } catch (e) { /* storage off */ } }

  /* ---------- geometry ---------- */
  const toVec = (lat, lon) => [Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG)];
  const toLatLon = v => [Math.asin(Math.max(-1, Math.min(1, v[2]))) / DEG, Math.atan2(v[1], v[0]) / DEG];
  function slerp(a, b, t) {
    const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), w = Math.acos(d);
    if (w < 1e-6) return a.slice();
    const s = Math.sin(w), k1 = Math.sin((1 - t) * w) / s, k2 = Math.sin(t * w) / s;
    return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
  }
  function distanceKm(a, b) { const v1 = toVec(a.lat, a.lon), v2 = toVec(b.lat, b.lon); return Math.acos(Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]))) * EARTH_KM; }

  /* ---------- time ---------- */
  function partsIn(tz, date) {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' });
    const o = {}; f.formatToParts(date).forEach(p => { o[p.type] = p.value; });
    return { time: `${o.hour === '24' ? '00' : o.hour}:${o.minute}`, hour: (+o.hour % 24) + (+o.minute) / 60, weekday: o.weekday, date: `${o.day} ${o.month} ${o.year}` };
  }
  function skyFor(hour) {
    if (hour >= 5 && hour < 7) return { id: 'dawn', label: 'Sunrise', sky: ['#2b2a5c', '#c0567a', '#ffb36b'], sun: true, sunY: 0.78 - (hour - 5) * 0.12 };
    if (hour >= 7 && hour < 17) return { id: 'day', label: 'Daytime', sky: ['#2f7fd6', '#6fb6ee', '#cfe9fb'], sun: true, sunY: 0.18 + Math.abs(hour - 12) * 0.045 };
    if (hour >= 17 && hour < 20) return { id: 'dusk', label: 'Sunset', sky: ['#28214f', '#b44a6d', '#ff9a52'], sun: true, sunY: 0.5 + (hour - 17) * 0.11 };
    return { id: 'night', label: 'Night', sky: ['#05070f', '#0d1430', '#1c2550'], sun: false, sunY: 0 };
  }
  const hm = mins => `${Math.floor(mins / 60)} h ${String(Math.round(mins % 60)).padStart(2, '0')} min`;

  /* ---------- globe (orthographic, drawn on a 2D canvas) ---------- */
  let shapes = null;
  function loadWorld() {
    if (shapes) return Promise.resolve();
    const ready = () => { shapes = WORLD_SHAPES.map(s => ({ code: s[0], rings: s[2].map(r => { const out = []; for (let i = 0; i < r.length; i += 2) out.push([r[i + 1] * DEG, r[i] * DEG]); return out; }) })); };
    if (typeof WORLD_SHAPES !== 'undefined') { ready(); return Promise.resolve(); }
    return new Promise(res => {
      const s = document.createElement('script'); s.src = 'world-data.js';
      s.onload = () => { if (typeof WORLD_SHAPES !== 'undefined') ready(); res(); };
      s.onerror = () => res();   // without outlines we still draw the ocean, graticule, and arc
      document.head.appendChild(s);
    });
  }
  function project(lat, lon, c, R, cx, cy, h) {   // lat/lon in radians; h = height above the surface (0–0.2)
    const cosc = Math.sin(c.lat) * Math.sin(lat) + Math.cos(c.lat) * Math.cos(lat) * Math.cos(lon - c.lon);
    let x = Math.cos(lat) * Math.sin(lon - c.lon), y = Math.cos(c.lat) * Math.sin(lat) - Math.sin(c.lat) * Math.cos(lat) * Math.cos(lon - c.lon);
    const k = 1 + (h || 0);
    return { x: cx + R * x * k, y: cy - R * y * k, vis: cosc > -(h || 0) * 0.9, cosc, rx: x, ry: y };
  }
  function drawGlobe(ctx, W, H, view, route, t, opts) {
    const cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) * 0.4 * view.zoom;
    ctx.clearRect(0, 0, W, H);
    // ocean
    const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    g.addColorStop(0, '#1d4f7a'); g.addColorStop(1, '#0b2440');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    // graticule
    ctx.strokeStyle = 'rgba(69,232,214,0.12)'; ctx.lineWidth = 1;
    for (let lo = -180; lo < 180; lo += 30) { ctx.beginPath(); let pen = false; for (let la = -90; la <= 90; la += 5) { const p = project(la * DEG, lo * DEG, view, R, cx, cy); if (p.vis) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false; } ctx.stroke(); }
    for (let la = -60; la <= 60; la += 30) { ctx.beginPath(); let pen = false; for (let lo = -180; lo <= 180; lo += 5) { const p = project(la * DEG, lo * DEG, view, R, cx, cy); if (p.vis) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false; } ctx.stroke(); }
    // land: points behind the horizon are pulled onto the rim so shapes stay closed
    if (shapes) {
      shapes.forEach(s => {
        const hl = s.code && s.code === opts.destCode;
        ctx.fillStyle = hl ? 'rgba(255,79,160,0.85)' : '#3d6b4f'; ctx.strokeStyle = hl ? '#ffd1e6' : 'rgba(10,30,20,0.6)'; ctx.lineWidth = hl ? 1.2 : 0.6;
        s.rings.forEach(ring => {
          let any = false; ctx.beginPath();
          ring.forEach((pt, i) => {
            const p = project(pt[0], pt[1], view, R, cx, cy);
            let x = p.x, y = p.y;
            if (!p.vis) { const n = Math.hypot(p.rx, p.ry) || 1; x = cx + R * p.rx / n; y = cy - R * p.ry / n; } else any = true;
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          });
          if (any) { ctx.closePath(); ctx.fill(); ctx.stroke(); }
        });
      });
    }
    ctx.restore();
    // rim glow
    ctx.strokeStyle = 'rgba(93,170,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R + 1, 0, Math.PI * 2); ctx.stroke();
    // route: the part flown so far is solid, the rest dashed
    const N = 90, pts = [];
    for (let i = 0; i <= N; i++) { const s = i / N, v = slerp(route.a, route.b, s), ll = toLatLon(v); pts.push(Object.assign(project(ll[0] * DEG, ll[1] * DEG, view, R, cx, cy, route.lift * Math.sin(Math.PI * s)), { s })); }
    const seg = (from, to, style) => { ctx.beginPath(); let pen = false; pts.forEach(p => { if (p.s < from || p.s > to) return; if (p.vis) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false; }); style(); ctx.stroke(); };
    seg(t, 1, () => { ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; });
    seg(0, t, () => { ctx.setLineDash([]); ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = 2.6; });
    ctx.setLineDash([]);
    // end points
    const dot = (p, color, label, below) => { if (!p.vis) return; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = '600 12px "IBM Plex Mono", monospace'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, p.x, p.y + (below ? 18 : -10)); };
    dot(pts[0], '#45e8d6', opts.fromCode, false); dot(pts[N], '#ff4fa0', opts.toCode, true);
    // the plane
    const i = Math.min(N - 1, Math.floor(t * N)), p = pts[Math.round(t * N)], q = pts[i + 1];
    if (p && p.vis && opts.showPlane) {
      const ang = Math.atan2(q.y - pts[i].y, q.x - pts[i].x);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0e1420'; ctx.lineWidth = 1;
      ctx.beginPath();   // a little jet seen from above, nose pointing along +x
      ctx.moveTo(11, 0); ctx.lineTo(7, -1.6); ctx.lineTo(1, -1.8); ctx.lineTo(-3, -9); ctx.lineTo(-5.5, -9); ctx.lineTo(-3, -1.8); ctx.lineTo(-8, -1.6); ctx.lineTo(-10, -4.5); ctx.lineTo(-11.5, -4.5);
      ctx.lineTo(-10.5, 0); ctx.lineTo(-11.5, 4.5); ctx.lineTo(-10, 4.5); ctx.lineTo(-8, 1.6); ctx.lineTo(-3, 1.8); ctx.lineTo(-5.5, 9); ctx.lineTo(-3, 9); ctx.lineTo(1, 1.8); ctx.lineTo(7, 1.6); ctx.closePath();
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  /* ---------- the barcode on the pass ---------- */
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function barcode(seed) {
    let h = seed, x = 0, bars = '';
    while (x < 230) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; const w = 1 + (h % 3), gap = 1 + ((h >>> 4) % 3); bars += `<rect x="${x}" y="0" width="${w}" height="34"/>`; x += w + gap; }
    return `<svg class="bp-barcode" viewBox="0 0 230 34" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
  }

  /* ---------- trip details ---------- */
  function buildTrip(target) {
    const from = homeAirport(), to = AIRPORTS[target.key];
    const km = distanceKm(from, to), mins = Math.max(35, km / CRUISE_KMH * 60 + 30);
    const now = new Date(), arrive = new Date(now.getTime() + mins * 60000);
    const dep = partsIn(from.tz, now), arr = partsIn(to.tz, arrive);
    const seed = hash(target.key + from.iata);
    const c = country(target.countryCode);
    return { target, from, to, km, mins, dep, arr, sky: skyFor(arr.hour), seed, c,
      flightNo: 'LL ' + String(c ? parseInt(c.case, 10) || (seed % 900) + 100 : (seed % 900) + 100).padStart(3, '0'),
      gate: 'ABCDEF'[seed % 6] + (1 + (seed >>> 3) % 24), seat: (4 + (seed >>> 7) % 36) + 'ACDF'[(seed >>> 11) % 4],
      arrGate: 'ABCDEFGH'[(seed >>> 5) % 8] + (2 + (seed >>> 9) % 40), belt: 1 + (seed >>> 13) % 12,
      boarding: partsIn(from.tz, new Date(now.getTime() - 25 * 60000)).time };
  }

  /* ---------- overlay ---------- */
  let ov = null, timers = [], raf = 0, lastTrigger = null, current = null;
  function clearTimers() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

  function passHTML(T) {
    const homeOpts = ['<option value="LLL">LLL · South Pole, Antarctica (made up)</option>'].concat(
      COUNTRIES.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => `<option value="${c.code}"${T.from.code === c.code ? ' selected' : ''}>${esc(AIRPORTS[c.code].iata)} · ${esc(c.name)}</option>`)).join('');
    return `
      <div class="bp" role="group" aria-label="Boarding pass">
        <div class="bp-main">
          <div class="bp-top"><span class="bp-airline"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="#0e1420" stroke="#45e8d6" stroke-width="2"/><path d="M14 12 L14 28 L26 28" fill="none" stroke="#ff4fa0" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>LLL Airways</span><span class="bp-kind">Boarding pass</span></div>
          <div class="bp-route">
            <div><span class="bp-code">${esc(T.from.iata)}</span><span class="bp-city">${esc(T.from.city)}</span></div>
            <span class="bp-arrow" aria-hidden="true">✈</span>
            <div class="to"><span class="bp-code">${esc(T.to.iata)}</span><span class="bp-city">${esc(T.to.city)}</span></div>
          </div>
          <dl class="bp-grid">
            <div><dt>Passenger</dt><dd>Lab Explorer</dd></div>
            <div><dt>Flight</dt><dd>${esc(T.flightNo)}</dd></div>
            <div><dt>Date</dt><dd>${esc(T.dep.date)}</dd></div>
            <div><dt>Boarding</dt><dd>${esc(T.boarding)}</dd></div>
            <div><dt>Gate</dt><dd>${esc(T.gate)}</dd></div>
            <div><dt>Seat</dt><dd>${esc(T.seat)}</dd></div>
            <div><dt>Distance</dt><dd>${Math.round(T.km).toLocaleString('en')} km</dd></div>
            <div><dt>Flight time</dt><dd>${hm(T.mins)}</dd></div>
          </dl>
          <label class="bp-home">Flying from <select data-home>${homeOpts}</select></label>
        </div>
        <div class="bp-stub">
          <span class="bp-stub-k">To</span><span class="bp-stub-v">${esc(T.to.iata)}</span>
          <span class="bp-stub-k">Seat</span><span class="bp-stub-v">${esc(T.seat)}</span>
          <span class="bp-stub-k">Class</span><span class="bp-stub-v small">Curiosity</span>
          ${barcode(T.seed)}
        </div>
      </div>
      <div class="fly-boardbar"><span class="fly-progress"><i></i></span><button type="button" class="fly-btn primary" data-act="board">Board now ✈</button><button type="button" class="fly-btn" data-act="cockpit">🎮 Fly it yourself (2.5D cockpit)</button></div>`;
  }
  function landHTML(T) {
    const s = T.sky, stars = s.id === 'night' ? Array.from({ length: 40 }, (_, i) => { const h = hash(T.to.iata + i); return `<i style="left:${h % 100}%;top:${(h >>> 8) % 55}%;opacity:${0.4 + ((h >>> 16) % 60) / 100}"></i>`; }).join('') : '';
    const lights = s.id === 'night' || s.id === 'dusk' || s.id === 'dawn';
    return `
      <div class="land sky-${s.id}" style="--s1:${s.sky[0]};--s2:${s.sky[1]};--s3:${s.sky[2]}">
        <div class="land-stars">${stars}</div>
        ${s.sun ? `<div class="land-sun" style="top:${(s.sunY * 100).toFixed(0)}%"></div>` : '<div class="land-moon"></div>'}
        <div class="land-ground${lights ? ' lit' : ''}"><div class="land-runway"><span></span><span></span><span></span><span></span><span></span><span></span></div></div>
        <svg class="land-plane" viewBox="0 0 120 40" aria-hidden="true"><path d="M6 22 Q4 18 10 17 L82 15 Q100 15 112 21 Q114 23 110 24 L84 26 L12 26 Q6 26 6 22Z" fill="#f3f5fb"/><path d="M40 20 L64 4 L72 4 L58 20Z M42 24 L60 34 L68 34 L56 24Z M10 18 L4 6 L12 6 L22 17Z" fill="#45e8d6"/><path d="M84 18 h10 v2 h-10z M70 18 h8 v2 h-8z M56 18 h8 v2 h-8z M42 18 h8 v2 h-8z" fill="#0e1420" opacity=".55"/><text x="30" y="24" font-size="5" font-family="IBM Plex Mono, monospace" fill="#ff4fa0" font-weight="700">LLL</text></svg>
        <div class="land-card">
          <p class="land-welcome">Now landing</p>
          <h3>${esc(T.to.name)} <span>${esc(T.to.iata)}</span></h3>
          <p class="land-time"><strong>${esc(T.arr.time)}</strong> local time, ${esc(T.arr.weekday)} · ${esc(s.label.toLowerCase())}</p>
          ${T.to.note ? `<p class="land-note">${esc(T.to.note)}</p>` : ''}
          <p class="land-taxi">Touchdown. Taxiing to gate ${esc(T.arrGate)}…</p>
        </div>
      </div>`;
  }
  /* the arrivals hall: split-flap board, wayfinding signs, passport control */
  function boardRows(T) {
    const pad = (x, n) => (x + ' '.repeat(n)).slice(0, n).toUpperCase();
    const others = Object.keys(AIRPORTS).filter(k => k.length === 2 && AIRPORTS[k].iata !== T.to.iata && AIRPORTS[k].iata !== T.from.iata);
    const STAT = ['LANDED', 'ON TIME', 'DELAYED', 'BAGGAGE', 'ON TIME', 'LANDED'];
    const [hh, mm] = T.arr.time.split(':').map(Number);
    const at = off => { const t = ((hh * 60 + mm + off) % 1440 + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
    const rows = [];
    for (let i = 0; i < 5; i++) {
      const h = hash(T.to.iata + i), a = AIRPORTS[others[h % others.length]];
      rows.push({ t: at(-25 + i * 14 - (i === 0 ? 0 : 0)), from: a.city.split(',')[0], fl: 'LL ' + String(100 + h % 900), st: STAT[(h >>> 4) % STAT.length], ours: false });
    }
    rows.splice(2, 0, { t: T.arr.time, from: T.from.city.split(',')[0], fl: T.flightNo, st: 'LANDED', ours: true });
    return rows.map(r => ({ ours: r.ours, cells: [pad(r.t, 5), pad(r.from, 13), pad(r.fl, 6), pad(r.st, 9)] }));
  }
  function flapRow(cells, ours) {
    return `<div class="flap-row${ours ? ' ours' : ''}">${cells.map((c, i) => `<span class="flap-cell c${i}">${[...c].map(ch => `<i data-ch="${esc(ch)}">${ch === ' ' ? '&nbsp;' : esc(ch)}</i>`).join('')}</span>`).join('')}</div>`;
  }
  function terminalHTML(T) {
    const s = T.sky, lights = s.id !== 'day';
    const where = T.c ? `${T.c.flag} ${esc(T.c.name)}` : esc(T.to.city);
    return `
      <div class="term sky-${s.id}" style="--s1:${s.sky[0]};--s2:${s.sky[1]};--s3:${s.sky[2]}">
        <div class="term-window">
          ${s.sun ? `<div class="term-sun" style="top:${(s.sunY * 70).toFixed(0)}%"></div>` : '<div class="term-moon"></div>'}
          <div class="term-apron${lights ? ' lit' : ''}"></div>
          <svg class="term-plane" viewBox="0 0 120 40" aria-hidden="true"><path d="M6 22 Q4 18 10 17 L82 15 Q100 15 112 21 Q114 23 110 24 L84 26 L12 26 Q6 26 6 22Z" fill="#f3f5fb"/><path d="M40 20 L64 4 L72 4 L58 20Z M42 24 L60 34 L68 34 L56 24Z M10 18 L4 6 L12 6 L22 17Z" fill="#45e8d6"/><text x="30" y="24" font-size="5" font-family="IBM Plex Mono, monospace" fill="#ff4fa0" font-weight="700">LLL</text></svg>
          <div class="term-bridge"></div>
          <div class="term-mullions"></div>
        </div>
        <div class="term-ceiling"><i></i><i></i><i></i><i></i></div>
        <div class="term-signs" aria-label="Signs">
          <span class="wf"><b>Gate ${esc(T.arrGate)}</b></span>
          <span class="wf"><span class="wf-ico" aria-hidden="true">🛂</span>Passport control <span class="wf-arr" aria-hidden="true">→</span></span>
          <span class="wf"><span class="wf-ico" aria-hidden="true">🧳</span>Baggage claim ${T.belt} <span class="wf-arr" aria-hidden="true">↗</span></span>
          <span class="wf dark"><span class="wf-ico" aria-hidden="true">🚕</span>Taxis <span class="wf-ico" aria-hidden="true">🚆</span>Trains</span>
        </div>
        <div class="term-floor"></div>
        <div class="term-main">
          <div class="flapboard" role="table" aria-label="Arrivals board">
            <div class="flap-head"><span>Arrivals</span><span class="flap-clock">${esc(T.arr.time)}</span></div>
            <div class="flap-cols" aria-hidden="true"><span class="c0">Time</span><span class="c1">From</span><span class="c2">Flight</span><span class="c3">Status</span></div>
            <div class="flap-rows">${boardRows(T).map(r => flapRow(r.cells, r.ours)).join('')}</div>
          </div>
          <div class="term-desk">
            <div class="term-welcome"><span class="land-welcome">Welcome to</span><strong>${where}</strong><span class="term-airport">${esc(T.to.name)} · ${esc(T.to.iata)}</span></div>
            <div class="term-booth"><span class="term-booth-sign">Passport control · All passports</span>
              <div class="term-passport"><div class="term-passport-page"><span class="term-passport-label">Entries</span><div class="term-stamp-slot"></div></div></div>
            </div>
          </div>
        </div>
      </div>`;
  }
  function runBoard(root, rm, k) {   // split-flap: every letter clatters through random characters, then settles
    const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:';
    const cells = [...root.querySelectorAll('.flap-row i')];
    if (rm) return;
    cells.forEach((el, i) => {
      const final = el.dataset.ch; if (final === ' ') return;
      let n = 4 + (i % 7) + Math.floor(i / 40);
      const tick = () => { if (!ov || ov.hidden) return; if (n-- <= 0) { el.textContent = final; el.classList.remove('spin'); return; }
        el.textContent = AL[Math.floor(Math.random() * AL.length)]; el.classList.add('spin'); timers.push(setTimeout(tick, 55 * k)); };
      timers.push(setTimeout(tick, (i % 35) * 18 * k));
    });
  }
  function flipOurs(root, text, k) {   // our row: LANDED → AT GATE
    const row = root.querySelector('.flap-row.ours .c3'); if (!row) return;
    const target = (text + ' '.repeat(9)).slice(0, 9);
    [...row.querySelectorAll('i')].forEach((el, i) => { el.dataset.ch = target[i]; let n = 5 + i;
      const tick = () => { if (n-- <= 0) { el.innerHTML = target[i] === ' ' ? '&nbsp;' : esc(target[i]); el.classList.remove('spin'); return; } el.textContent = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; el.classList.add('spin'); timers.push(setTimeout(tick, 55 * k)); };
      timers.push(setTimeout(tick, i * 30 * k)); });
  }
  function chopFor(T) { return (window.LLLX && T.c) ? LLLX.chopSVG(T.c.code, T.c.name, T.to.iata, T.arr.date, T.seed) : stampSVG(T); }
  function stampSVG(T) {
    const name = (T.c ? T.c.name : T.to.city).toUpperCase();
    return `<svg class="stamp" viewBox="0 0 200 200" role="img" aria-label="Passport stamp: arrived ${esc(T.to.iata)}, ${esc(T.arr.date)}">
      <defs><path id="stamp-arc-${T.seed}" d="M30 100 A70 70 0 1 1 170 100 A70 70 0 1 1 30 100"/></defs>
      <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="4"/>
      <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" stroke-width="2"/>
      <text font-size="13" font-weight="700" letter-spacing="3" fill="currentColor" font-family="IBM Plex Mono, monospace"><textPath href="#stamp-arc-${T.seed}">ARRIVED · LLL AIRWAYS · ${esc(name.length > 18 ? name.slice(0, 18) : name)} ·</textPath></text>
      <text x="100" y="98" text-anchor="middle" font-size="34" font-weight="700" fill="currentColor" font-family="Space Grotesk, sans-serif">${esc(T.to.iata)}</text>
      <text x="100" y="122" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor" font-family="IBM Plex Mono, monospace">${esc(T.arr.date.toUpperCase())}</text>
    </svg>`;
  }
  function endHTML(T, mapsUrl, stampsInfo) {
    return `
      <div class="fly-end">
        <div class="fly-passport">
          <div class="fly-passport-page">${chopFor(T)}</div>
          <div class="fly-passport-text">
            <p class="land-welcome">Passport stamped</p>
            <h3>${T.c ? esc(T.c.flag + ' ' + T.c.name) : esc(T.to.city)}</h3>
            <p>${esc(T.from.iata)} → ${esc(T.to.iata)} · ${Math.round(T.km).toLocaleString('en')} km · ${hm(T.mins)} · landed ${esc(T.arr.time)} local time.</p>
            <p class="fly-small">${stampsInfo}</p>${current && current.cockpit ? `<p class="fly-small">Cockpit log: ${esc(current.cockpit)}</p>` : ''}
          </div>
        </div>
        <div class="fly-actions">
          <button type="button" class="fly-btn" data-act="replay">↻ Quick replay</button>
          ${T.c && T.target.key === T.c.code && window.LLLX ? `<a class="fly-btn primary" href="airport-terminal.html?code=${esc(T.c.code)}">🚶 Roam the airport</a><a class="fly-btn" href="study-room.html">🏆 Study Room</a>` : ''}
          <a class="fly-btn primary" href="${esc(mapsUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
          <button type="button" class="fly-btn" data-act="close">Close</button>
        </div>
      </div>`;
  }

  function ensureOverlay() {
    if (ov) return ov;
    ov = document.createElement('div'); ov.className = 'fly'; ov.hidden = true;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'LLL Airways flight');
    ov.innerHTML = `<div class="fly-stage">
      <div class="fly-chrome"><span class="fly-status" aria-live="polite"></span><button type="button" class="fly-btn ghost" data-act="skip">Skip ⏭</button><button type="button" class="fly-btn ghost" data-act="close" aria-label="Close">✕</button></div>
      <div class="fly-scene" data-scene="pass"></div>
      <div class="fly-scene" data-scene="globe"><canvas aria-hidden="true"></canvas><div class="fly-hud"><span data-hud="alt"></span><span data-hud="dist"></span><span data-hud="time"></span></div></div>
      <div class="fly-scene" data-scene="cockpit"></div>
      <div class="fly-scene" data-scene="trivia"></div>
      <div class="fly-scene" data-scene="land"></div>
      <div class="fly-scene" data-scene="terminal"></div>
      <div class="fly-scene" data-scene="end"></div>
    </div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const a = e.target.closest('[data-act]'); if (!a) { if (e.target === ov) close(); return; }
      const act = a.dataset.act, a_ = a;
      if (act === 'close') close();
      else if (act === 'skip') finish();
      else if (act === 'board') takeOff();
      else if (act === 'cockpit') startCockpit();
      else if (act === 'tans') answerTrivia(+a_.dataset.i);
      else if (act === 'tnext') nextTrivia();
      else if (act === 'land') land();
      else if (act === 'replay') play(current.target, current.mapsUrl, 0.55);
    });
    ov.addEventListener('change', e => {
      const sel = e.target.closest('[data-home]'); if (!sel) return;
      setHome(sel.value); clearTimers(); current.trip = buildTrip(current.target);
      showScene('pass'); scene('pass').innerHTML = passHTML(current.trip); scene('pass').querySelector('[data-home]').focus();
      status('Boarding pass updated. Press Board now when you are ready.');
    });
    ov.addEventListener('focusin', e => { if (e.target.closest('[data-home]')) { clearTimers(); const bar = ov.querySelector('.fly-progress'); if (bar) bar.classList.add('paused'); } });
    document.addEventListener('keydown', e => {
      if (!ov || ov.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {   // keep focus inside the dialog
        const f = [...ov.querySelectorAll('button, a[href], select')].filter(x => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.addEventListener('resize', () => { if (ov && !ov.hidden) sizeCanvas(); });
    return ov;
  }
  const scene = id => ov.querySelector(`[data-scene="${id}"]`);
  const status = txt => { ov.querySelector('.fly-status').textContent = txt; };
  function showScene(id) { ov.querySelectorAll('.fly-scene').forEach(s => s.classList.toggle('on', s.dataset.scene === id)); ov.querySelector('[data-act="skip"]').hidden = id === 'end'; }
  function sizeCanvas() {
    const cv = scene('globe').querySelector('canvas'), r = scene('globe').getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(300, r.width) * dpr; cv.height = Math.max(240, r.height) * dpr; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
    cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    if (current && current.lastFrame) current.lastFrame();
  }

  /* ---------- the sequence ---------- */
  function play(target, mapsUrl, speed) {
    ensureOverlay(); clearTimers();
    const rm = reduceMotion(), k = speed || 1;
    current = { target, mapsUrl, k, rm, trip: buildTrip(target), stamped: false };
    ov.hidden = false; document.documentElement.classList.add('fly-open');
    ov.classList.toggle('reduced', rm);
    ov.querySelector('.fly-stage').classList.remove('fade'); void ov.offsetWidth;
    scene('pass').innerHTML = passHTML(current.trip);
    showScene('pass');
    status(`Boarding pass: ${current.trip.from.iata} to ${current.trip.to.iata}, ${hm(current.trip.mins)}.`);
    const bar = ov.querySelector('.fly-progress i'), boardMs = (rm ? 3200 : 3000) * k;
    if (bar) bar.style.animationDuration = boardMs + 'ms';
    ov.querySelector('[data-act="skip"]').focus();
    later(takeOff, boardMs);
  }
  /* ---------- optional 2.5D cockpit mode (flight-cockpit.js is loaded on first use) ---------- */
  function api() { return { get current() { return current; }, scene, showScene, status, clearTimers, later, land, buildTrivia, esc, toVec, toLatLon, slerp, DEG, CRUISE_KMH, hm, reduceMotion, skyFor }; }
  function startCockpit() {
    clearTimers(); const go = () => window.LLLCockpit && window.LLLCockpit.start(api());
    if (window.LLLCockpit) return go();
    const sc = document.createElement('script'); sc.src = 'flight-cockpit.js'; sc.onload = go; sc.onerror = () => status('The cockpit could not load. Use Board now for the quick flight.'); document.head.appendChild(sc);
  }
  function takeOff() {
    clearTimers(); const T = current.trip, rm = current.rm, k = current.k;
    showScene('globe'); sizeCanvas();
    status(`Flying from ${T.from.city} to ${T.to.city}.`);
    loadWorld().then(() => {
      if (ov.hidden || !current || current.trip !== T) return;
      const a = toVec(T.from.lat, T.from.lon), b = toVec(T.to.lat, T.to.lon);
      const span = Math.min(1, T.km / 15000);   // longer flights fly higher and zoom out more
      const route = { a, b, lift: 0.04 + 0.1 * span };
      const cv = scene('globe').querySelector('canvas'), ctx = cv.getContext('2d');
      const hud = n => scene('globe').querySelector(`[data-hud="${n}"]`);
      const dur = (rm ? 2200 : 2600 + 2600 * span) * k;
      const frameAt = t => {
        const e = rm ? 1 : (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        const c = toLatLon(slerp(a, b, rm ? 0.5 : Math.min(1, Math.max(0, e * 1.05 - 0.025))));
        const view = { lat: c[0] * DEG, lon: c[1] * DEG, zoom: rm ? 0.95 - 0.25 * span : 1 - 0.28 * span * Math.sin(Math.PI * e) };
        const W = cv.clientWidth, H = cv.clientHeight;
        drawGlobe(ctx, W, H, view, route, rm ? 1 : e, { destCode: T.c ? T.c.code : '', fromCode: T.from.iata, toCode: T.to.iata, showPlane: true });
        hud('alt').textContent = rm ? 'Arrived' : (e < 0.08 ? 'Taking off' : e > 0.92 ? 'Descending' : 'Cruising at 11,000 m');
        hud('dist').textContent = `${Math.round(T.km * e).toLocaleString('en')} / ${Math.round(T.km).toLocaleString('en')} km`;
        hud('time').textContent = `${hm(T.mins * e)} of ${hm(T.mins)}`;
      };
      current.lastFrame = () => frameAt(rm ? 1 : current.tNow || 0);
      if (rm) { frameAt(1); later(trivia, dur); return; }
      const t0 = performance.now();
      const step = now => {
        const t = Math.min(1, (now - t0) / dur); current.tNow = t; frameAt(t);
        if (t < 1) raf = requestAnimationFrame(step); else later(trivia, 250 * k);
      };
      raf = requestAnimationFrame(step);
    });
  }
  /* ---------- in-flight country trivia: every question comes from our own country and airport data ---------- */
  function pick(arr, n, not, seed) { const out = [], pool = arr.filter(x => x !== not); let h = seed; while (out.length < n && pool.length) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const i = h % pool.length; out.push(pool.splice(i, 1)[0]); } return out; }
  function shuffle(a, seed) { const r = a.slice(); let h = seed; for (let i = r.length - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const j = h % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; }
  const regionOf = c => c.region || (c.regions && c.regions[0]) || '';
  function buildTrivia(T) {
    const c = T.c, qs = [];
    if (typeof COUNTRIES === 'undefined') return qs;
    if (c) {
      const reg = regionOf(c), regs = [...new Set(COUNTRIES.map(regionOf).filter(r => r && r !== reg))];
      if (reg) qs.push({ q: `Our case files place ${c.name} in which region?`, a: reg, o: shuffle([reg].concat(pick(regs, 3, reg, T.seed)), T.seed), why: `${c.name} is filed under “${reg}” in the Lab.` });
      if (c.teaser) {
        const masked = c.teaser.split(c.name).join('this country'), others = pick(COUNTRIES.filter(k => k.code !== c.code), 3, null, T.seed >>> 3).map(k => k.name);
        qs.push({ q: `Which country is this field note about? “${masked}”`, a: c.name, o: shuffle([c.name].concat(others), T.seed >>> 2), why: `That is our field note for ${c.name}.` });
      }
    }
    const codes = Object.keys(AIRPORTS).filter(k => k.length === 2 && AIRPORTS[k].iata !== T.to.iata);
    qs.push({ q: `You are landing at ${T.to.name}. What is its three-letter airport code?`, a: T.to.iata, o: shuffle([T.to.iata].concat(pick(codes, 3, null, T.seed >>> 5).map(k => AIRPORTS[k].iata)), T.seed >>> 4), why: `${T.to.iata} is the code for ${T.to.name} in ${T.to.city}.` });
    return qs;
  }
  function triviaView() {
    const tv = current.trivia, sc = scene('trivia'), q = tv.qs[tv.i];
    if (!q) { sc.innerHTML = `<div class="fly-trivia"><p class="land-welcome">In-flight trivia</p><h3>${tv.score} of ${tv.qs.length} correct</h3><p>${tv.score === tv.qs.length ? 'A perfect score! A trophy is on its way to your Study Room shelf.' : 'Nice flying. Every question came from the Lab’s own country and airport files.'}</p><div class="fly-actions"><button type="button" class="fly-btn primary" data-act="land">Continue to landing ✈</button></div></div>`; const b = sc.querySelector('[data-act="land"]'); if (b) b.focus(); return; }
    sc.innerHTML = `<div class="fly-trivia"><p class="land-welcome">In-flight trivia · question ${tv.i + 1} of ${tv.qs.length}</p><h3>${esc(q.q)}</h3><div class="fly-actions" role="group" aria-label="Answers">${q.o.map((o, i) => `<button type="button" class="fly-btn" data-act="tans" data-i="${i}">${esc(o)}</button>`).join('')}</div><p class="fly-small" role="status" aria-live="polite" data-fb></p><div class="fly-actions"><button type="button" class="fly-btn ghost" data-act="land">Skip trivia</button></div></div>`;
    const b = sc.querySelector('[data-act="tans"]'); if (b) b.focus();
  }
  function answerTrivia(i) {
    const tv = current.trivia, q = tv.qs[tv.i], sc = scene('trivia'); if (!q || tv.locked) return; tv.locked = true;
    const ok = q.o[i] === q.a; if (ok) tv.score++;
    sc.querySelectorAll('[data-act="tans"]').forEach((b, n) => { b.disabled = true; if (q.o[n] === q.a) b.classList.add('primary'); });
    sc.querySelector('[data-fb]').innerHTML = (ok ? '✅ Correct. ' : '❌ Not quite. ') + esc(q.why) + ' <button type="button" class="fly-btn" data-act="tnext">' + (tv.i + 1 < tv.qs.length ? 'Next question' : 'See my score') + '</button>';
    const n = sc.querySelector('[data-act="tnext"]'); if (n) n.focus();
  }
  function nextTrivia() { const tv = current.trivia; tv.i++; tv.locked = false; if (tv.i >= tv.qs.length && !tv.done) { tv.done = true; if (tv.score === tv.qs.length && window.LLLX && current.trip.c) LLLX.addTrophy({ id: 'trivia-' + current.trip.c.code, kind: 'trivia', icon: '🧠', title: 'Trivia ace: ' + current.trip.c.name, sub: 'Perfect in-flight trivia', country: current.trip.c.code }); } triviaView(); }
  function trivia() {
    clearTimers(); const T = current.trip, qs = buildTrivia(T);
    if (!qs.length) return land();
    current.trivia = { qs, i: 0, score: 0, locked: false };
    showScene('trivia'); status('In-flight trivia. Answer, or skip to landing.'); triviaView();
  }
  function land() {
    clearTimers(); const T = current.trip, k = current.k;
    scene('land').innerHTML = landHTML(T); showScene('land');
    status(`Landed at ${T.to.name}. It is ${T.arr.time} local time. Taxiing to gate ${T.arrGate}.`);
    later(terminal, (current.rm ? 3400 : 3700) * k);
  }
  function terminal() {
    clearTimers(); const T = current.trip, k = current.k, rm = current.rm;
    const sc = scene('terminal'); sc.innerHTML = terminalHTML(T); showScene('terminal');
    status(`Inside ${T.to.name}. Follow the signs to passport control.`);
    runBoard(sc, rm, k);
    later(() => flipOurs(sc, 'AT GATE', k), (rm ? 600 : 1700) * k);
    later(() => {   // passport control: the stamp comes down
      const slot = sc.querySelector('.term-stamp-slot'); if (slot) slot.innerHTML = chopFor(T);
      sc.querySelector('.term-passport').classList.add('stamped');
      stampOnce(); status(`Passport stamped at ${T.to.iata}. Welcome to ${T.c ? T.c.name : T.to.city}.`);
    }, (rm ? 1600 : 3000) * k);
    later(finish, (rm ? 4800 : 6000) * k);
  }
  function stampOnce() {
    const T = current.trip;
    if (!T.c || current.stamped) return;
    current.stamped = true;
    try { const s = JSON.parse(localStorage.getItem(STAMP_KEY) || '{}'); s[T.c.code] = (s[T.c.code] || 0) + 1; localStorage.setItem(STAMP_KEY, JSON.stringify(s)); } catch (e) { /* storage off */ }
    if (typeof addPassportStamp === 'function') addPassportStamp(T.c.code);
    if (window.LLLX) LLLX.addChop(T.c.code, T.c.name, T.to.iata, T.arr.date);
  }
  function finish() {
    clearTimers(); const T = current.trip;
    let info = '';
    stampOnce();
    if (T.c && typeof getPassportStamps === 'function') {
      const n = getPassportStamps().filter(code => COUNTRIES.some(c => c.code === code)).length;
      info = `Your passport now has ${n} of ${COUNTRIES.length} countries. <a href="passport.html">See your passport</a>`;
    }
    scene('end').innerHTML = endHTML(T, current.mapsUrl, info); showScene('end');
    status(`Passport stamped for ${T.c ? T.c.name : T.to.city}.`);
    const first = scene('end').querySelector('[data-act="replay"]'); if (first) first.focus();
  }
  function close() {
    clearTimers(); if (!ov) return;
    ov.hidden = true; document.documentElement.classList.remove('fly-open');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  }

  /* ---------- hook the Take me there buttons ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a.btn-travel[data-fly]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const key = a.dataset.fly, countryCode = a.dataset.flyCountry || key;
    if (!AIRPORTS[key]) return;   // no airport on file: fall back to Google Maps
    e.preventDefault(); lastTrigger = a;
    play({ key, countryCode }, a.href);
  });
  window.lllFly = (key, countryCode) => AIRPORTS[key] && play({ key, countryCode: countryCode || key }, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(AIRPORTS[key].name));
})();
