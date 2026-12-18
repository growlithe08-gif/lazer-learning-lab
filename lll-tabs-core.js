/* Shared tab accessibility + init status for the room tab rows (At the Table, Awards, wing rooms).
   - roving tabindex, aria-controls / role=tabpanel
   - keyboard activation (Enter/Space) moves focus into the panel; arrow keys keep focus on the tab row
   - window.LLL_TABS_STATUS + <html data-tabs="ready|failed"> so a silent init failure is detectable (see qa/check-tabs.py) */
(function () {
  'use strict';
  var S = window.LLL_TABS_STATUS = window.LLL_TABS_STATUS || {};
  var uid = 0;
  function firstVisible(nodes) { for (var i = 0; i < nodes.length; i++) if (nodes[i].offsetHeight > 0) return nodes[i]; return nodes[0]; }
  /* nav: the tab row; key: active key; panels: {key: [nodes]} */
  window.lllTabsA11y = function (nav, key, panels) {
    if (!nav.__core) {
      nav.__core = true;
      nav.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { nav.__arrow = true; setTimeout(function () { nav.__arrow = false; }, 50); } }, true);
      nav.addEventListener('click', function (e) { nav.__kbd = e.detail === 0; setTimeout(function () { nav.__kbd = false; }, 50); }, true);
    }
    var btns = nav.querySelectorAll('button[role="tab"]');
    btns.forEach(function (b) {
      var k = b.getAttribute('data-at') || b.getAttribute('data-aw') || b.getAttribute('data-rt');
      if (!b.id) b.id = 'lll-tab-' + (++uid);
      var on = k === key;
      b.setAttribute('tabindex', on ? '0' : '-1');
      var nodes = panels[k] || [];
      nodes.forEach(function (n, i) { n.setAttribute('role', 'tabpanel'); n.setAttribute('aria-labelledby', b.id); if (!n.id) n.id = 'lll-tp-' + k + '-' + i; });
      if (nodes[0]) b.setAttribute('aria-controls', nodes[0].id);
    });
    var cur = panels[key] || [];
    if (nav.__kbd && !nav.__arrow && cur.length) {
      var t = firstVisible(cur); if (t) { t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: false }); } catch (e) { t.focus(); } }
    }
  };
  /* focus a jump target (in-page link / hash) so keyboard users land on it */
  window.lllFocus = function (t) { if (!t) return; if (!/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(t.tagName) && !t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) {} };
  /* status: report({page, tabs, missing:[selectors]}) */
  window.lllTabsReport = function (page, tabs, missing) {
    var ok = tabs > 1 && !missing.length;
    S[page] = { ok: ok, tabs: tabs, missing: missing };
    document.documentElement.setAttribute('data-tabs', ok ? 'ready' : 'failed');
    if (!ok && window.console) console.warn('[LLL tabs] ' + page + ' did not initialise cleanly', S[page]);
  };
})();
