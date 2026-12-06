/* Vue « Carte » : carte plein écran (Google Maps en ligne, Leaflet hors-ligne),
   filtres flottants et carrousel de fiches photo en bas. */
(function () {
  'use strict';

  var TRIP = window.TRIP;
  var U = window.TripUtils;
  var UI = window.TripUI;
  var esc = U.esc;

  var INDEX = window.buildPlacesIndex(TRIP);
  var GOOGLE_FOCUS_ZOOM = 17;
  var GOOGLE_PLACE_ZOOM = 16;
  var MOMENT_LABELS = { midi: 'Midi', soir: 'Soir', gouter: 'Goûter' };

  /* ---------- Google My Maps ---------- */

  function googleMapId() {
    var raw = (window.TRIP_CONFIG && window.TRIP_CONFIG.googleMyMapsUrl) || '';
    var match = raw.match(/[?&]mid=([\w-]+)/);
    return match ? match[1] : null;
  }

  /* Point affiché par la carte Google : lieu choisi, sinon premier lieu du filtre. */
  function googleFocusKey(state) {
    if (state.mapFocus && TRIP.places[state.mapFocus]) return state.mapFocus;
    var first = window.filterPlaces(INDEX, TRIP, { day: state.mapDay, hidden: state.mapHidden })[0];
    return first ? first.key : 'hotel';
  }

  /* Avec une carte My Maps : tous les points du séjour. Sans : Google Maps classique centré sur un lieu
     (aucune clé requise) ; toucher une fiche du carrousel change le lieu affiché. */
  function googleEmbedUrl(state) {
    var mid = googleMapId();
    var place = TRIP.places[googleFocusKey(state)];
    if (mid) {
      var url = 'https://www.google.com/maps/d/embed?mid=' + encodeURIComponent(mid);
      if (state.mapFocus) url += '&ll=' + place.coords[0] + ',' + place.coords[1] + '&z=' + GOOGLE_FOCUS_ZOOM;
      return url;
    }
    return 'https://maps.google.com/maps?q=' + encodeURIComponent(place.query) + '&z=' + GOOGLE_PLACE_ZOOM + '&hl=fr&output=embed';
  }

  /* 'offline' (notre plan Leaflet) | 'google'. Sans choix de l'utilisateur : Google si une carte My Maps
     est configurée (nos points sur fond Google), sinon notre plan, plus lisible que Google Maps brut. */
  function mapMode(state) {
    if (!navigator.onLine) return 'offline';
    if (state.mapMode === 'google' || state.mapMode === 'offline') return state.mapMode;
    return googleMapId() ? 'google' : 'offline';
  }

  /* ---------- Fiches du carrousel ---------- */

  function subtitle(entry, day) {
    var visit = entry.visits.filter(function (v) { return day === 'all' || v.day.id === day; })[0];
    if (visit) return visit.day.short + ' · ' + visit.time;
    var r = entry.restos.filter(function (x) { return day === 'all' || x.day === day; })[0];
    if (r) return r.day.toUpperCase() + ' · ' + MOMENT_LABELS[r.moment];
    if (entry.key === 'hotel') return TRIP.infos.hotel.address;
    return 'Plan B';
  }

  function placeCard(entry, state) {
    var place = TRIP.places[entry.key];
    var cat = TRIP.categories.filter(function (c) { return c.id === place.cat; })[0];
    var r = entry.restos[0];
    var media = entry.photo
      ? '<img src="' + UI.photoSrc(entry.photo) + '" alt="" loading="lazy" decoding="async" width="720" height="480" />'
      : '<span class="place-card__ph place-card__ph--' + place.cat + '">' + UI.icon(UI.CAT_ICON[place.cat]) + '</span>';
    var active = state.mapFocus === entry.key;

    return '<article class="place-card' + (active ? ' is-active' : '') + '" data-card="' + esc(entry.key) + '" role="listitem">' +
      '<button type="button" class="place-card__hit" data-action="focus-place" data-place="' + esc(entry.key) + '" aria-label="Centrer la carte sur ' + esc(place.name) + '">' +
        '<span class="place-card__media">' + media +
          '<span class="pill pill--time">' + UI.icon('clock') + esc(subtitle(entry, state.mapDay)) + '</span></span>' +
        '<span class="place-card__name">' + esc(place.name) + '</span>' +
      '</button>' +
      '<div class="place-card__foot"><div class="tags">' +
        '<span class="tag tag--' + place.cat + '">' + UI.icon(UI.CAT_ICON[place.cat]) + esc(cat.label) + '</span>' +
        (r ? '<span class="tag">' + esc(TRIP.bookingLabels[r.booking]) + '</span>' : '') +
      '</div>' + UI.roundLink('nav', 'Itinéraire Google Maps vers ' + place.name, U.dirUrl(place.query), 'round--ink') + '</div>' +
      '</article>';
  }

  function renderCarousel(state) {
    var entries = window.filterPlaces(INDEX, TRIP, { day: state.mapDay, hidden: state.mapHidden });
    if (!entries.length) return '<p class="carousel__empty">Aucun lieu pour ce filtre.</p>';
    return entries.map(function (e) { return placeCard(e, state); }).join('');
  }

  /* ---------- Écran ---------- */

  function modeSwitch(mode) {
    var noNet = !navigator.onLine;
    var btn = function (value, label) {
      var active = mode === value;
      return '<button type="button" class="seg__btn' + (active ? ' is-active' : '') + '" data-action="map-mode" data-value="' + value + '" aria-pressed="' + active + '"' +
        (value === 'google' && noNet ? ' disabled' : '') + '>' + label + '</button>';
    };
    return '<div class="seg seg--float" role="group" aria-label="Type de carte">' + btn('offline', 'Plan') + btn('google', 'Google') + '</div>';
  }

  function dayChips(state) {
    var chips = UI.chip('mapDay', 'all', 'Tous', state.mapDay === 'all') +
      TRIP.days.map(function (d) { return UI.chip('mapDay', d.id, esc(d.short + ' · ' + d.label.split(' ')[0]), state.mapDay === d.id); }).join('');
    return '<div class="chips chips--float" role="group" aria-label="Filtrer par jour">' + chips + '</div>';
  }

  /* Catégories repliées derrière un bouton (carte hors-ligne uniquement) pour laisser la place à la carte. */
  function catFilter(state) {
    var toggles = TRIP.categories.map(function (c) {
      var on = state.mapHidden.indexOf(c.id) === -1;
      return UI.chip('mapCat', c.id, '<i class="dot dot--' + c.id + '" aria-hidden="true"></i>' + esc(c.label), on, 'chip--cat');
    }).join('');
    return '<button type="button" class="round round--filter" data-action="toggle-cats" aria-expanded="false" aria-controls="cat-panel" aria-label="Filtrer par catégorie" title="Catégories">' +
        UI.icon('sliders') + '<span class="round__dot" id="cat-dot"' + (state.mapHidden.length ? '' : ' hidden') + '></span></button>' +
      '<div class="cat-panel" id="cat-panel" role="group" aria-label="Catégories affichées" hidden>' + toggles + '</div>';
  }

  function topBar(state, mode) {
    return '<div class="map-screen__row">' + modeSwitch(mode) + (mode === 'offline' ? catFilter(state) : '') + '</div>' + dayChips(state);
  }

  function renderCarte(state) {
    var mode = mapMode(state);
    var surface = mode === 'google'
      ? '<iframe id="google-map" class="map-screen__map" src="' + esc(googleEmbedUrl(state)) + '" title="Carte Google du séjour" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>'
      : '<div id="map" class="map-screen__map" role="region" aria-label="Carte de Londres"></div>';
    var note = !navigator.onLine ? '<p class="map-note">Pas de réseau : carte hors-ligne</p>' : '';

    return '<section class="map-screen" aria-label="Carte">' + surface +
      '<div class="map-screen__top">' + topBar(state, mode) + note + '</div>' +
      (mode === 'google' ? '<div class="map-tools">' + UI.roundButton('target', 'Recentrer la carte', 'data-action="recenter-google"', 'round--map') + '</div>' : '') +
      '<p id="map-status" class="map-status" hidden></p>' +
      '<div class="carousel" id="map-carousel" role="list" aria-label="Lieux">' + renderCarousel(state) + '</div>' +
      '</section>';
  }

  window.TripViews = Object.assign({}, window.TripViews, { carte: renderCarte });
  window.TripCarte = Object.freeze({ mapMode: mapMode, googleMapId: googleMapId, renderCarousel: renderCarousel });
})();
