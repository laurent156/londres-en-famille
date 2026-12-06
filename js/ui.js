/* Composants d'interface partagés par les vues (icônes, pilules, dates). */
(function () {
  'use strict';

  var U = window.TripUtils;

  var PATHS = {
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    nav: '<path d="M3 11 21 3l-8 18-2-8-8-2z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    tree: '<path d="M12 3 7 10h3l-4 6h4l-3 4h10l-3-4h4l-4-6h3z"/><path d="M12 20v1.5"/>',
    walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6-2.5-2.5L11 8l3 2.5 3 1M9.5 12.5 7 15M12 15l3 6"/>',
    bus: '<rect x="5" y="3.5" width="14" height="14" rx="3"/><path d="M5 10.5h14M8.5 17.5l-1.5 3M15.5 17.5l1.5 3"/><circle cx="8.5" cy="14" r=".7"/><circle cx="15.5" cy="14" r=".7"/>',
    boat: '<path d="M3 17c2 1.5 4 1.5 6 0 2 1.5 4 1.5 6 0 2 1.5 4 1.5 6 0"/><path d="M5 14l1-5h12l1 5M9 9V5h6v4"/>',
    train: '<rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9.5" cy="14" r=".7"/><circle cx="14.5" cy="14" r=".7"/>',
    bed: '<path d="M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
    landmark: '<path d="M3 21h18M5 21V10M19 21V10M9.5 21V10M14.5 21V10M3 10h18L12 3 3 10z"/>',
    fork: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M5 3v6M17 21V3c-2 1-3 4-3 7s1 4 3 4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    umbrella: '<path d="M3 12a9 9 0 0 1 18 0H3zM12 12v6a2 2 0 0 0 4 0"/><path d="M12 3v1"/>'
  };

  function icon(name, extraClass) {
    return '<svg class="ico' + (extraClass ? ' ' + extraClass : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (PATHS[name] || '') + '</svg>';
  }

  var CAT_ICON = { hotel: 'bed', visite: 'landmark', transport: 'train', resto: 'fork' };

  function transportIcon(label) {
    if (label.indexOf('Bus') === 0) return 'bus';
    if (label === 'Uber Boat') return 'boat';
    if (label === 'Eurostar') return 'train';
    return 'walk';
  }

  function transportTag(label) {
    var kind = transportIcon(label);
    return '<span class="tag tag--' + kind + '">' + icon(kind) + U.esc(label) + '</span>';
  }

  function chip(group, value, label, active, extraClass) {
    return '<button type="button" class="chip' + (extraClass ? ' ' + extraClass : '') + (active ? ' is-active' : '') + '" data-action="filter" data-group="' + group + '" data-value="' + U.esc(value) + '" aria-pressed="' + active + '">' + label + '</button>';
  }

  /* Bouton principal noir « pilule » vers Google Maps */
  function goButton(url, label, extraClass) {
    return '<a class="btn btn--ink' + (extraClass ? ' ' + extraClass : '') + '" href="' + U.esc(url) + '" target="_blank" rel="noopener">' + icon('nav') + '<span>' + U.esc(label) + '</span></a>';
  }

  /* Bouton rond (icône seule) */
  function roundButton(iconName, label, attrs, extraClass) {
    return '<button type="button" class="round' + (extraClass ? ' ' + extraClass : '') + '" aria-label="' + U.esc(label) + '" title="' + U.esc(label) + '" ' + (attrs || '') + '>' + icon(iconName) + '</button>';
  }

  function roundLink(iconName, label, url, extraClass) {
    return '<a class="round' + (extraClass ? ' ' + extraClass : '') + '" href="' + U.esc(url) + '" target="_blank" rel="noopener" aria-label="' + U.esc(label) + '" title="' + U.esc(label) + '">' + icon(iconName) + '</a>';
  }

  function mapButton(placeKey, day) {
    return roundButton('map', 'Voir sur la carte', 'data-action="show-on-map" data-place="' + U.esc(placeKey) + '" data-day="' + U.esc(day || 'all') + '"');
  }

  function photoSrc(photo) {
    return 'photos/' + U.esc(photo) + '.jpg';
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function daysBetween(fromIso, toIso) {
    var parts = function (iso) { var p = iso.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
    return Math.round((parts(toIso) - parts(fromIso)) / 86400000);
  }

  function stepKey(dayId, index) {
    return dayId + '-' + index;
  }

  window.TripUI = Object.freeze({
    icon: icon,
    CAT_ICON: CAT_ICON,
    transportTag: transportTag,
    chip: chip,
    goButton: goButton,
    roundButton: roundButton,
    roundLink: roundLink,
    mapButton: mapButton,
    photoSrc: photoSrc,
    todayIso: todayIso,
    daysBetween: daysBetween,
    stepKey: stepKey
  });
})();
