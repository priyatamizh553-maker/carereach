/* =====================================
   CAREREACH - SERVICE WORKER
   Offline-first healthcare directory
===================================== */

const CACHE_PREFIX = 'carereach-shell-';
const CACHE_NAME = CACHE_PREFIX + 'v4';

const APP_FILES = [
    './',
    './index.html',
    './style.css',
    './leaflet.css',
    './leaflet.js',
    './storage.js',
    './map.js',
    './healthcare-data.js',
    './healthcare.js',
    './offline.js',
    './app.js',
    './manifest.json',
    './favicon.svg',
    './js/firebase.js',
    './js/auth.js',
    './images/marker-icon.png',
    './images/marker-icon-2x.png',
    './images/marker-shadow.png',
    './images/layers.png',
    './images/layers-2x.png'
];


// INSTALL
self.addEventListener('install', event => {

    event.waitUntil(

        caches.open(CACHE_NAME).then(async cache => {

            await Promise.all(

                APP_FILES.map(async file => {

                    try {

                        const response = await fetch(file, {
                            cache: 'reload'
                        });

                        if (!response.ok) {
                            throw new Error(`HTTP ${response.status}`);
                        }

                        await cache.put(file, response);

                        console.log('Cached:', file);

                    } catch (error) {

                        console.warn(
                            'Could not cache:',
                            file,
                            error
                        );

                    }

                })

            );

        })

    );

    self.skipWaiting();

});


// ACTIVATE
self.addEventListener('activate', event => {

    event.waitUntil(

        caches.keys().then(keys =>

            Promise.all(

                keys

                    .filter(key =>
                        key.startsWith(CACHE_PREFIX) &&
                        key !== CACHE_NAME
                    )

                    .map(key => caches.delete(key))

            )

        )

    );

    self.clients.claim();

});


// FETCH
self.addEventListener('fetch', event => {

    const request = event.request;

    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(

        caches.match(request).then(cachedResponse => {

            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then(response => {

                if (response.ok) {

                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, copy);
                    });

                }

                return response;

            }).catch(() => {

                if (request.mode === 'navigate') {
                    return caches.match('./index.html');
                }

                return Response.error();

            });

        })

    );

});
