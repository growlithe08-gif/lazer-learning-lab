/* Adds an "On Your Birthday" entry button under the main heading of Makers, Moments and the Time Machine. */
(function () {
  var h = document.querySelector('main h1, h1'); if (!h || document.getElementById('bd-link')) return;
  var a = document.createElement('p'); a.id = 'bd-link'; a.style.cssText = 'margin:.6rem 0';
  a.innerHTML = '<a href="birthday.html" style="display:inline-block;background:#D4AF37;color:#0B1021;font-weight:700;border-radius:8px;padding:.5rem .9rem;text-decoration:none">🎂 On Your Birthday: find your twins</a>';
  h.parentNode.insertBefore(a, h.nextSibling);
})();
