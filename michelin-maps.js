/* Google Maps search link helper for every Michelin restaurant card. */
(function () {
  window.LLL_MAP_URL = function (name, city, country) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([name, city, country].filter(Boolean).join(' ')).replace(/%20/g, '+');
  };
  window.LLL_MAP_LINK = function (name, city, country) {
    var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    return '<a class="mich-map-link" href="' + e(window.LLL_MAP_URL(name, city, country)) + '" target="_blank" rel="noopener noreferrer">View on Google Maps ↗</a>';
  };
})();
