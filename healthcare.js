
/* =========================================
   CAREREACH - HEALTHCARE FACILITY SYSTEM
   Local-first version
   Tamil Nadu CMCHIS facility dataset
   No Overpass API requests
========================================= */


// =========================================
// 1. DEMONSTRATION DATA
// =========================================

const demoHealthcareFacilities = [

    {
        id: 1,
        name: "Demo General Hospital",
        category: "hospital",
        address: "Madurai, Tamil Nadu",
        phone: "Not available",
        latitude: 9.9252,
        longitude: 78.1198,
        ownership: "Govt",
        district: "Madurai"
    },

    {
        id: 2,
        name: "Demo Community Clinic",
        category: "clinic",
        address: "Trichy, Tamil Nadu",
        phone: "Not available",
        latitude: 10.7905,
        longitude: 78.7047,
        ownership: "Pvt",
        district: "Tiruchirappalli"
    },

    {
        id: 3,
        name: "Demo Medical Pharmacy",
        category: "pharmacy",
        address: "Coimbatore, Tamil Nadu",
        phone: "Not available",
        latitude: 11.0168,
        longitude: 76.9558,
        ownership: "Pvt",
        district: "Coimbatore"
    },

    {
        id: 4,
        name: "Demo Primary Health Centre",
        category: "phc",
        address: "Salem, Tamil Nadu",
        phone: "Not available",
        latitude: 11.6643,
        longitude: 78.1460,
        ownership: "Govt",
        district: "Salem"
    },

    {
        id: 5,
        name: "Demo Healthcare Hospital",
        category: "hospital",
        address: "Chennai, Tamil Nadu",
        phone: "Not available",
        latitude: 13.0827,
        longitude: 80.2707,
        ownership: "Pvt",
        district: "Chennai"
    }

];


// =========================================
// 2. CONVERT CSV DATA INTO APPLICATION DATA
// =========================================

function detectFacilityCategory(name) {

    const facilityName = String(name || "").toLowerCase();

    if (
        /\b(uphc|phc|primary health cent(re|er))\b/i.test(facilityName)
    ) {
        return "phc";
    }

    if (
        /\b(pharmacy|medical store|drug store)\b/i.test(facilityName)
    ) {
        return "pharmacy";
    }

    if (
        /\b(clinic|dispensary)\b/i.test(facilityName)
    ) {
        return "clinic";
    }

    return "hospital";
}


function convertHealthcareData(item, index) {

    const name =
        item.hospital_name || "Unnamed facility";

    return {

        id:
            item.entity_code || `care-${index + 1}`,

        name: name,

        category:
            detectFacilityCategory(name),

        address: [
            item.address,
            item.district,
            "Tamil Nadu"
        ]
            .filter(Boolean)
            .join(", "),

        phone: "Not listed",

        // Coordinates are not provided in the source CSV.
        latitude: null,
        longitude: null,

        ownership:
            item.pvt_govt || "Not specified",

        district:
            item.district || "",

        services:
            item

    };

}


// =========================================
// 3. APPLICATION DATA
// =========================================

let healthcareFacilities =
    Array.isArray(window.careReachFacilities)
        ? window.careReachFacilities.map(convertHealthcareData)
        : [...demoHealthcareFacilities];


let selectedCategory = "all";

let searchText = "";


// =========================================
// 4. HTML ELEMENTS
// =========================================

const searchInput =
    document.getElementById("searchInput");

const facilityList =
    document.getElementById("facilityList");

const resultCount =
    document.getElementById("resultCount");

const categoryButtons =
    document.querySelectorAll(".category-btn");


// =========================================
// 5. CATEGORY ICONS
// =========================================

const categoryIcons = {

    hospital: "✚",

    clinic: "♡",

    pharmacy: "⚕",

    phc: "✛"

};


// =========================================
// 6. SAFE TEXT HANDLING
// =========================================

function escapeHealthcareText(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,

        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );

}


// =========================================
// 7. OWNERSHIP INFORMATION
// =========================================

function getOwnershipDetails(ownership) {

    const value =
        String(ownership || "").trim().toLowerCase();

    if (value === "govt" || value === "government") {

        return {
            label: "Government",
            className: "government"
        };

    }

    if (value === "pvt" || value === "private") {

        return {
            label: "Private",
            className: "private"
        };

    }

    return {
        label: "Not specified",
        className: "unknown"
    };

}


// =========================================
// 8. LOAD HEALTHCARE FACILITIES
// =========================================

// Uses local dataset.
// No automatic Overpass API request.
// Existing saved records are not deleted.

async function fetchHealthcareFacilities() {

    console.log(
        "Loading local CareReach healthcare data..."
    );

    if (!Array.isArray(healthcareFacilities)) {

        healthcareFacilities = [
            ...demoHealthcareFacilities
        ];

    }

    window.healthcareFacilities =
        healthcareFacilities;

    console.log(
        "Healthcare facilities available:",
        healthcareFacilities.length
    );

    return healthcareFacilities;

}


