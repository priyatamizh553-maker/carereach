/* =====================================
   CAREREACH - OFFLINE STREET MAP
   Chengalpattu district
===================================== */

const OFFLINE_MAP_FILE = './maps/chengalpattu.pmtiles';

let offlineLayer = null;
let offlineBounds = null;
let offlineLoading = null;
let connectionOnline = true;


// Read the saved map file and create a Leaflet layer from it
async function createOfflineLayer() {

    const response = await fetch(OFFLINE_MAP_FILE);

    if (!response.ok) {
        throw new Error('Offline map file not found.');
    }

    const data = await response.arrayBuffer();

    // Lets the PMTiles library read pieces of the file from memory
    const archive = new pmtiles.PMTiles({
        getKey: () => OFFLINE_MAP_FILE,
        getBytes: async (offset, length) => ({
            data: data.slice(offset, offset + length)
        })
    });

    const header = await archive.getHeader();

    offlineBounds = [
        [header.minLat, header.minLon],
        [header.maxLat, header.maxLon]
    ];

    return protomapsL.leafletLayer({
        url: archive,
        flavor: 'light',
        lang: 'en',
        maxDataZoom: header.maxZoom,
        attribution: '&copy; OpenStreetMap contributors, Protomaps'
    });

}


// Switch between the online map and the saved map
window.addEventListener('carereach:connection', async event => {

    connectionOnline = event.detail.online;

    if (connectionOnline) {

        if (offlineLayer && map.hasLayer(offlineLayer)) {
            map.removeLayer(offlineLayer);
            tileLayer.addTo(map);
        }

        return;

    }

    try {

        offlineLoading = offlineLoading || createOfflineLayer();
        offlineLayer = await offlineLoading;

    } catch (error) {

        offlineLoading = null;
        console.warn('Offline map unavailable:', error.message);
        return;

    }

    // The connection may have returned while the file was loading
    if (connectionOnline || map.hasLayer(offlineLayer)) {
        return;
    }

    map.removeLayer(tileLayer);
    tileNotice.getContainer().hidden = true;
    offlineLayer.addTo(map);
    map.fitBounds(offlineBounds);

});
