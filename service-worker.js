/* =====================================
   CAREREACH - SERVICE WORKER
===================================== */

// Increase this number when the list of files below changes
const CACHE_PREFIX = 'carereach-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v7';

// The files that index.html really loads
const APP_FILES = [
    './',
    './index.html',
    './style.css',
    './leaflet.css',
    './leaflet.js',
    './storage.js',
    './map.js',
    './libs/pmtiles.js',
    './libs/protomaps-leaflet.js',
    './offline-map.js',
    './map-places.js',
    './healthcare-data.js',
    './healthcare.js',
    './offline.js',
    './app.js',
    './js/firebase.js',
    './js/firebase-config.js',
    './js/auth.js',
    './manifest.json',
    './favicon.svg',
    './images/marker-icon.png',
    './images/marker-icon-2x.png',
    './images/marker-shadow.png',
    './images/layers.png',
    './images/layers-2x.png'
];


// Install: save a fresh copy of every app file
self.addEventListener('install', event => {

    event.waitUntil(

        caches.open(CACHE_NAME).then(async cache => {

            await cache.addAll(
                APP_FILES.map(file => new Request(file, { cache: 'reload' }))
            );

            // Added only after you create it
            await cache.add('./maps/tn-health.json').catch(() => {
                console.warn('Tamil Nadu pins file not saved yet.');
            });

            // The map is optional: the app still installs without it
            await cache.add('./maps/chengalpattu.pmtiles').catch(() => {
                console.warn('Offline map file not saved yet.');
            });

        })

    );

    self.skipWaiting();

});


// Activate: remove older CareReach app caches only
self.addEventListener('activate', event => {

    event.waitUntil(

        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key =>
                        key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            )
        )

    );

    self.clients.claim();

});


// Fetch: try the internet first, use the saved copy if that fails
self.addEventListener('fetch', event => {

    const request = event.request;
    const url = new URL(request.url);

    // Only handle our own files (not map tiles or Firebase)
    if (
        request.method !== 'GET' ||
        url.origin !== self.location.origin
    ) {
        return;
    }

    event.respondWith(networkFirst(request));

});


async function networkFirst(request) {

    const cache = await caches.open(CACHE_NAME);

    try {

        // 'no-cache' asks the server whether the file has changed
        const response = await fetch(request, { cache: 'no-cache' });

        if (response.ok) {
            await cache.put(request, response.clone());
        }

        return response;

    } catch (error) {

        const saved = await cache.match(request);

        if (saved) {
            return saved;
        }

        throw error;

    }

}
