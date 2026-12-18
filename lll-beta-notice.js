/* Calm "experimental interactive features" notice. Static copy sits on index, about and policy; this adds it to the interactive 2.5D rooms and simulators. */
(function () {
  'use strict';
  var TEXT = 'Some interactive 2.5D rooms, simulators, and live comparison tools are experimental client-side features and may occasionally behave unexpectedly on older browsers or smaller screens—refreshing the page or reporting via our Feedback form helps us refine them.';
  function go() {
    if (document.querySelector('.lll-beta-note')) return;
    var f = document.querySelector('footer.lll-site-footer') || document.querySelector('footer'); if (!f) return;
    var p = document.createElement('p'); p.className = 'lll-beta-note'; p.setAttribute('role', 'note');
    p.innerHTML = '<span aria-hidden="true">ⓘ</span> <span>' + TEXT + '</span>';
    f.parentNode.insertBefore(p, f);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
