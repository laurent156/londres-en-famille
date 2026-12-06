/* Londres en Famille — état, événements et aiguillage des vues (vanilla JS, sans dépendance).
   Les vues sont dans js/views/*.js, la carte hors-ligne dans js/map.js. */
(function () {
  'use strict';

  var TRIP = window.TRIP;
  var UI = window.TripUI;
  var VIEWS = window.TripViews;
  var CARTE = window.TripCarte;
  var STORAGE_KEY = 'londres-famille-2026:v1';
  var TOAST_MS = 2200;

  var DEFAULT_STATE = Object.freeze({
    tab: 'programme',
    day: 'j1',
    restoDay: 'all',
    restoMoment: 'all',
    mapMode: null, // null = choix automatique (voir TripCarte.mapMode)
    mapDay: 'all',
    mapHidden: [],
    mapFocus: null,
    done: {}
  });

  /* ---------- Stockage (tolérant aux erreurs : navigation privée, quota…) ---------- */

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || typeof parsed !== 'object') return Object.assign({}, DEFAULT_STATE);
      var merged = Object.assign({}, DEFAULT_STATE, parsed);
      return VIEWS[merged.tab] ? merged : Object.assign(merged, { tab: 'programme' });
    } catch (err) {
      console.warn('Lecture du stockage local impossible :', err);
      return Object.assign({}, DEFAULT_STATE);
    }
  }

  function saveState(nextState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.assign({}, nextState, { mapFocus: null })));
    } catch (err) {
      console.warn('Sauvegarde locale impossible :', err);
      showToast('Sauvegarde impossible sur cet appareil');
    }
  }

  var state = loadState();

  function setState(patch, options) {
    state = Object.assign({}, state, patch);
    saveState(state);
    if (!options || options.render !== false) render();
  }

  function toggleIn(mapName, key) {
    var copy = Object.assign({}, state[mapName]);
    if (copy[key]) delete copy[key];
    else copy[key] = true;
    var patch = {};
    patch[mapName] = copy;
    return patch;
  }

  /* ---------- Retours visuels ---------- */

  var toastTimer = null;
  function showToast(message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-visible'); }, TOAST_MS);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  }

  /* ---------- Carte ---------- */

  function mapFilters() {
    return { day: state.mapDay, hidden: state.mapHidden, focus: state.mapFocus };
  }

  function highlightCard(key, smooth) {
    var carousel = document.getElementById('map-carousel');
    if (!carousel) return;
    carousel.querySelectorAll('.place-card').forEach(function (card) {
      var on = card.getAttribute('data-card') === key;
      card.classList.toggle('is-active', on);
      if (on) card.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', inline: 'center', block: 'nearest' });
    });
  }

  function onMarkerSelect(key) {
    state = Object.assign({}, state, { mapFocus: key });
    highlightCard(key, true);
  }

  function refreshMapFilters() {
    document.querySelectorAll('[data-group="mapDay"]').forEach(function (b) {
      var on = b.getAttribute('data-value') === state.mapDay;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    document.querySelectorAll('[data-group="mapCat"]').forEach(function (b) {
      var on = state.mapHidden.indexOf(b.getAttribute('data-value')) === -1;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
    var catDot = document.getElementById('cat-dot');
    if (catDot) catDot.hidden = !state.mapHidden.length;
    var carousel = document.getElementById('map-carousel');
    if (carousel) {
      carousel.innerHTML = CARTE.renderCarousel(state);
      carousel.scrollLeft = 0;
    }
    if (CARTE.mapMode(state) !== 'google') window.TripMap.update(mapFilters());
  }

  /* ---------- Rendu ---------- */

  function updateChrome(tab) {
    document.body.setAttribute('data-view', tab);
    document.querySelectorAll('.tab').forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function render() {
    var focusedId = document.activeElement && document.activeElement.id;
    var view = document.getElementById('view');
    var tab = VIEWS[state.tab] ? state.tab : 'programme';

    window.TripMap.unmount();
    view.innerHTML = VIEWS[tab](state);
    updateChrome(tab);

    if (tab === 'carte') {
      if (CARTE.mapMode(state) !== 'google') {
        window.TripMap.mount(document.getElementById('map'), document.getElementById('map-status'), mapFilters(), { onSelect: onMarkerSelect });
      }
      if (state.mapFocus) highlightCard(state.mapFocus, false);
    }

    if (focusedId) {
      var again = document.getElementById(focusedId);
      if (again) again.focus({ preventScroll: true });
    }
  }

  /* ---------- Actions ---------- */

  function onFilter(group, value) {
    var google = CARTE.mapMode(state) === 'google'; // l'iframe Google doit être rechargée
    if (group === 'mapDay') {
      setState({ mapDay: value, mapFocus: null }, { render: google ? undefined : false });
      if (!google) refreshMapFilters();
    } else if (group === 'mapCat') {
      var hidden = state.mapHidden.indexOf(value) === -1
        ? state.mapHidden.concat([value])
        : state.mapHidden.filter(function (c) { return c !== value; });
      setState({ mapHidden: hidden, mapFocus: null }, { render: google ? undefined : false });
      if (!google) refreshMapFilters();
    } else {
      var patch = {};
      patch[group] = value;
      setState(patch);
    }
  }

  function focusPlace(key) {
    if (CARTE.mapMode(state) === 'google') {
      setState({ mapFocus: key });
      return;
    }
    state = Object.assign({}, state, { mapFocus: key });
    highlightCard(key, true);
    window.TripMap.focus(key);
  }

  function showOnMap(placeKey, day) {
    var cat = TRIP.places[placeKey].cat;
    setState({
      tab: 'carte',
      mapDay: day || 'all',
      mapHidden: state.mapHidden.filter(function (c) { return c !== cat; }),
      mapFocus: placeKey
    });
    window.scrollTo(0, 0);
  }

  function gotoStep(day, index) {
    setState({ tab: 'programme', day: day });
    var el = document.getElementById('step-' + UI.stepKey(day, index));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  var ACTIONS = {
    day: function (t) { setState({ day: t.getAttribute('data-value') }); },
    filter: function (t) { onFilter(t.getAttribute('data-group'), t.getAttribute('data-value')); },
    'goto-tab': function (t) { setState({ tab: t.getAttribute('data-value'), mapFocus: null }); window.scrollTo(0, 0); },
    'goto-step': function (t) { gotoStep(t.getAttribute('data-day'), Number(t.getAttribute('data-index'))); },
    'show-on-map': function (t) { showOnMap(t.getAttribute('data-place'), t.getAttribute('data-day')); },
    'focus-place': function (t) { focusPlace(t.getAttribute('data-place')); },
    /* L'iframe Google ne se pilote pas : la recharger la remet sur le lieu choisi. */
    'recenter-google': function () {
      var frame = document.getElementById('google-map');
      if (frame) frame.src = frame.getAttribute('src');
    },
    'toggle-cats': function (t) {
      var panel = document.getElementById('cat-panel');
      if (!panel) return;
      panel.hidden = !panel.hidden;
      t.setAttribute('aria-expanded', String(!panel.hidden));
      t.classList.toggle('is-active', !panel.hidden);
    },
    'map-mode': function (t) { setState({ mapMode: t.getAttribute('data-value') }); },
    copy: function (t) {
      copyText(t.getAttribute('data-text'))
        .then(function () { showToast('Adresse copiée'); })
        .catch(function () { showToast('Copie impossible — appui long sur l’adresse'); });
    },
    reset: function () {
      if (window.confirm('Décocher toutes les étapes ?')) {
        setState({ done: {} });
        showToast('Tout est décoché');
      }
    }
  };

  /* ---------- Événements ---------- */

  function closeCatPanel(event) {
    var panel = document.getElementById('cat-panel');
    if (!panel || panel.hidden || event.target.closest('#cat-panel, [data-action="toggle-cats"]')) return;
    panel.hidden = true;
    var btn = document.querySelector('[data-action="toggle-cats"]');
    if (btn) { btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('is-active'); }
  }

  function onClick(event) {
    closeCatPanel(event);
    var tab = event.target.closest('.tab');
    if (tab) {
      setState({ tab: tab.getAttribute('data-tab'), mapFocus: null });
      window.scrollTo(0, 0);
      return;
    }
    var target = event.target.closest('[data-action]');
    if (!target || target.tagName === 'INPUT') return;
    var handler = ACTIONS[target.getAttribute('data-action')];
    if (handler) handler(target);
  }

  function onChange(event) {
    var el = event.target;
    var action = el.getAttribute('data-action');
    if (action === 'done') setState(toggleIn('done', el.getAttribute('data-key')));
  }

  /* Bascule automatique carte Google ↔ carte hors-ligne quand le réseau change. */
  function onConnectivityChange() {
    if (state.tab === 'carte') render();
  }

  /* ---------- Démarrage ---------- */

  function pickInitialDay() {
    var today = UI.todayIso();
    var match = TRIP.days.filter(function (d) { return d.date === today; })[0];
    return match ? match.id : state.day;
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (err) {
        console.warn('Service worker non enregistré :', err);
      });
    });
  }

  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  window.addEventListener('online', onConnectivityChange);
  window.addEventListener('offline', onConnectivityChange);

  state = Object.assign({}, state, { day: pickInitialDay(), mapFocus: null });
  render();
  registerServiceWorker();
})();
