/* Vues « Restos », « Infos » et « Checklist ». */
(function () {
  'use strict';

  var TRIP = window.TRIP;
  var U = window.TripUtils;
  var UI = window.TripUI;
  var esc = U.esc;

  function header(title, subtitle) {
    return '<section class="page-head"><h2 class="page-title">' + esc(title) + '</h2>' +
      (subtitle ? '<p class="muted">' + esc(subtitle) + '</p>' : '') + '</section>';
  }

  /* ---------- Restos & Pauses ---------- */

  function restoCard(r) {
    var place = TRIP.places[r.place];
    var easy = r.booking === 'none';
    return '<article class="card resto">' +
      '<div class="tags">' +
        '<span class="tag">' + UI.icon('pin') + esc(r.area) + '</span>' +
        '<span class="tag ' + (easy ? 'tag--ok' : 'tag--warn') + '">' + esc(TRIP.bookingLabels[r.booking]) + '</span>' +
      '</div>' +
      '<h3 class="card__title">' + esc(place.name) + '</h3>' +
      '<p class="muted">' + esc(r.note) + '</p>' +
      '<div class="card__actions">' + UI.goButton(U.dirUrl(place.query), 'Itinéraire') + UI.mapButton(r.place, r.day) + '</div>' +
      '</article>';
  }

  function renderRestos(state) {
    var dayChips = UI.chip('restoDay', 'all', 'Tous', state.restoDay === 'all') +
      TRIP.days.map(function (d) { return UI.chip('restoDay', d.id, esc(d.short + ' · ' + d.label.split(' ')[0]), state.restoDay === d.id); }).join('');
    var momentSeg = '<div class="seg" role="group" aria-label="Filtrer par moment">' +
      [{ id: 'all', label: 'Tous' }].concat(TRIP.moments).map(function (m) {
        var active = state.restoMoment === m.id;
        return '<button type="button" class="seg__btn' + (active ? ' is-active' : '') + '" data-action="filter" data-group="restoMoment" data-value="' + m.id + '" aria-pressed="' + active + '">' + esc(m.label) + '</button>';
      }).join('') + '</div>';

    var filtered = TRIP.restos.filter(function (r) {
      return (state.restoDay === 'all' || r.day === state.restoDay) &&
        (state.restoMoment === 'all' || r.moment === state.restoMoment);
    });

    var groups = [];
    TRIP.days.forEach(function (d) {
      TRIP.moments.forEach(function (m) {
        var items = filtered.filter(function (r) { return r.day === d.id && r.moment === m.id; });
        if (items.length) groups.push({ day: d, moment: m, items: items });
      });
    });

    var list = groups.length ? groups.map(function (g) {
      return '<section class="group"><h3 class="group__title">' + esc(g.day.short + ' · ' + g.moment.label) +
        '<small>' + esc(g.moment.id === 'gouter' ? 'Goûters ados' : g.items[0].area) + '</small></h3>' +
        '<div class="stack">' + g.items.map(restoCard).join('') + '</div></section>';
    }).join('') : '<p class="empty">Rien pour ce filtre. Essayez « Tous ».</p>';

    return header('Restos & Pauses', 'Choix rapides, classés par jour et par moment.') +
      momentSeg + '<div class="chips">' + dayChips + '</div>' + list;
  }

  /* ---------- Infos & Transports ---------- */

  function renderCredits() {
    var credits = window.PHOTO_CREDITS || {};
    var rows = Object.keys(credits).sort().map(function (k) {
      var c = credits[k];
      return '<li><a href="' + esc(c.source) + '" target="_blank" rel="noopener">' + esc(k.replace(/-/g, ' ')) + '</a> — ' + esc(c.author || 'auteur inconnu') + ' (' + esc(c.license) + ')</li>';
    }).join('');
    return '<details class="credits"><summary>Crédits photos (Wikimedia Commons)</summary><ul>' + rows + '</ul></details>';
  }

  function ticket(t) {
    return '<article class="card ticket">' +
      '<div class="ticket__head"><span class="tag tag--train">' + UI.icon('train') + esc(t.label) + '</span><span class="muted">' + esc(t.date) + '</span></div>' +
      '<div class="ticket__route">' +
        '<div><strong>' + esc(t.dep) + '</strong><span>' + esc(t.from) + '</span></div>' +
        '<span class="ticket__arrow">' + UI.icon('arrow') + '</span>' +
        '<div class="ticket__end"><strong>' + esc(t.arr) + '</strong><span>' + esc(t.to) + '</span></div>' +
      '</div>' +
      '<p class="ticket__checkin">' + UI.icon('clock') + 'Présence en gare <strong>' + esc(t.checkin) + '</strong></p>' +
      '</article>';
  }

  function bullets(items) {
    return '<ul class="bullets">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  }

  function renderInfos() {
    var info = TRIP.infos;
    var hotel = TRIP.places[info.hotel.place];

    var hq = '<section class="hero hero--hq">' +
      '<div class="hero__top"><p class="hero__title">Notre QG</p>' + UI.roundButton('map', 'Voir l’hôtel sur la carte', 'data-action="show-on-map" data-place="hotel" data-day="all"', 'round--glass') + '</div>' +
      '<p class="hero__value hero__value--name">' + esc(hotel.name) + '</p>' +
      '<p class="hq__address">' + esc(info.hotel.address) + '</p>' +
      '<div class="card__actions">' +
        '<button type="button" class="btn btn--light" data-action="copy" data-text="' + esc(info.hotel.address) + '">' + UI.icon('copy') + '<span>Copier l’adresse</span></button>' +
        UI.goButton(U.dirUrl(hotel.query), 'Itinéraire', 'btn--on-dark') +
      '</div></section>';

    var lines = '<ul class="lines">' + info.lines.map(function (l) {
      return '<li><span class="bus-num">' + esc(l.line) + '</span><span>' + esc(l.text) + '</span></li>';
    }).join('') + '</ul>';

    var planB = info.planB.map(function (p) {
      var place = TRIP.places[p.place];
      return '<li class="row"><span class="row__ico">' + UI.icon('umbrella') + '</span><div class="row__text"><strong>' + esc(place.name) + '</strong><span class="muted">' + esc(p.note) + '</span></div>' +
        UI.roundLink('arrow', 'Itinéraire vers ' + place.name, U.dirUrl(place.query), 'round--ink') + '</li>';
    }).join('');

    return header('Infos & Transports') + hq +
      '<section class="group"><h3 class="group__title">Trains Eurostar</h3><div class="stack">' + info.trains.map(ticket).join('') + '</div></section>' +
      '<section class="group"><h3 class="group__title">Mémo transports à 7</h3><div class="stack">' +
        '<article class="card"><span class="tag tag--bus">' + UI.icon('bus') + 'Bus rouges</span>' + bullets(info.bus) + lines + '</article>' +
        '<article class="card"><span class="tag tag--boat">' + UI.icon('boat') + 'Uber Boat</span>' + bullets(info.boat) + '</article>' +
      '</div></section>' +
      '<section class="group"><h3 class="group__title">Plan B météo / fatigue</h3><ul class="card rows">' + planB + '</ul></section>' +
      renderCredits();
  }

  window.TripViews = Object.assign({}, window.TripViews, {
    restos: renderRestos,
    infos: renderInfos
  });
})();
