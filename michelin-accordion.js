/* T12 image accordion for the Guidebook's table of distinctions. All text stays in the page; wide screens open one panel at a time. */
(function () {
  'use strict';
  var g = document.querySelector('.mich-guide-grid'); if (!g) return;
  var arts = [].slice.call(g.querySelectorAll(':scope > article')); if (arts.length < 3) return;
  var marks = ['★', '★★', '★★★', '◉', '❦', '✓'];
  g.classList.add('mich-acc');
  arts.forEach(function (a, i) {
    a.tabIndex = 0; a.style.setProperty('--i', i);
    var m = document.createElement('span'); m.className = 'mich-acc-mark'; m.setAttribute('aria-hidden', 'true'); m.textContent = marks[i] || '·'; a.insertBefore(m, a.firstChild);
  });
  var open = function (a) { arts.forEach(function (x) { x.classList.toggle('is-open', x === a); }); };
  open(arts[2]);
  arts.forEach(function (a) {
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(a); });
    a.addEventListener('focus', function () { open(a); });
    a.addEventListener('click', function () { open(a); });
  });
})();
