
/* Richer room blurbs merged at runtime — 18 Nov 2026 */
(function(){
  const extra = window.LLL_ROOM_DESCRIPTIONS || {};
  const exp = window.LLL_WING_EXPERIENCES;
  if (!Array.isArray(exp)) return;
  exp.forEach(wing => {
    (wing.rooms || []).forEach(room => {
      // room is [title, url, blurb]
      if (!Array.isArray(room) || room.length < 2) return;
      const file = String(room[1]).split('?')[0];
      if (extra[file] && extra[file].summary) {
        room[2] = extra[file].summary;
      }
    });
  });
})();
