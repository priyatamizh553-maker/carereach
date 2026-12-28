/* =====================================
   CAREREACH - APPLICATION CONTROLLER
===================================== */

document.addEventListener('DOMContentLoaded', async () => {

    // Initialize IndexedDB
    try {

        await openCareReachDB();

    } catch (error) {

        console.error('Storage initialization failed:', error);

    }


    // Initialize offline support
    await initializeOfflineFeatures();


    // Load saved facilities first
    try {

        await loadOfflineFacilities();

    } catch (error) {

        console.error('Could not load saved facilities:', error);

    }


    // Fetch fresh facilities when online
    if (navigator.onLine) {

        await fetchHealthcareFacilities();

    }


    // Search functionality
    document.getElementById('searchInput')
        .addEventListener('input', () => {

            filterHealthcareFacilities();

        });


    // Category filters
    document.querySelectorAll('.category-btn')
        .forEach(button => {

            button.addEventListener('click', () => {

                document.querySelectorAll('.category-btn')
                    .forEach(btn => btn.classList.remove('active'));

                button.classList.add('active');

                filterHealthcareFacilities();

            });

        });


    // Refresh data when connection returns
    window.addEventListener('online', async () => {

        await fetchHealthcareFacilities();

    });


    console.log('CareReach is ready.');

});