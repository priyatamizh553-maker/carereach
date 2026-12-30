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


// Small public address used only to test the internet connection
const CONNECTION_TEST_URL = 'https://www.gstatic.com/generate_204';


// navigator.onLine can say "online" without internet, so test it
async function hasInternet() {

    if (!navigator.onLine) {
        return false;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try {

        await fetch(CONNECTION_TEST_URL, {
            mode: 'no-cors',
            cache: 'no-store',
            signal: controller.signal
        });

        return true;

    } catch (error) {

        return false;

    } finally {

        clearTimeout(timer);

    }

}


// Display network information
async function checkOfflineStatus() {

    const online = await hasInternet();

    const status = document.getElementById('networkStatus');
    const dot = status.querySelector('.status-dot');

    dot.className = online ? 'status-dot online' : 'status-dot offline';
    status.lastChild.textContent = online ? ' Online' : ' Offline';

    // Tell the map which background to use
    window.dispatchEvent(
        new CustomEvent('carereach:connection', { detail: { online } })
    );

}


// Monitor network changes
window.addEventListener('online', checkOfflineStatus);

window.addEventListener('offline', checkOfflineStatus);

// Check again every 15 seconds
setInterval(checkOfflineStatus, 15000);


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