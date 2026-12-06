#!/usr/bin/env node
/* Génère les fichiers KML à importer dans Google My Maps, à partir de js/data.js.
   Usage : node scripts/build-kml.js
   Sortie : google-my-maps/londres-en-famille.kml (tous les calques)
            google-my-maps/calque-*.kml        (un fichier par calque, si My Maps fusionne tout) */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'google-my-maps');
const COMMONS_WIDTH = 800;
const ICON = 'https://www.gstatic.com/mapspro/images/stock/503-wht-blank_maps.png';

/* Couleurs KML : aabbggrr */
const LAYERS = [
  { id: 'hotel', title: 'Hôtel', color: 'ff9a1b6a' },
  { id: 'j1', title: 'J1 · Lun 14 — Westminster & West End', color: 'ff1d1d7f' },
  { id: 'j2', title: 'J2 · Mar 15 — La Tamise & la City', color: 'ff5f3a1e' },
  { id: 'j3', title: 'J3 · Mer 16 — Camden & King’s Cross', color: 'ff32431b' },
  { id: 'restos', title: 'Restos & goûters', color: 'ff0051e6' }
];

function loadApp() {
  const context = { window: {}, console };
  context.globalThis = context.window;
  vm.createContext(context);
  ['js/utils.js', 'js/data.js', 'js/photo-credits.js', 'js/places-index.js'].forEach((file) => {
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), context, { filename: file });
  });
  const { TRIP, TripUtils, PHOTO_CREDITS, buildPlacesIndex } = context.window;
  if (!TRIP || !buildPlacesIndex) throw new Error('Impossible de charger les données de l’app.');
  return { TRIP, U: TripUtils, credits: PHOTO_CREDITS, index: buildPlacesIndex(TRIP) };
}

function xml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cdata(html) {
  return '<![CDATA[' + html.replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';
}

function photoUrl(credits, photo) {
  const c = photo && credits[photo];
  if (!c || !c.file) return null;
  return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(c.file) + '?width=' + COMMONS_WIDTH;
}

function describe(app, entry, layerId) {
  const { TRIP, U } = app;
  const place = TRIP.places[entry.key];
  const lines = [];

  const visits = layerId === 'restos' || layerId === 'hotel'
    ? []
    : entry.visits.filter((v) => v.day.id === layerId);
  visits.forEach((v) => {
    lines.push('<b>' + U.esc(v.day.short + ' · ' + v.time) + '</b> — ' + U.esc(v.title));
    lines.push(U.esc(v.note));
  });

  if (layerId === 'restos') {
    entry.restos.forEach((r) => {
      const day = TRIP.days.find((d) => d.id === r.day);
      const moment = TRIP.moments.find((m) => m.id === r.moment);
      lines.push('<b>' + U.esc(day.short + ' · ' + moment.label) + '</b> — ' + U.esc(TRIP.bookingLabels[r.booking]));
      lines.push(U.esc(r.note));
    });
  }

  if (layerId === 'hotel') {
    lines.push(U.esc(TRIP.infos.hotel.address));
    lines.push('Consigne bagages à l’arrivée (J1) et au départ (J3).');
  }

  lines.push('<a href="' + U.esc(U.dirUrl(place.query)) + '">Itinéraire Google Maps</a>');
  return lines.join('<br>');
}

function placemark(app, entry, layer) {
  const place = app.TRIP.places[entry.key];
  const [lat, lng] = place.coords;
  const photo = photoUrl(app.credits, entry.photo);
  const media = photo
    ? '\n      <ExtendedData><Data name="gx_media_links"><value>' + xml(photo) + '</value></Data></ExtendedData>'
    : '';
  return [
    '    <Placemark>',
    '      <name>' + xml(place.name) + '</name>',
    '      <description>' + cdata(describe(app, entry, layer.id)) + '</description>',
    '      <styleUrl>#style-' + layer.id + '</styleUrl>' + media,
    '      <Point><coordinates>' + lng + ',' + lat + ',0</coordinates></Point>',
    '    </Placemark>'
  ].join('\n');
}

function layerEntries(app, layerId) {
  const all = Object.values(app.index);
  if (layerId === 'hotel') return all.filter((e) => e.key === 'hotel');
  if (layerId === 'restos') return all.filter((e) => e.restos.length > 0);
  const firstTime = (e) => (e.visits.find((v) => v.day.id === layerId) || { time: '99h99' }).time;
  return all
    .filter((e) => e.key !== 'hotel' && e.visits.some((v) => v.day.id === layerId))
    .sort((a, b) => firstTime(a).localeCompare(firstTime(b)));
}

function style(layer) {
  return [
    '  <Style id="style-' + layer.id + '">',
    '    <IconStyle><color>' + layer.color + '</color><scale>1</scale><Icon><href>' + ICON + '</href></Icon></IconStyle>',
    '    <LabelStyle><scale>0</scale></LabelStyle>',
    '  </Style>'
  ].join('\n');
}

function folder(app, layer) {
  const marks = layerEntries(app, layer.id).map((e) => placemark(app, e, layer));
  return '  <Folder>\n    <name>' + xml(layer.title) + '</name>\n' + marks.join('\n') + '\n  </Folder>';
}

function documentKml(app, title, layers) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<kml xmlns="http://www.opengis.net/kml/2.2">',
    '<Document>',
    '  <name>' + xml(title) + '</name>',
    '  <description>Carnet de voyage — Londres en famille, 14–16 décembre 2026. Photos : Wikimedia Commons (licences CC).</description>',
    layers.map(style).join('\n'),
    layers.map((l) => folder(app, l)).join('\n'),
    '</Document>',
    '</kml>',
    ''
  ].join('\n');
}

function main() {
  const app = loadApp();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const allPath = path.join(OUT_DIR, 'londres-en-famille.kml');
  fs.writeFileSync(allPath, documentKml(app, 'Londres en Famille — 14–16 déc. 2026', LAYERS));
  console.log('✓', path.relative(ROOT, allPath));

  LAYERS.forEach((layer) => {
    const file = path.join(OUT_DIR, 'calque-' + layer.id + '.kml');
    fs.writeFileSync(file, documentKml(app, layer.title, [layer]));
    console.log('✓', path.relative(ROOT, file), '—', layerEntries(app, layer.id).length, 'points');
  });
}

try {
  main();
} catch (err) {
  console.error('Échec de la génération KML :', err.message);
  process.exit(1);
}
