/* Utilitaires partagés (app.js + map.js). */
(function () {
  'use strict';

  var PIN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* Recherche d'un lieu dans Google Maps */
  function searchUrl(query) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  }

  /* Itinéraire depuis la position actuelle : le guidage temps réel est délégué à Google Maps */
  function dirUrl(query) {
    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(query);
  }

  function mapsButton(url, label) {
    return '<a class="btn btn--maps" href="' + esc(url) + '" target="_blank" rel="noopener">' + PIN_ICON +
      '<span>' + esc(label) + '</span></a>';
  }

  window.TripUtils = Object.freeze({ esc: esc, searchUrl: searchUrl, dirUrl: dirUrl, mapsButton: mapsButton });
})();
