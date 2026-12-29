/* =====================================
   CAREREACH - HEALTHCARE DATA
===================================== */

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Tamil Nadu approximate bounding box
const TAMIL_NADU_BOUNDS = {
    south: 8.0,
    west: 76.2,
    north: 13.6,
    east: 80.5
};

let healthcareFacilities = [];


// Identify facility category
function getFacilityCategory(tags) {

    if (tags.amenity === 'pharmacy') {
        return 'pharmacy';
    }

    if (
        tags.amenity === 'hospital' ||
        tags.healthcare === 'hospital'
    ) {
        return 'hospital';
    }

    if (
        tags.amenity === 'clinic' ||
        tags.healthcare === 'clinic'
    ) {
        return 'clinic';
    }

    if (
        tags.amenity === 'doctors' ||
        tags.healthcare === 'centre' ||
        tags.healthcare === 'doctor'
    ) {
        return 'clinic';
    }

    if (
        tags.amenity === 'health_post' ||
        tags.healthcare === 'health_post'
    ) {
        return 'phc';
    }

    return null;
}


// Convert Overpass results
function processHealthcareData(elements) {

    return elements
        .map(element => {

            const tags = element.tags || {};

            const category = getFacilityCategory(tags);

            const lat = element.lat ?? element.center?.lat;
            const lng = element.lon ?? element.center?.lon;

            if (!category || lat == null || lng == null) {
                return null;
            }

            return {
                id: String(element.type) + '-' + element.id,
                name: tags.name || 'Unnamed healthcare facility',
                category: category,
                latitude: lat,
                longitude: lng,
                address: [
                    tags['addr:street'],
                    tags['addr:city'] || tags['addr:suburb'],
                    tags['addr:state']
                ].filter(Boolean).join(', ') || 'Address not available',
                phone: tags.phone || tags['contact:phone'] || 'Not available',
                website: tags.website || tags['contact:website'] || '',
                source: 'OpenStreetMap'
            };

        })
        .filter(Boolean);

}


// Fetch healthcare facilities
async function fetchHealthcareFacilities() {

    const box = TAMIL_NADU_BOUNDS;

    const query = `
        [out:json][timeout:60];
        (
          node["amenity"~"hospital|clinic|doctors|pharmacy|health_post"]
            (${box.south},${box.west},${box.north},${box.east});

          way["amenity"~"hospital|clinic|doctors|pharmacy|health_post"]
            (${box.south},${box.west},${box.north},${box.east});

          relation["amenity"~"hospital|clinic|doctors|pharmacy|health_post"]
            (${box.south},${box.west},${box.north},${box.east});

          node["healthcare"~"hospital|clinic|centre|doctor|health_post"]
            (${box.south},${box.west},${box.north},${box.east});

          way["healthcare"~"hospital|clinic|centre|doctor|health_post"]
            (${box.south},${box.west},${box.north},${box.east});
        );
        out center tags;
    `;

    try {

        const response = await fetch(OVERPASS_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: 'data=' + encodeURIComponent(query)
        });

        if (!response.ok) {
            throw new Error('Healthcare data service unavailable.');
        }

        const result = await response.json();

        const facilities = processHealthcareData(
            result.elements || []
        );

        healthcareFacilities = facilities;

        await saveFacilities(facilities);

        displayHealthcareFacilities(facilities);

        return facilities;

    } catch (error) {

        console.error('Healthcare API error:', error);

        // Use previously saved data if internet is unavailable
        const saved = await getSavedFacilities();

        if (saved.length > 0) {

            healthcareFacilities = saved;

            displayHealthcareFacilities(saved);

            return saved;
        }

        showFacilityMessage(
            'Healthcare data could not be loaded. Please try again later.'
        );

        return [];

    }

}


// Display facility list and markers
function displayHealthcareFacilities(facilities) {

    if (typeof facilityMarkers !== 'undefined') {
        facilityMarkers.clearLayers();
    }

    const list = document.getElementById('facilityList');

    list.innerHTML = '';

    document.getElementById('resultCount').textContent =
        facilities.length;

    facilities.forEach(facility => {

        addFacilityMarker(facility);

        const card = document.createElement('button');

        card.className = 'facility-card';
        card.type = 'button';

        const name = document.createElement('strong');
        name.textContent = facility.name;

        const category = document.createElement('span');
        category.textContent = facility.category.toUpperCase();

        const address = document.createElement('p');
        address.textContent = facility.address;

        card.append(name, category, address);

        card.addEventListener('click', () => {

            map.setView(
                [facility.latitude, facility.longitude],
                16
            );

            const marker = facilityMarkers.getLayers().find(
                item => item.options.facilityId === facility.id
            );

            if (marker) {
                marker.openPopup();
            }

        });

        list.appendChild(card);

    });

    if (facilities.length === 0) {
        showFacilityMessage('No facilities found.');
    }

}


// Empty-state message
function showFacilityMessage(message) {

    const list = document.getElementById('facilityList');

    list.textContent = message;

}


// Filter facilities
function filterHealthcareFacilities() {

    const search = document.getElementById('searchInput')
        .value.toLowerCase();

    const activeButton = document.querySelector(
        '.category-btn.active'
    );

    const category = activeButton?.dataset.category || 'all';

    const filtered = healthcareFacilities.filter(facility => {

        const matchesCategory =
            category === 'all' ||
            facility.category === category;

        const matchesSearch =
            facility.name.toLowerCase().includes(search) ||
            facility.address.toLowerCase().includes(search);

        return matchesCategory && matchesSearch;

    });

    displayHealthcareFacilities(filtered);

}