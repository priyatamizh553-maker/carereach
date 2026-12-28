/* =====================================
   CAREREACH - INDEXEDDB STORAGE
===================================== */

const DB_NAME = 'CareReachDB';
const DB_VERSION = 1;

let db;


// Open database
function openCareReachDB() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = function (event) {

            const database = event.target.result;

            if (!database.objectStoreNames.contains('facilities')) {

                database.createObjectStore('facilities', {
                    keyPath: 'id'
                });

            }

            if (!database.objectStoreNames.contains('savedPlaces')) {

                database.createObjectStore('savedPlaces', {
                    keyPath: 'id'
                });

            }

        };

        request.onsuccess = function (event) {

            db = event.target.result;
            resolve(db);

        };

        request.onerror = function () {

            reject(request.error);

        };

    });

}


// Save all downloaded healthcare facilities
async function saveFacilities(facilities) {

    const database = db || await openCareReachDB();

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            'facilities',
            'readwrite'
        );

        const store = transaction.objectStore('facilities');

        store.clear();

        facilities.forEach(facility => {
            store.put(facility);
        });

        transaction.oncomplete = () => resolve(true);

        transaction.onerror = () => reject(transaction.error);

    });

}


// Get stored facilities
async function getSavedFacilities() {

    const database = db || await openCareReachDB();

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            'facilities',
            'readonly'
        );

        const request = transaction
            .objectStore('facilities')
            .getAll();

        request.onsuccess = () => resolve(request.result || []);

        request.onerror = () => reject(request.error);

    });

}


// Save a favourite facility
async function saveFavourite(facility) {

    const database = db || await openCareReachDB();

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            'savedPlaces',
            'readwrite'
        );

        transaction.objectStore('savedPlaces').put(facility);

        transaction.oncomplete = () => resolve(true);

        transaction.onerror = () => reject(transaction.error);

    });

}


// Get favourite facilities
async function getFavouriteFacilities() {

    const database = db || await openCareReachDB();

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            'savedPlaces',
            'readonly'
        );

        const request = transaction
            .objectStore('savedPlaces')
            .getAll();

        request.onsuccess = () => resolve(request.result || []);

        request.onerror = () => reject(request.error);

    });

}


// Remove favourite facility
async function removeFavourite(id) {

    const database = db || await openCareReachDB();

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            'savedPlaces',
            'readwrite'
        );

        transaction.objectStore('savedPlaces').delete(id);

        transaction.oncomplete = () => resolve(true);

        transaction.onerror = () => reject(transaction.error);

    });

}