/* T12 before/after: the naked eye against Galileo's telescope. The range input does the work, so keyboard and touch both drive it. */
(function () {
  'use strict';
  document.querySelectorAll('.tm-compare').forEach(function (box) {
    var r = box.querySelector('.tm-compare-range'); if (!r) return;
    var set = function () { box.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set); set();
  });
})();
