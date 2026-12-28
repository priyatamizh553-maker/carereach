/* =====================================
   CAREREACH - OFFLINE MANAGEMENT
===================================== */

// Register service worker
async function registerCareReachServiceWorker() {

    if (!('serviceWorker' in navigator)) {

        console.warn('Service workers are not supported.');

        return;

    }

    try {

        const registration = await navigator.serviceWorker.register(
            './service-worker.js'
        );

        console.log(
            'CareReach service worker registered:',
            registration.scope
        );

    } catch (error) {

        console.error(
            'Service worker registration failed:',
            error
        );

    }

}


// Display network information
function checkOfflineStatus() {

    const status = document.getElementById('networkStatus');

    const dot = status.querySelector('.status-dot');

    if (navigator.onLine) {

        dot.className = 'status-dot online';
        status.lastChild.textContent = ' Online';

    } else {

        dot.className = 'status-dot offline';
        status.lastChild.textContent = ' Offline';

    }

}


// Monitor network changes
window.addEventListener('online', checkOfflineStatus);

window.addEventListener('offline', checkOfflineStatus);


// Initialize offline features
async function initializeOfflineFeatures() {

    checkOfflineStatus();

    await registerCareReachServiceWorker();

}


// Check whether facility data is available offline
async function loadOfflineFacilities() {

    const facilities = await getSavedFacilities();

    if (facilities.length > 0) {

        healthcareFacilities = facilities;

        displayHealthcareFacilities(facilities);

        console.log(
            'Loaded saved healthcare facilities:',
            facilities.length
        );

    }

}