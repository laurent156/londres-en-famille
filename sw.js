/* Service worker — le carnet, ses photos et Leaflet sont mis en cache pour fonctionner hors-ligne.
   Après une modification du contenu, incrémenter CACHE_VERSION pour forcer la mise à jour. */
const CACHE_VERSION = 'londres-v17';
const TILE_CACHE = 'londres-tiles-v2';
const MAX_TILES = 1500; // ~25 Mo maximum de fond de carte gardé en mémoire

const PHOTOS = [
  'big-ben', 'borough-market', 'british-museum', 'buckingham', 'bus-15', 'bus-24', 'camden-food',
  'camden-lock', 'camden-market', 'carnaby-street', 'cartwright-gardens', 'chinatown',
  'coal-drops-yard', 'covent-garden', 'crumbs-doilies', 'embankment', 'eurostar', 'flat-iron', 'horizon-22',
  'garden-120', 'globe', 'hays-galleria', 'leadenhall', 'lighterman', 'neals-yard',
  'piccadilly-circus', 'platform-934', 'regent-street', 'regents-canal', 'royal-festival-hall',
  'seven-dials', 'southbank', 'st-james-park', 'st-pancras', 'tavistock-square', 'thames-clippers',
  'the-lamb', 'tower-bridge', 'tower-of-london', 'trafalgar-square', 'waterloo-bridge',
  'winter-river'
].map((name) => `./photos/${name}.jpg`);

const APP_SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './js/config.js',
  './js/utils.js',
  './js/data.js',
  './js/photo-credits.js',
  './js/places-index.js',
  './js/ui.js',
  './js/map.js',
  './js/views/programme.js',
  './js/views/carte.js',
  './js/views/lists.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/couverture.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  ...PHOTOS
];

const LEAFLET = [
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/leaflet@1.9.4/dist/images/layers.png',
  'https://unpkg.com/leaflet@1.9.4/dist/images/layers-2x.png'
];

const TILE_HOSTS = /(^|\.)basemaps\.cartocdn\.com$|^tile\.openstreetmap\.org$/;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(APP_SHELL);
    // Leaflet : best effort, l'installation ne doit pas échouer si le CDN est injoignable.
    await Promise.all(LEAFLET.map((url) => cache.add(new Request(url, { mode: 'cors' })).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = [CACHE_VERSION, TILE_CACHE];
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function trimTiles(cache) {
  const keys = await cache.keys();
  const excess = keys.length - MAX_TILES;
  if (excess > 0) await Promise.all(keys.slice(0, excess).map((k) => cache.delete(k)));
}

/* Fond de carte : cache d'abord, sinon réseau (et on garde la tuile pour plus tard). */
async function tileResponse(event) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(event.request);
  if (cached) return cached;
  try {
    const response = await fetch(event.request);
    if (response && (response.ok || response.type === 'opaque')) {
      await cache.put(event.request, response.clone());
      event.waitUntil(trimTiles(cache));
    }
    return response;
  } catch (err) {
    return new Response('', { status: 504, statusText: 'Tile offline' });
  }
}

/* Leaflet (CDN versionné, donc immuable) : cache d'abord. */
async function cdnResponse(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) await cache.put(request, response.clone());
  return response;
}

/* Fichiers du site : stale-while-revalidate (réponse immédiate, mise à jour en arrière-plan). */
async function siteResponse(event) {
  const { request } = event;
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request, { ignoreSearch: true });
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  const fresh = await network;
  if (fresh) return fresh;
  if (request.mode === 'navigate') return cache.match('./index.html');
  return new Response('Hors-ligne', { status: 503, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    event.respondWith(siteResponse(event));
  } else if (TILE_HOSTS.test(url.hostname)) {
    event.respondWith(tileResponse(event));
  } else if (url.hostname === 'unpkg.com') {
    event.respondWith(cdnResponse(request));
  }
  // Tout le reste (Google Maps…) : laissé au réseau.
});
