/* Index des lieux : jours de passage, horaires, photo, resto associé.
   Partagé par la carte (js/map.js), la vue Carte et le générateur KML (scripts/build-kml.js). */
(function (root) {
  'use strict';

  var MOMENT_ORDER = { midi: '12h00', gouter: '16h00', soir: '19h00' };

  /* Photo de chaque lieu (fichiers photos/<nom>.jpg, crédits dans js/photo-credits.js).
     Un lieu absent de cette liste affiche le picto de sa catégorie. */
  var PLACE_PHOTOS = Object.freeze({
    hotel: 'cartwright-gardens',
    stPancras: 'st-pancras',
    tavistock: 'tavistock-square',
    buckingham: 'buckingham',
    southbankMarket: 'southbank',
    coventGarden: 'covent-garden',
    nealsYard: 'neals-yard',
    regentSt: 'regent-street',
    sevenDialsMarket: 'seven-dials',
    embankmentPier: 'embankment',
    banksidePier: 'thames-clippers',
    globe: 'globe',
    boroughMarket: 'borough-market',
    leadenhall: 'leadenhall',
    tower: 'tower-of-london',
    cote: 'hays-galleria',
    towerHill: 'bus-15',
    warrenSt: 'bus-24',
    camdenHigh: 'camden-market',
    camdenMarket: 'camden-lock',
    coalDrops: 'coal-drops-yard',
    britishMuseum: 'british-museum',
    trafalgar: 'trafalgar-square',
    stJames: 'st-james-park',
    bigBen: 'big-ben',
    waterlooBridge: 'waterloo-bridge',
    chinatown: 'chinatown',
    piccadilly: 'piccadilly-circus',
    carnaby: 'carnaby-street',
    garden120: 'garden-120',
    horizon22: 'horizon-22',
    towerBridge: 'tower-bridge',
    winterRiver: 'winter-river',
    regentsCanal: 'regents-canal',
    platform934: 'platform-934',
    rfh: 'royal-festival-hall',
    lamb: 'the-lamb',
    lighterman: 'lighterman',
    crumbs: 'crumbs-doilies',
    camdenFood: 'camden-food',
    flatIron: 'flat-iron'
  });

  function buildPlacesIndex(trip) {
    var index = {};
    var seq = 0; // ordre de passage dans le programme (départage deux lieux d'une même étape)

    function entry(key) {
      if (!trip.places[key]) throw new Error('Lieu inconnu dans data.js : ' + key);
      if (!index[key]) index[key] = { key: key, days: {}, visits: [], photo: PLACE_PHOTOS[key] || null, restos: [] };
      return index[key];
    }

    trip.days.forEach(function (day) {
      day.steps.forEach(function (step) {
        step.places.forEach(function (key) {
          var e = entry(key);
          e.days[day.id] = true;
          e.visits.push({ day: day, time: step.time, title: step.title, note: step.note, seq: seq++ });
        });
        if (step.alt) entry(step.alt.place).days[day.id] = true;
      });
    });

    trip.restos.forEach(function (r) {
      var e = entry(r.place);
      e.days[r.day] = true;
      e.restos.push(r);
    });

    trip.infos.planB.forEach(function (p) { entry(p.place); });

    var hotel = entry('hotel');
    trip.days.forEach(function (d) { hotel.days[d.id] = true; });
    return index;
  }

  /* Clé de tri « jour + heure » d'un lieu pour un filtre de jour donné. */
  function sortKey(entry, dayFilter) {
    var visits = entry.visits.filter(function (v) { return dayFilter === 'all' || v.day.id === dayFilter; });
    if (visits.length) return visits[0].day.id + visits[0].time + String(1000 + visits[0].seq);
    var restos = entry.restos.filter(function (r) { return dayFilter === 'all' || r.day === dayFilter; });
    if (restos.length) return restos[0].day + MOMENT_ORDER[restos[0].moment] + 'z';
    return 'zz';
  }

  /* Lieux visibles pour { day: 'all'|'j1'…, hidden: [catégories masquées] }, triés dans l'ordre du programme. */
  function filterPlaces(index, trip, filters) {
    return Object.keys(index)
      .map(function (k) { return index[k]; })
      .filter(function (e) {
        if (filters.hidden.indexOf(trip.places[e.key].cat) !== -1) return false;
        return filters.day === 'all' || !!e.days[filters.day];
      })
      .sort(function (a, b) {
        return sortKey(a, filters.day).localeCompare(sortKey(b, filters.day));
      });
  }

  root.buildPlacesIndex = buildPlacesIndex;
  root.filterPlaces = filterPlaces;
})(typeof window !== 'undefined' ? window : globalThis);