// =========================================
// 9. FILTER FACILITIES
// =========================================

function filterHealthcareFacilities() {

    return healthcareFacilities.filter(facility => {

        const category =
            String(facility.category || "").toLowerCase();

        const name =
            String(facility.name || "").toLowerCase();

        const address =
            String(facility.address || "").toLowerCase();

        const district =
            String(facility.district || "").toLowerCase();

        const ownership =
            getOwnershipDetails(facility.ownership)
                .label.toLowerCase();

        const matchesCategory =

            selectedCategory === "all" ||

            category === selectedCategory;

        const matchesSearch =

            name.includes(searchText) ||

            category.includes(searchText) ||

            address.includes(searchText) ||

            district.includes(searchText) ||

            ownership.includes(searchText);

        return matchesCategory && matchesSearch;

    });

}


// =========================================
// 10. CLEAR MAP MARKERS
// =========================================

function clearHealthcareMapMarkers() {

    if (
        typeof clearFacilityMarkers === "function"
    ) {

        clearFacilityMarkers();

    }

}

// =========================================
// AUTOMATIC DISTRICT MAP ZOOM
// =========================================

function zoomToSearchedDistrict() {

    if (
        typeof map === "undefined" ||
        !map ||
        !searchText
    ) {
        return;
    }

    const districtLocations = {

        "ariyalur": [11.1401, 79.0786],

        "chennai": [13.0827, 80.2707],

        "coimbatore": [11.0168, 76.9558],

        "madurai": [9.9252, 78.1198],

        "salem": [11.6643, 78.1460],

        "tiruchirappalli": [10.7905, 78.7047],

        "trichy": [10.7905, 78.7047],

        "thanjavur": [10.7870, 79.1378],

        "tirunelveli": [8.7139, 77.7567],

        "vellore": [12.9165, 79.1325],

        "erode": [11.3410, 77.7172],

        "dindigul": [10.3673, 77.9803],

        "theni": [10.0104, 77.4768],

        "karur": [10.9601, 78.0766],

        "namakkal": [11.2194, 78.1678],

        "dharmapuri": [12.1277, 78.1579],

        "krishnagiri": [12.5186, 78.2137],

        "tiruppur": [11.1085, 77.3411],

        "kanchipuram": [12.8342, 79.7036],

        "chengalpattu": [12.6819, 79.9888],

        "cuddalore": [11.7480, 79.7714],

        "villupuram": [11.9401, 79.4861],

        "kallakurichi": [11.7380, 78.9639],

        "ranipet": [12.9273, 79.3333],

        "tirupattur": [12.4960, 78.5730],

        "thiruvallur": [13.1439, 79.9089],

        "tiruvallur": [13.1439, 79.9089],

        "tiruvannamalai": [12.2253, 79.0747],

        "perambalur": [11.2324, 78.8801],

        "pudukkottai": [10.3797, 78.8208],

        "sivaganga": [9.8433, 78.4809],

        "ramanathapuram": [9.3639, 78.8395],

        "virudhunagar": [9.5680, 77.9624],

        "thoothukudi": [8.7642, 78.1348],

        "tuticorin": [8.7642, 78.1348],

        "tenkasi": [8.9590, 77.3152],

        "kanyakumari": [8.0883, 77.5385],

        "nilgiris": [11.4102, 76.6950],

        "the nilgiris": [11.4102, 76.6950],

        "mayiladuthurai": [11.1035, 79.6550],

        "nagapattinam": [10.7672, 79.8449],

        "tiruvarur": [10.7727, 79.6368]
    };

    const district = Object.keys(districtLocations)
        .find(name => searchText === name);

    if (district) {

        map.setView(
            districtLocations[district],
            11,
            { animate: true }
        );

        console.log(
            "Map moved to district:",
            district
        );

    }

}


// =========================================
// 11. DISPLAY FACILITY CARDS
// =========================================

