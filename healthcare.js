
/* =========================================
   CAREREACH - HEALTHCARE FACILITY SYSTEM
========================================= */

// =========================================
// 1. HEALTHCARE FACILITY DATA
// =========================================

// These are demonstration records for testing.
// Replace them with verified healthcare facility
// information before publishing your project.

const healthcareFacilities = [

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
// 2. GET HTML ELEMENTS
// =========================================

const searchInput = document.getElementById("searchInput");

const facilityList = document.getElementById("facilityList");

const resultCount = document.getElementById("resultCount");

const categoryButtons = document.querySelectorAll(".category-btn");


// =========================================
// 3. CURRENT FILTER SETTINGS
// =========================================

let selectedCategory = "all";

let searchText = "";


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
// 5. SAFE HTML TEXT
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
// 6. FILTER HEALTHCARE FACILITIES
// =========================================

function filterHealthcareFacilities() {

    return healthcareFacilities.filter(facility => {

        const matchesCategory =

            selectedCategory === "all" ||

            facility.category === selectedCategory;


        const searchValue = searchText.toLowerCase();

        const matchesSearch =

            facility.name.toLowerCase().includes(searchValue) ||

            facility.category.toLowerCase().includes(searchValue) ||

            facility.address.toLowerCase().includes(searchValue);


        return matchesCategory && matchesSearch;

    });

}


// =========================================
// 7. DISPLAY HEALTHCARE FACILITIES
// =========================================

function displayHealthcareFacilities() {

    if (!facilityList || !resultCount) {
        return;
    }

    const filteredFacilities = filterHealthcareFacilities();


    // Update result count
    resultCount.textContent = filteredFacilities.length;


    // Remove previous facility markers
    if (typeof clearFacilityMarkers === "function") {

        clearFacilityMarkers();

    }


    // No results message
    if (filteredFacilities.length === 0) {

        facilityList.innerHTML = `

            <div class="empty-state">

                <span>⌕</span>

                <p>No healthcare facilities found.</p>

                <small>Try another search or category.</small>

            </div>

        `;

        return;

    }


    // Display facility cards
    facilityList.innerHTML = filteredFacilities.map(facility => `

        <button
            type="button"
            class="facility-card"
            data-id="${facility.id}"
        >

            <div class="facility-card-icon ${facility.category}">

                ${categoryIcons[facility.category] || "✚"}

            </div>


            <div class="facility-card-info">

                <h4>
                    ${escapeHealthcareText(facility.name)}
                </h4>

                <p>
                    ${escapeHealthcareText(facility.address)}
                </p>

                <span class="facility-category">

                    ${escapeHealthcareText(facility.category.toUpperCase())}

                </span>

            </div>

            <span class="facility-arrow">→</span>

        </button>

    `).join("");


    // Add facilities to the Leaflet map
    filteredFacilities.forEach(facility => {

        if (typeof addFacilityMarker === "function") {

            addFacilityMarker(facility);

        }

    });


    // Enable facility card clicks
    activateFacilityCards();

}


// =========================================
// 8. FACILITY CARD CLICK FUNCTION
// =========================================

function activateFacilityCards() {

    const cards = document.querySelectorAll(".facility-card");

    cards.forEach(card => {

        card.addEventListener("click", () => {

            const facilityId = Number(card.dataset.id);

            const facility = healthcareFacilities.find(

                item => item.id === facilityId

            );

            if (!facility) {
                return;
            }


            // Zoom map to selected facility
            if (typeof map !== "undefined") {

                map.setView(

                    [
                        facility.latitude,
                        facility.longitude
                    ],

                    15

                );

            }

        });

    });

}


// =========================================
// 9. SEARCH FUNCTION
// =========================================

if (searchInput) {

    searchInput.addEventListener("input", event => {

        searchText = event.target.value.trim();

        displayHealthcareFacilities();

    });

}


// =========================================
// 10. CATEGORY FILTER FUNCTION
// =========================================

categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        // Get selected category
        selectedCategory = button.dataset.category;


        // Remove active class from all buttons
        categoryButtons.forEach(item => {

            item.classList.remove("active");

        });


        // Activate selected button
        button.classList.add("active");


        // Refresh facilities
        displayHealthcareFacilities();

    });

});


// =========================================
// 11. RESET SEARCH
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
// 12. INITIALIZE HEALTHCARE SYSTEM
// =========================================

displayHealthcareFacilities();


// =========================================
// 13. MAKE FUNCTIONS AVAILABLE GLOBALLY
// =========================================

window.healthcareFacilities = healthcareFacilities;

window.displayHealthcareFacilities = displayHealthcareFacilities;

window.resetHealthcareSearch = resetHealthcareSearch;


console.log("CareReach Healthcare System Loaded!");

console.log(
    "Total demonstration facilities:",
    healthcareFacilities.length
);
