/* Verified holding collection for every Gallery work, with a "View Museum on Google Maps" link on each dossier.
   Stolen works show "Current location: Unknown (stolen)" beside the former collection. Where a work exists in several
   versions or impressions, the note names the one this exhibit shows. */
(function () {
  'use strict';
  var M = {
    'Mona Lisa': ['Louvre Museum', 'Paris'], 'The Starry Night': ['Museum of Modern Art (MoMA)', 'New York'],
    'The Great Wave off Kanagawa': ['The Metropolitan Museum of Art', 'New York', 'one of several surviving woodblock impressions held in museums worldwide'],
    'Girl with a Pearl Earring': ['Mauritshuis', 'The Hague'], 'The Persistence of Memory': ['Museum of Modern Art (MoMA)', 'New York'],
    'The Thinker': ['Musée Rodin', 'Paris', 'one cast of a sculpture that exists in many bronze casts worldwide'],
    'The Birth of Venus': ['Uffizi Gallery', 'Florence'], 'The Last Supper': ['Convent of Santa Maria delle Grazie', 'Milan', 'a wall painting, seen in its original refectory'],
    'The Night Watch': ['Rijksmuseum', 'Amsterdam'], 'Las Meninas': ['Museo del Prado', 'Madrid'], 'The Swing': ['Wallace Collection', 'London'],
    'Liberty Leading the People': ['Louvre Museum', 'Paris'], 'Impression, Sunrise': ['Musée Marmottan Monet', 'Paris'],
    'A Sunday Afternoon on the Island of La Grande Jatte': ['Art Institute of Chicago', 'Chicago'], 'The Kiss': ['Belvedere', 'Vienna'],
    'American Gothic': ['Art Institute of Chicago', 'Chicago'], 'Nighthawks': ['Art Institute of Chicago', 'Chicago'],
    'Guernica': ['Museo Nacional Centro de Arte Reina Sofía', 'Madrid'], 'The School of Athens': ['Apostolic Palace (Raphael Rooms), Vatican Museums', 'Vatican City', 'a fresco, seen on its original wall'],
    'The Arnolfini Portrait': ['National Gallery', 'London'], 'The Garden of Earthly Delights': ['Museo del Prado', 'Madrid'],
    'The Annunciation': ['Uffizi Gallery', 'Florence'], 'The Ambassadors': ['National Gallery', 'London'], 'The Milkmaid': ['Rijksmuseum', 'Amsterdam'],
    'The Art of Painting': ['Kunsthistorisches Museum', 'Vienna'], 'The Anatomy Lesson of Dr. Nicolaes Tulp': ['Mauritshuis', 'The Hague'],
    'The Jewish Bride': ['Rijksmuseum', 'Amsterdam'], 'The Laughing Cavalier': ['Wallace Collection', 'London'],
    'The Calling of Saint Matthew': ['San Luigi dei Francesi (Contarelli Chapel)', 'Rome', 'still hanging in the church it was painted for'],
    'Self-Portrait': ['National Gallery of Art', 'Washington, D.C.'], 'The Cardsharps': ['Kimbell Art Museum', 'Fort Worth'],
    'The Concert': ['Isabella Stewart Gardner Museum', 'Boston', '', 'stolen'], 'The Astronomer': ['Louvre Museum', 'Paris'],
    'The Hay Wain': ['National Gallery', 'London'], 'Wanderer above the Sea of Fog': ['Hamburger Kunsthalle', 'Hamburg'],
    'The Fighting Temeraire': ['National Gallery', 'London'], 'The Gleaners': ['Musée d’Orsay', 'Paris'], 'The Lady of Shalott': ['Tate Britain', 'London'],
    'The Coronation of Napoleon': ['Louvre Museum', 'Paris'], 'The Bedroom': ['Art Institute of Chicago', 'Chicago', 'the 1889 version; others are in Amsterdam and Paris'],
    'Paris Street; Rainy Day': ['Art Institute of Chicago', 'Chicago'], 'Bal du moulin de la Galette': ['Musée d’Orsay', 'Paris'],
    'A Bar at the Folies-Bergère': ['Courtauld Gallery', 'London'], 'The Japanese Footbridge': ['National Gallery of Art', 'Washington, D.C.'],
    'The Scream': ['Nasjonalmuseet (National Museum)', 'Oslo', 'the 1893 version; Munch painted several'], 'The Sleeping Gypsy': ['Museum of Modern Art (MoMA)', 'New York'],
    'The Dream': ['Museum of Modern Art (MoMA)', 'New York'], 'Portrait of Adele Bloch-Bauer I': ['Neue Galerie', 'New York'],
    'Black Square': ['State Tretyakov Gallery', 'Moscow', 'the 1915 version; Malevich made several'], 'The Gulf Stream': ['The Metropolitan Museum of Art', 'New York'],
    'Snap the Whip': ['Butler Institute of American Art', 'Youngstown, Ohio', 'the first version; a second is at the Metropolitan Museum of Art'],
    'Washington Crossing the Delaware': ['The Metropolitan Museum of Art', 'New York'], 'Whistler’s Mother': ['Musée d’Orsay', 'Paris'], 'Whistler\'s Mother': ['Musée d’Orsay', 'Paris'],
    'The Storm on the Sea of Galilee': ['Isabella Stewart Gardner Museum', 'Boston', '', 'stolen']
  };
  var GM = 'https://www.google.com/maps/search/?api=1&query=';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function info(title) {
    var m = M[title]; if (!m) return null;
    return { museum: m[0], city: m[1], note: m[2] || '', stolen: m[3] === 'stolen', url: GM + encodeURIComponent(m[0] + ' ' + m[1]).replace(/%20/g, '+') };
  }
  /* 1: put the verified holding into the record itself (placards, exhibit record, search) */
  function patch() {
    var g = window.LLL_ARCHIVES && window.LLL_ARCHIVES.gallery; if (!g) return;
    g.forEach(function (r) {
      var i = info(r[0]); if (!i) return;
      r[6] = i.stolen ? 'Current location: Unknown (stolen, 18 March 1990). Former collection: ' + i.museum + ', ' + i.city + '.'
                      : i.museum + ', ' + i.city + (i.note ? ' (' + i.note + ')' : '');
    });
  }
  patch();
  /* 2: the "collection" block with a Google Maps link, added to every placard and exhibit record */
  function block(i) {
    var d = document.createElement('div'); d.className = 'gallery-collection-box'; d.setAttribute('data-gallery-collection', '1');
    d.innerHTML = i.stolen
      ? '<p><span class="gcb-k">Current location</span> <strong>Unknown (stolen)</strong></p><p><span class="gcb-k">Former collection</span> ' + esc(i.museum) + ', ' + esc(i.city) + '</p>'
      : '<p><span class="gcb-k">Current collection</span> <strong>' + esc(i.museum) + '</strong>, ' + esc(i.city) + (i.note ? ' <span class="gcb-note">(' + esc(i.note) + ')</span>' : '') + '</p>';
    d.innerHTML += '<p><a class="gcb-map" href="' + i.url + '" target="_blank" rel="noopener noreferrer">View Museum on Google Maps ↗</a></p>';
    return d;
  }
  function decorate(root, titleSel, anchorSel) {
    var t = root.querySelector(titleSel); if (!t) return;
    var i = info(t.textContent.trim()); if (!i) return;
    var cur = root.querySelector('[data-gallery-collection]');
    if (cur && cur.getAttribute('data-for') === t.textContent.trim()) return; if (cur) cur.remove();
    var b = block(i); b.setAttribute('data-for', t.textContent.trim());
    root.querySelectorAll('.placard-field').forEach(function (f) { var h = f.querySelector('h3'); if (h && /curatorial context/i.test(h.textContent) && f.textContent.indexOf(i.museum) >= 0) f.hidden = true; });   // the collection box replaces the plain-text holding line
    var a = root.querySelector(anchorSel); if (a && a.parentNode) a.parentNode.insertBefore(b, a); else root.appendChild(b);
  }
  function scan() {
    var p = document.getElementById('curator-placard-content'); if (p) decorate(p, '#curator-placard-title', '.placard-actions');
    var d = document.getElementById('archive-detail'); if (d && !d.hidden) decorate(d, 'h2,h3', '.archive-links,.archive-open,a[href]');
  }
  var q = 0; function queue() { if (!q) q = requestAnimationFrame(function () { q = 0; scan(); }); }
  function start() { new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] }); scan(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.LLL_GALLERY_MUSEUMS = { info: info, all: M };
})();
