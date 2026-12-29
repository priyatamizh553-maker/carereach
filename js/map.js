/* =====================================
   CAREREACH - MAP SYSTEM
===================================== */

const tamilNaduCenter = [10.7905, 78.7047];

const map = L.map('map').setView(
    tamilNaduCenter,
    7
);

L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    }
).addTo(map);


// Healthcare marker group
const facilityMarkers = L.layerGroup().addTo(map);


// Marker colors
const markerColors = {
    hospital: '#E45F65',
    clinic: '#338AD2',
    pharmacy: '#18A6A2',
    phc: '#A276D1'
};


// Create marker
function addFacilityMarker(facility) {

    const color = markerColors[facility.category] || '#123B63';

    const marker = L.circleMarker(
        [facility.latitude, facility.longitude],
        {
            radius: 8,
            color: color,
            fillColor: color,
            fillOpacity: 0.85,
            weight: 2,
            facilityId: facility.id
        }
    );

    marker.bindPopup(`
        <div class="facility-popup">
            <h3>${escapeMapText(facility.name)}</h3>
            <p>${escapeMapText(facility.category)}</p>
            <p>${escapeMapText(facility.address)}</p>
            <p>Phone: ${escapeMapText(facility.phone)}</p>
        </div>
    `);

    facilityMarkers.addLayer(marker);

}


// Escape text before inserting into popup HTML
function escapeMapText(value) {

    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);

}


// Reset map
document.getElementById('resetMapBtn')
    .addEventListener('click', () => {

        map.setView(tamilNaduCenter, 7);

    });


// Locate current user
let userMarker = null;

document.getElementById('locateBtn')
    .addEventListener('click', () => {

        if (!navigator.geolocation) {

            alert('Location is not supported by your browser.');
            return;

        }

        navigator.geolocation.getCurrentPosition(

            position => {

                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                map.setView([lat, lng], 14);

                if (userMarker) {
                    map.removeLayer(userMarker);
                }

                userMarker = L.marker([lat, lng])
                    .addTo(map)
                    .bindPopup('Your current location')
                    .openPopup();

            },

            () => {
                alert('Unable to access your location. Check browser permissions.');
            }

        );

    });