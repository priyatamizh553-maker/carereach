
/* =========================================
   CAREREACH - HEALTHCARE FACILITY SYSTEM
   Local-first version
   No Overpass API requests
========================================= */

// =========================================
// 1. LOCAL HEALTHCARE DATA
// =========================================

const demoHealthcareFacilities = [

    {
        id: 1,
        name: "Demo General Hospital",
        category: "hospital",
        address: "Madurai, Tamil Nadu",
        phone: "Not available",
        latitude: 9.9252,
        longitude: 78.1198
    },

    {
        id: 2,
        name: "Demo Community Clinic",
        category: "clinic",
        address: "Trichy, Tamil Nadu",
        phone: "Not available",
        latitude: 10.7905,
        longitude: 78.7047
    },

    {
        id: 3,
        name: "Demo Medical Pharmacy",
        category: "pharmacy",
        address: "Coimbatore, Tamil Nadu",
        phone: "Not available",
        latitude: 11.0168,
        longitude: 76.9558
    },

    {
        id: 4,
        name: "Demo Primary Health Centre",
        category: "phc",
        address: "Salem, Tamil Nadu",
        phone: "Not available",
        latitude: 11.6643,
        longitude: 78.1460
    },

    {
        id: 5,
        name: "Demo Healthcare Hospital",
        category: "hospital",
        address: "Chennai, Tamil Nadu",
        phone: "Not available",
        latitude: 13.0827,
        longitude: 80.2707
    }

];


// =========================================
// 2. APPLICATION DATA
// =========================================

let healthcareFacilities = [...demoHealthcareFacilities];

let selectedCategory = "all";

let searchText = "";


// =========================================
// 3. HTML ELEMENTS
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
// 4. CATEGORY ICONS
// =========================================

const categoryIcons = {

    hospital: "✚",

    clinic: "♡",

    pharmacy: "⚕",

    phc: "✛"

};


// =========================================
// 5. SAFE TEXT HANDLING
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
// 6. LOAD HEALTHCARE FACILITIES
// =========================================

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

    console.log(
        "Healthcare facilities available:",
        healthcareFacilities.length
    );

    return healthcareFacilities;

}


// =========================================
// 7. FILTER FACILITIES
// =========================================

function filterHealthcareFacilities() {

    return healthcareFacilities.filter(facility => {

        const category =
            String(facility.category || "").toLowerCase();

        const name =
            String(facility.name || "").toLowerCase();

        const address =
            String(facility.address || "").toLowerCase();

        const matchesCategory =

            selectedCategory === "all" ||

            category === selectedCategory;

        const matchesSearch =

            name.includes(searchText) ||

            category.includes(searchText) ||

            address.includes(searchText);

        return matchesCategory && matchesSearch;

    });

}


// =========================================
// 8. CLEAR MAP MARKERS
// =========================================

function clearHealthcareMapMarkers() {

    if (
        typeof clearFacilityMarkers === "function"
    ) {

        clearFacilityMarkers();

    }

}


// =========================================
// 9. DISPLAY FACILITY CARDS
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
        filteredFacilities.map(facility => {

            const id =
                escapeHealthcareText(facility.id);

            const category =
                String(facility.category || "").toLowerCase();

            const icon =
                categoryIcons[category] || "✚";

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

                        <span class="facility-category">

                            ${escapeHealthcareText(
                                category.toUpperCase()
                            )}

                        </span>

                    </div>

                    <span class="facility-arrow">→</span>

                </button>

            `;

        }).join("");


    // Add map markers

    filteredFacilities.forEach(facility => {

        if (
            typeof addFacilityMarker === "function"
        ) {

            addFacilityMarker(facility);

        }

    });

}


// =========================================
// 10. FACILITY CARD CLICK
// =========================================

function activateFacilityCards() {

    if (!facilityList) return;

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

            const latitude =
                Number(facility.latitude);

            const longitude =
                Number(facility.longitude);

            if (
                typeof map !== "undefined" &&
                map &&
                Number.isFinite(latitude) &&
                Number.isFinite(longitude)
            ) {

                // No animation, so the popup opens in the right place
                map.setView(
                    [latitude, longitude],
                    15,
                    { animate: false }
                );

                openFacilityPopup(facility.id);

            }

        }
    );

}


// =========================================
// 11. SEARCH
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
// 12. CATEGORY FILTER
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
// 13. RESET SEARCH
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
// 14. INITIALIZE SYSTEM
// =========================================

function initializeHealthcareSystem() {

    activateFacilityCards();

    displayHealthcareFacilities();

    console.log(
        "CareReach Healthcare System Loaded!"
    );

    console.log(
        "Demonstration facilities:",
        healthcareFacilities.length
    );

}


// =========================================
// 15. GLOBAL FUNCTIONS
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


// Initialize after the HTML is ready

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeHealthcareSystem,
        { once: true }
    );

} else {

    initializeHealthcareSystem();

}
