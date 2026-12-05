/* Languway German – loading guard: dots while loading, slow-network note, never opens an outdated build */
(function () {
  'use strict';
  var BUILD = 'lg-v24';
  window.LG_BUILD = BUILD;
  var note = document.getElementById('sp-note');
  window.setTimeout(function () { if (note && document.getElementById('splash')) note.hidden = false; }, 7000);
})();
