/* T34 festive scenes: each festival room shows a living 3D diorama under its hero (lll3d-src/festive.js).
   The 3D engine is loaded only when the scene is about to scroll into view; without WebGL the section is not shown. */
(function () {
  'use strict';
  var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  var MAP = {
    'christmas-characters': ['christmas', 'Christmas Eve in a winter village'], 'christmas-songs': ['christmas', 'Christmas Eve in a winter village'],
    'halloween': ['halloween', 'A pumpkin patch on Halloween night'], 'lunar-new-year': ['lunar', 'A lantern street at the Lunar New Year'],
    'mid-autumn-festival': ['midautumn', 'A moon garden at the Mid-Autumn Festival'], 'holi': ['holi', 'A square on the morning of Holi'],
    'obon': ['obon', 'Lanterns on the river at Obon'], 'dia-de-los-muertos': ['muertos', 'An ofrenda for the Day of the Dead'],
    'hanukkah': ['hanukkah', 'A window on a night of Hanukkah'], 'world-festivals': ['diwali', 'A courtyard of lights for Diwali']
  };
  var M = MAP[page]; if (!M) return;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function mount() {
    var hero = document.querySelector('main .rm-hero') || document.querySelector('main > section'); if (!hero) return;
    var sec = el('section', 'rm-sec wrap lll-fest3d'); sec.setAttribute('aria-labelledby', 'fest3d-h');
    sec.innerHTML = '<h2 id="fest3d-h">' + M[1] + '</h2><div class="fest3d-stage"><canvas class="fest3d-cv" role="img" aria-label="' + M[1] + ', a 3D scene"></canvas>' +
      '<button type="button" class="fest3d-pause" aria-pressed="false">Pause</button></div><p class="fest3d-cap"></p>' +
      '<p class="fest3d-note">Drag to look around. An illustrated scene, not to scale and not a record of any one celebration.</p>';
    hero.parentNode.insertBefore(sec, hero.nextSibling);
    var cv = sec.querySelector('canvas'), started = false;
    function start() {
      if (started) return; started = true;
      var go = function () {
        if (!window.LLL3D || !window.LLL3D.supported() || !window.LLL3D.festive) { sec.hidden = true; return; }
        try {
          var s = window.LLL3D.festive(cv, M[0]); sec.querySelector('.fest3d-cap').textContent = s.caption; sec.classList.add('on');
          var b = sec.querySelector('.fest3d-pause'); b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Play' : 'Pause'; s.pause(on); });
        } catch (e) { sec.hidden = true; if (window.console) console.warn('festive scene failed', e); }
      };
      if (window.LLL3D) return go();
      var sc = document.createElement('script'); sc.src = 'lll3d.js'; sc.onload = go; sc.onerror = function () { sec.hidden = true; }; document.head.appendChild(sc);
    }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '600px 0px' }); io.observe(sec); } else start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