function displayHealthcareFacilities() {

    if (!facilityList || !resultCount) {

        console.warn(
            "Healthcare HTML elements not found."
        );

        return;

    }

    const filteredFacilities =
        filterHealthcareFacilities();

    resultCount.textContent =
        filteredFacilities.length;

    clearHealthcareMapMarkers();


    // No results

    if (filteredFacilities.length === 0) {

        facilityList.innerHTML = `

            <div class="empty-state">

                <span>⌕</span>

                <p>No healthcare facilities found.</p>

                <small>
                    Try another search or category.
                </small>

            </div>

        `;

        return;

    }


    // Create facility cards

    facilityList.innerHTML =
        filteredFacilities.slice(0, 100).map(facility => {

            const id =
                escapeHealthcareText(facility.id);

            const category =
                String(facility.category || "").toLowerCase();

            const icon =
                categoryIcons[category] || "✚";

            const ownership =
                getOwnershipDetails(facility.ownership);

            return `

                <button
                    type="button"
                    class="facility-card"
                    data-id="${id}"
                >

                    <div class="
                        facility-card-icon
                        ${escapeHealthcareText(category)}
                    ">

                        ${icon}

                    </div>

                    <div class="facility-card-info">

                        <h4>
                            ${escapeHealthcareText(facility.name)}
                        </h4>

                        <p>
                            ${escapeHealthcareText(facility.address)}
                        </p>

                        <div class="facility-badges">

                            <span class="facility-category">

                                ${escapeHealthcareText(
                                    category.toUpperCase()
                                )}

                            </span>

                            <span class="
                                facility-ownership
                                ${ownership.className}
                            ">

                                ${ownership.label}

                            </span>

                        </div>

                    </div>

                    <span class="facility-arrow">→</span>

                </button>

            `;

        }).join("");


    // Add markers only when coordinates are valid.

    filteredFacilities.forEach(facility => {

        const latitude = facility.latitude;
        const longitude = facility.longitude;

        const hasCoordinates =

            latitude !== null &&
            latitude !== undefined &&
            longitude !== null &&
            longitude !== undefined &&
            Number.isFinite(Number(latitude)) &&
            Number.isFinite(Number(longitude));

        if (
            hasCoordinates &&
            typeof addFacilityMarker === "function"
        ) {

            addFacilityMarker(facility);

        }

    });
    // Automatically zoom to a searched district
zoomToSearchedDistrict();

}


// =========================================
// 12. FACILITY CARD CLICK
// =========================================

function activateFacilityCards() {

    if (!facilityList) return;

    // Prevent adding duplicate click listeners.

    if (facilityList.dataset.clickListenerAdded === "true") {
        return;
    }

    facilityList.dataset.clickListenerAdded = "true";

    facilityList.addEventListener(
        "click",
        event => {

            const card =
                event.target.closest(".facility-card");

            if (!card) return;

            const facility =
                healthcareFacilities.find(

                    item =>
                        String(item.id) ===
                        card.dataset.id

                );

            if (!facility) return;

            const latitude = facility.latitude;
            const longitude = facility.longitude;

            // Check that real coordinates exist.
            // Null coordinates must not become 0, 0.

            const hasCoordinates =

                latitude !== null &&
                latitude !== undefined &&
                longitude !== null &&
                longitude !== undefined &&
                Number.isFinite(Number(latitude)) &&
                Number.isFinite(Number(longitude));

            if (
                hasCoordinates &&
                typeof map !== "undefined" &&
                map
            ) {

                map.setView(
                    [
                        Number(latitude),
                        Number(longitude)
                    ],
                    15,
                    { animate: false }
                );

                if (typeof openFacilityPopup === "function") {

                    openFacilityPopup(facility.id);

                }

            } else {

                console.log(
                    "Location coordinates are not available for:",
                    facility.name
                );

            }

        }
    );

}


// =========================================
// 13. SEARCH
// =========================================

if (searchInput) {

    searchInput.addEventListener(
        "input",
        event => {

            searchText =
                event.target.value.trim().toLowerCase();

            displayHealthcareFacilities();

        }
    );

}


// =========================================
// 14. CATEGORY FILTER
// =========================================

categoryButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            selectedCategory =
                button.dataset.category || "all";

            categoryButtons.forEach(item => {

                item.classList.remove("active");

            });

            button.classList.add("active");

            displayHealthcareFacilities();

        }
    );

});


// =========================================
// 15. RESET SEARCH
// =========================================

function resetHealthcareSearch() {

    selectedCategory = "all";

    searchText = "";

    if (searchInput) {

        searchInput.value = "";

    }

    categoryButtons.forEach(button => {

        button.classList.toggle(

            "active",

            button.dataset.category === "all"

        );

    });

    displayHealthcareFacilities();

}


// =========================================
// 16. INITIALIZE SYSTEM
// =========================================

function initializeHealthcareSystem() {

    activateFacilityCards();

    displayHealthcareFacilities();

    console.log(
        "CareReach Healthcare System Loaded!"
    );

    console.log(
        "Total healthcare facilities:",
        healthcareFacilities.length
    );

    console.log(
        "Government facilities:",
        healthcareFacilities.filter(f =>
            getOwnershipDetails(f.ownership).className === "government"
        ).length
    );

    console.log(
        "Private facilities:",
        healthcareFacilities.filter(f =>
            getOwnershipDetails(f.ownership).className === "private"
        ).length
    );

}


// =========================================
// 17. GLOBAL FUNCTIONS
// =========================================

window.healthcareFacilities =
    healthcareFacilities;

window.fetchHealthcareFacilities =
    fetchHealthcareFacilities;

window.displayHealthcareFacilities =
    displayHealthcareFacilities;

window.filterHealthcareFacilities =
    filterHealthcareFacilities;

window.resetHealthcareSearch =
    resetHealthcareSearch;


// =========================================
// 18. INITIALIZE AFTER HTML LOAD
// =========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeHealthcareSystem,
        { once: true }
    );

} else {

    initializeHealthcareSystem();

}
