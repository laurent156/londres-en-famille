/* Carte hors-ligne (Leaflet + fond OpenStreetMap, ou Carto Voyager avec une clé gratuite).
   Leaflet est chargé à la demande, au premier affichage de l'onglet Carte.
   Les fiches détaillées sont dans le carrousel (js/views/carte.js) : un marqueur touché le met en avant. */
(function () {
  'use strict';

  var TRIP = window.TRIP;
  var UI = window.TripUI;

  var CARTO_API_KEY = (window.TRIP_CONFIG && window.TRIP_CONFIG.cartoApiKey) || '';

  var LEAFLET_VERSION = '1.9.4';
  var LEAFLET_CSS = 'https://unpkg.com/leaflet@' + LEAFLET_VERSION + '/dist/leaflet.css';
  var LEAFLET_JS = 'https://unpkg.com/leaflet@' + LEAFLET_VERSION + '/dist/leaflet.js';
  var LONDON_CENTER = [51.515, -0.115];
  var DEFAULT_ZOOM = 13;
  var FOCUS_ZOOM = 16;
  var MAX_ZOOM = 19;
  var FIT_PADDING_TOP_LEFT = [24, 130];   // place pour les filtres flottants
  var FIT_PADDING_BOTTOM_RIGHT = [24, 250]; // place pour le carrousel
  var STATUS_HIDE_MS = 3500;
  var DAY_COLORS = { j1: '#7F1D1D', j2: '#1E3A5F', j3: '#1B4332' };
  var PIN_SIZE = 36;
  var PIN_SIZE_ACTIVE = 50;

  var INDEX = window.buildPlacesIndex(TRIP);

  var map = null;
  var markerLayer = null;
  var routeLayer = null;
  var locateLayer = null;
  var markers = {};
  var activeKey = null;
  var statusEl = null;
  var onSelect = null;
  var leafletPromise = null;

  function dayRoute(dayId) {
    var day = TRIP.days.filter(function (d) { return d.id === dayId; })[0];
    if (!day) return [];
    var keys = [];
    day.steps.forEach(function (s) {
      s.places.forEach(function (k) { if (keys[keys.length - 1] !== k) keys.push(k); });
    });
    return keys.map(function (k) { return TRIP.places[k].coords; });
  }

  /* ---------- Chargement de Leaflet ---------- */

  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise(function (resolve, reject) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = LEAFLET_CSS;
      css.crossOrigin = 'anonymous';
      document.head.appendChild(css);

      var script = document.createElement('script');
      script.src = LEAFLET_JS;
      script.crossOrigin = 'anonymous';
      script.onload = function () { resolve(window.L); };
      script.onerror = function () {
        leafletPromise = null;
        script.remove();
        reject(new Error('Leaflet indisponible'));
      };
      document.head.appendChild(script);
    });
    return leafletPromise;
  }

  /* ---------- Statut ---------- */

  var statusTimer = null;
  function setStatus(message, autoHideMs) {
    if (!statusEl) return;
    window.clearTimeout(statusTimer);
    statusEl.textContent = message || '';
    statusEl.hidden = !message;
    if (message && autoHideMs) statusTimer = window.setTimeout(function () { setStatus(''); }, autoHideMs);
  }

  /* ---------- Marqueurs ---------- */

  function pinIcon(L, key, active) {
    var cat = TRIP.places[key].cat;
    var big = active || cat === 'hotel';
    var size = big ? PIN_SIZE_ACTIVE : PIN_SIZE;
    return L.divIcon({
      className: 'pin pin--' + cat + (big ? ' pin--big' : '') + (active ? ' is-active' : ''),
      html: '<span class="pin__body">' + UI.icon(UI.CAT_ICON[cat]) + '</span>',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });
  }

  function setActive(key) {
    var L = window.L;
    if (activeKey && markers[activeKey]) {
      markers[activeKey].setIcon(pinIcon(L, activeKey, false)).setZIndexOffset(0);
    }
    activeKey = key;
    if (key && markers[key]) markers[key].setIcon(pinIcon(L, key, true)).setZIndexOffset(2000);
  }

  function draw(filters) {
    var L = window.L;
    if (!map || !L) return;
    markerLayer.clearLayers();
    routeLayer.clearLayers();
    markers = {};
    activeKey = null;

    if (filters.day !== 'all') {
      L.polyline(dayRoute(filters.day), {
        color: DAY_COLORS[filters.day], weight: 5, opacity: 0.75, dashArray: '1 10', lineCap: 'round'
      }).addTo(routeLayer);
    }

    var entries = window.filterPlaces(INDEX, TRIP, filters);
    entries.forEach(function (e) {
      var place = TRIP.places[e.key];
      var marker = L.marker(place.coords, {
        icon: pinIcon(L, e.key, false),
        title: place.name,
        alt: place.name,
        keyboard: true,
        zIndexOffset: place.cat === 'hotel' ? 1000 : 0
      });
      marker.on('click', function () {
        setActive(e.key);
        map.panTo(place.coords);
        if (onSelect) onSelect(e.key);
      });
      marker.addTo(markerLayer);
      markers[e.key] = marker;
    });

    setStatus(entries.length ? '' : 'Aucun point pour ce filtre.');

    if (filters.focus && markers[filters.focus]) {
      focus(filters.focus, false);
    } else if (entries.length > 1) {
      map.fitBounds(entries.map(function (e) { return TRIP.places[e.key].coords; }), {
        paddingTopLeft: FIT_PADDING_TOP_LEFT, paddingBottomRight: FIT_PADDING_BOTTOM_RIGHT, maxZoom: FOCUS_ZOOM
      });
    } else if (entries.length === 1) {
      map.setView(TRIP.places[entries[0].key].coords, FOCUS_ZOOM);
    }
  }

  /* Centre la carte sur un lieu, au-dessus du carrousel. */
  function focus(key, animate) {
    if (!map || !markers[key]) return;
    setActive(key);
    var target = map.project(TRIP.places[key].coords, FOCUS_ZOOM).add([0, FIT_PADDING_BOTTOM_RIGHT[1] / 2 - FIT_PADDING_TOP_LEFT[1] / 2]);
    map.setView(map.unproject(target, FOCUS_ZOOM), FOCUS_ZOOM, { animate: animate !== false });
  }

  /* ---------- Ma position ---------- */

  function locate() {
    if (!map || !navigator.geolocation) {
      setStatus('Localisation non disponible sur cet appareil.', STATUS_HIDE_MS);
      return;
    }
    setStatus('Recherche de votre position…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      if (!map) return;
      var latlng = [pos.coords.latitude, pos.coords.longitude];
      locateLayer.clearLayers();
      window.L.circle(latlng, { radius: pos.coords.accuracy, color: '#2563EB', weight: 1, fillOpacity: 0.12 }).addTo(locateLayer);
      window.L.circleMarker(latlng, { radius: 7, color: '#fff', weight: 2, fillColor: '#2563EB', fillOpacity: 1 }).addTo(locateLayer);
      map.setView(latlng, FOCUS_ZOOM);
      setStatus('');
    }, function (err) {
      setStatus(err.code === 1 ? 'Localisation refusée (réglages du téléphone).' : 'Position introuvable pour le moment.', STATUS_HIDE_MS);
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
  }

  function addControls(L) {
    var Locate = L.Control.extend({
      options: { position: 'bottomright' },
      onAdd: function () {
        var btn = L.DomUtil.create('button', 'round round--map');
        btn.type = 'button';
        btn.title = 'Ma position';
        btn.setAttribute('aria-label', 'Afficher ma position');
        btn.innerHTML = UI.icon('nav');
        L.DomEvent.disableClickPropagation(btn);
        L.DomEvent.on(btn, 'click', locate);
        return btn;
      }
    });
    new Locate().addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
  }

  function createMap(L, container) {
    map = L.map(container, { zoomControl: false, attributionControl: true }).setView(LONDON_CENTER, DEFAULT_ZOOM);

    var osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: MAX_ZOOM,
      className: 'tiles--soft', // fond adouci en CSS : nos marqueurs ressortent, les commerces s'effacent
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });

    if (CARTO_API_KEY) {
      var voyager = L.tileLayer('https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=' + encodeURIComponent(CARTO_API_KEY), {
        maxZoom: MAX_ZOOM,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      });
      voyager.addTo(map);
      L.control.layers({ 'Carto Voyager': voyager, 'OpenStreetMap': osm }, null, { position: 'bottomleft' }).addTo(map);
    } else {
      osm.addTo(map);
    }

    routeLayer = L.layerGroup().addTo(map);
    markerLayer = L.layerGroup().addTo(map);
    locateLayer = L.layerGroup().addTo(map);
    addControls(L);
  }

  /* ---------- API publique ---------- */

  function mount(container, status, filters, options) {
    statusEl = status;
    onSelect = options && options.onSelect;
    if (!container) return;
    setStatus('Chargement de la carte…');
    loadLeaflet().then(function (L) {
      if (!container.isConnected) return; // l'utilisateur a changé d'onglet entre-temps
      createMap(L, container);
      draw(filters);
    }).catch(function (err) {
      console.warn(err);
      setStatus('Carte indisponible hors-ligne. Ouvrez cet onglet une fois avec du réseau pour la garder en mémoire.');
    });
  }

  function unmount() {
    if (map) map.remove();
    map = markerLayer = routeLayer = locateLayer = null;
    markers = {};
    activeKey = null;
    statusEl = null;
    onSelect = null;
  }

  window.TripMap = Object.freeze({ mount: mount, update: draw, focus: focus, unmount: unmount });
})();
