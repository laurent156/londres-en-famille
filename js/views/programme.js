/* Vue « Programme » : choix du jour, cap de la journée, étapes avec photo (et repli pluie). */
(function () {
  'use strict';

  var TRIP = window.TRIP;
  var U = window.TripUtils;
  var UI = window.TripUI;
  var esc = U.esc;

  function renderDayPills(day) {
    return '<div class="seg seg--days" role="tablist" aria-label="Choisir le jour">' +
      TRIP.days.map(function (d) {
        var active = d.id === day.id;
        var isToday = d.date === UI.todayIso();
        return '<button type="button" role="tab" class="seg__btn' + (active ? ' is-active' : '') + '" data-action="day" data-value="' + d.id + '" aria-selected="' + active + '">' +
          esc(d.short + ' · ' + d.label) + (isToday ? '<em class="today-dot" aria-label="aujourd’hui"></em>' : '') + '</button>';
      }).join('') + '</div>';
  }

  function renderStep(state, day, s, i) {
    var key = UI.stepKey(day.id, i);
    var done = !!state.done[key];
    var place = TRIP.places[s.place];
    var alt = s.alt
      ? '<a class="step__alt" href="' + esc(U.dirUrl(TRIP.places[s.alt.place].query)) + '" target="_blank" rel="noopener">' + UI.icon('umbrella') + '<span>' + esc(s.alt.label) + '</span>' + UI.icon('arrow') + '</a>'
      : '';

    return '<li class="step' + (done ? ' is-done' : '') + '" id="step-' + key + '">' +
      '<figure class="step__photo">' +
        (s.photo ? '<img src="' + UI.photoSrc(s.photo) + '" alt="' + esc(place.name) + '" loading="lazy" decoding="async" width="720" height="480" />' : '') +
        '<span class="pill pill--time">' + UI.icon('clock') + esc(s.time) + '</span>' +
        '<label class="done-btn" title="Marquer comme fait"><input type="checkbox" id="done-' + key + '" data-action="done" data-key="' + key + '"' + (done ? ' checked' : '') + ' />' +
          '<span class="done-btn__ui">' + UI.icon('check') + '</span><span class="sr-only">Fait</span></label>' +
      '</figure>' +
      '<div class="step__body">' +
        '<h3 class="step__title">' + esc(s.title) + '</h3>' +
        '<p class="step__place">' + UI.icon('pin') + esc(place.name) + '</p>' +
        '<div class="tags">' + s.transport.map(UI.transportTag).join('') + '</div>' +
        '<p class="step__note">' + esc(s.note) + '</p>' + alt +
        '<div class="step__actions">' +
          UI.goButton(U.searchUrl(place.query), 'Ouvrir dans Google Maps') +
          UI.mapButton(s.place, day.id) +
        '</div>' +
      '</div></li>';
  }

  function renderDay(state, day) {
    var doneCount = day.steps.filter(function (_, i) { return state.done[UI.stepKey(day.id, i)]; }).length;
    return '<section class="day">' +
      '<div class="day__head"><div><p class="eyebrow">' + esc(day.label) + ' décembre</p>' +
        '<h2 class="day__title">' + esc(day.title) + '</h2></div>' +
        '<span class="pill pill--soft">' + doneCount + '/' + day.steps.length + '</span></div>' +
      '<div class="cap"><div class="cap__row"><span class="cap__ico cap__ico--fir">' + UI.icon('tree') + '</span><div><p class="cap__label">Cap de la journée</p><p class="cap__text">' + esc(day.cap) + '</p></div></div></div>' +
      '<ol class="steps">' + day.steps.map(function (s, i) { return renderStep(state, day, s, i); }).join('') + '</ol>' +
      '</section>';
  }

  function renderProgramme(state) {
    var day = TRIP.days.filter(function (d) { return d.id === state.day; })[0] || TRIP.days[0];
    var anyDone = Object.keys(state.done).length > 0;
    return renderDayPills(day) + renderDay(state, day) +
      (anyDone ? '<button type="button" class="btn btn--text" data-action="reset">Tout décocher</button>' : '');
  }

  window.TripViews = Object.assign({}, window.TripViews, { programme: renderProgramme });
})();
