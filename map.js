
/* =====================================
   CAREREACH - MAP SYSTEM
===================================== */

// Tamil Nadu default map location
const tamilNaduCenter = [10.7905, 78.7047];

// Initialize Leaflet map
const map = L.map('map').setView(
    tamilNaduCenter,
    7
);

// OpenStreetMap tiles using CARTO
L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    {
        attribution:
            '&copy; OpenStreetMap contributors &copy; CARTO',

        subdomains: 'abcd',
        maxZoom: 19
    }
).addTo(map);


// =====================================
// HEALTHCARE MARKER GROUP
// =====================================

const facilityMarkers = L.layerGroup().addTo(map);


// Marker colors for facility categories
const markerColors = {
    hospital: '#E45F65',
    clinic: '#338AD2',
    pharmacy: '#18A6A2',
    phc: '#A276D1'
};


// =====================================
// ESCAPE HTML TEXT
// =====================================

function escapeMapText(value) {

    return String(value ?? 'Not available').replace(
        /[&<>"']/g,

        char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]
    );

}


// =====================================
// ADD HEALTHCARE FACILITY MARKER
// =====================================

function addFacilityMarker(facility) {

    // Validate facility information
    if (
        !facility ||
        !Number.isFinite(Number(facility.latitude)) ||
        !Number.isFinite(Number(facility.longitude))
    ) {
        console.warn('Invalid facility coordinates:', facility);
        return;
    }

    const latitude = Number(facility.latitude);
    const longitude = Number(facility.longitude);

    // Check valid geographical coordinates
    if (
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
    ) {
        console.warn('Coordinates out of range:', facility);
        return;
    }

    const category = String(
        facility.category || ''
    ).toLowerCase();

    const color = markerColors[category] || '#123B63';


    // Create map marker
    const marker = L.circleMarker(
        [latitude, longitude],

        {
            radius: 8,
            color: color,
            fillColor: color,
            fillOpacity: 0.85,
            weight: 2
        }
    );


    // Facility popup information
    marker.bindPopup(`
        <div class="facility-popup">

<h3>${escapeMapText(facility.name)}</h3>

            <p>
                <strong>Category:</strong>
                ${escapeMapText(category)}
            </p>

<p>
                <strong>Address:</strong>
                ${escapeMapText(facility.address)}
</p>

            <p>
                <strong>Phone:</strong>
                ${escapeMapText(facility.phone)}
            </p>

        </div>
    `);


    // Add marker to map
    facilityMarkers.addLayer(marker);

    return marker;

}


// =====================================
// CLEAR ALL FACILITY MARKERS
// =====================================

function clearFacilityMarkers() {

    facilityMarkers.clearLayers();

}


// =====================================
// RESET MAP
// =====================================

const resetMapBtn = document.getElementById('resetMapBtn');

if (resetMapBtn) {

    resetMapBtn.addEventListener('click', () => {

        map.setView(tamilNaduCenter, 7);

        if (userMarker) {
            map.removeLayer(userMarker);
            userMarker = null;
        }

        map.closePopup();

    });

}


// =====================================
// USER CURRENT LOCATION
// =====================================

let userMarker = null;


const locateBtn = document.getElementById('locateBtn');

if (locateBtn) {

    locateBtn.addEventListener('click', () => {

        // Check browser location support
        if (!navigator.geolocation) {

            alert(
                'Location is not supported by your browser.'
            );

            return;

        }


        locateBtn.disabled = true;
        locateBtn.textContent = 'Locating...';


        navigator.geolocation.getCurrentPosition(

            position => {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;


                // Move map to current location
                map.setView(
                    [latitude, longitude],
                    14
                );


                // Remove previous user marker
                if (userMarker) {

                    map.removeLayer(userMarker);

                }


                // Add current user marker
                userMarker = L.marker(
                    [latitude, longitude]
                ).addTo(map);


                userMarker
                    .bindPopup(
                        '<strong>Your current location</strong>'
                    )
                    .openPopup();


                locateBtn.disabled = false;
                locateBtn.innerHTML = '<span>⌖</span> My Location';

            },


            error => {

                console.error(
                    'Location error:',
                    error.message
                );

                alert(
                    'Unable to access your location. Please enable location permission and try again.'
                );

                locateBtn.disabled = false;
                locateBtn.innerHTML = '<span>⌖</span> My Location';

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 60000
            }

        );

    });

}


// =====================================
// MAP INITIALIZATION COMPLETE
// =====================================

console.log('CareReach map initialized successfully!');