/* =====================================
   CAREREACH - HEALTHCARE PINS
   Reads hospitals and other health places
   from the saved Chengalpattu map file
===================================== */

const HEALTH_KINDS = ['hospital', 'clinic', 'doctors', 'pharmacy', 'chemist'];


// Convert a longitude / latitude to a map tile number
function longitudeToTile(longitude, zoom) {

    return Math.floor((longitude + 180) / 360 * 2 ** zoom);

}


function latitudeToTile(latitude, zoom) {

    const radians = latitude * Math.PI / 180;

    return Math.floor(
        (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 * 2 ** zoom
    );

}


// Read every health place stored in the map file
async function readHealthPlaces() {

    const response = await fetch(OFFLINE_MAP_FILE);

    if (!response.ok) {
        throw new Error('Offline map file not found.');
    }

    const data = await response.arrayBuffer();

    const archive = new pmtiles.PMTiles({
        getKey: () => 'health-places',
        getBytes: async (offset, length) => ({
            data: data.slice(offset, offset + length)
        })
    });

    const header = await archive.getHeader();
    const zoom = header.maxZoom;
    const source = new protomapsL.PmtilesSource(archive, false);
    const places = new Map();

    for (let x = longitudeToTile(header.minLon, zoom);
        x <= longitudeToTile(header.maxLon, zoom); x++) {

        for (let y = latitudeToTile(header.maxLat, zoom);
            y <= latitudeToTile(header.minLat, zoom); y++) {

            // Tile size 1 gives positions between 0 and 1 inside the tile
            const tile = await source.get({ z: zoom, x: x, y: y }, 1);

            (tile.get('pois') || []).forEach(feature => {

                const kind = feature.props.kind;
                const name = feature.props['name:en'] || feature.props.name;

                if (!HEALTH_KINDS.includes(kind) || !name) {
                    return;
                }

                const point = feature.geom[0][0];
                const longitude = (x + point.x) / 2 ** zoom * 360 - 180;
                const latitude = Math.atan(Math.sinh(
                    Math.PI * (1 - 2 * (y + point.y) / 2 ** zoom)
                )) * 180 / Math.PI;

                if (
                    longitude < header.minLon || longitude > header.maxLon ||
                    latitude < header.minLat || latitude > header.maxLat
                ) {
                    return;
                }

                let category = detectFacilityCategory(name);

                if (kind === 'pharmacy' || kind === 'chemist') {
                    category = 'pharmacy';
                } else if (kind === 'clinic' || kind === 'doctors') {
                    category = 'clinic';
                }

                const key =
                    name + latitude.toFixed(4) + longitude.toFixed(4);

                places.set(key, {
                    id: 'osm-' + places.size,
                    name: name,
                    category: category,
                    latitude: latitude,
                    longitude: longitude,
                    address: 'Chengalpattu map area (OpenStreetMap)',
                    phone: 'Not listed'
                });

            });

        }

    }

    return [...places.values()];

}


// Turn one saved entry into a facility
function makePlace([name, kind, latitude, longitude]) {

    let category = detectFacilityCategory(name);

    if (kind === 'pharmacy' || kind === 'chemist') {
        category = 'pharmacy';
    } else if (kind === 'clinic' || kind === 'doctors') {
        category = 'clinic';
    }

    return {
        id: 'osm-' + name + latitude.toFixed(4) + longitude.toFixed(4),
        name: name,
        category: category,
        latitude: latitude,
        longitude: longitude,
        address: 'Map location (OpenStreetMap)',
        phone: 'Not listed'
    };

}


// Use the Tamil Nadu pins file if it has been added
async function readTamilNaduPlaces() {

    try {

        const response = await fetch('./maps/tn-health.json');

        if (response.ok) {
            return (await response.json()).map(makePlace);
        }

    } catch (error) {

        console.warn('Tamil Nadu pins file not available:', error.message);

    }

    // Otherwise read the Chengalpattu map file
    return readHealthPlaces();

}


// Add the places to the list and show their pins
async function addHealthPlaces() {

    try {

        const places = await readTamilNaduPlaces();

        // Put places with pins at the top of the list
        healthcareFacilities.unshift(...places);

        displayHealthcareFacilities();

        console.log('Health places with pins:', places.length);

    } catch (error) {

        console.warn('Could not load map pins:', error.message);

    }

}


document.addEventListener('DOMContentLoaded', addHealthPlaces);
