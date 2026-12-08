
/* ==========================================
   ROAMLY AI - SMART LOCAL TRAVEL PLANNER
   Main JavaScript
========================================== */

"use strict";


// ==========================================
// 1. APPLICATION STATE
// ==========================================

const currentState = {
    plan: null,
    map: null,
    marker: null
};


// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

const getElement = (id) => document.getElementById(id);


function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(Number(amount) || 0);
}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


function showError(message) {
    const errorElement = getElement("errorMessage");

    errorElement.textContent = message;
    errorElement.classList.remove("hidden");

    errorElement.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


function hideError() {
    getElement("errorMessage").classList.add("hidden");
}


function setLoading(isLoading) {
    const button = getElement("generateBtn");
    const loading = getElement("loadingSection");

    button.disabled = isLoading;
    button.innerHTML = isLoading
        ? "<span>✦</span> Creating your journey..."
        : '<span>✦</span> Generate my travel plan <span class="button-arrow">↗</span>';

    loading.classList.toggle("hidden", !isLoading);

    if (isLoading) {
        getElement("resultsSection").classList.add("hidden");

        loading.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
}


// ==========================================
// 3. DESTINATION IMAGES
// ==========================================

function getDestinationImage(name) {

    const images = {
        "Darjeeling":
            "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1000",

        "Kalimpong":
            "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1000",

        "Mirik":
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1000",

        "Gangtok":
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000",

        "Lava":
            "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000",

        "Kurseong":
            "https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1000"
    };

    return images[name] ||
        "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000";
}


// ==========================================
// 4. MOBILE NAVIGATION
// ==========================================

function initializeNavigation() {

    const menuButton = getElement("mobileMenu");
    const navLinks = document.querySelector(".nav-links");

    if (!menuButton || !navLinks) return;

    menuButton.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("open");

        menuButton.textContent = isOpen ? "✕" : "☰";
        menuButton.setAttribute("aria-expanded", String(isOpen));

    });

    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("open");
            menuButton.textContent = "☰";
            menuButton.setAttribute("aria-expanded", "false");

        });

    });
}


// ==========================================
// 5. INITIALIZE TRAVEL PLANNER
// ==========================================

function initializePlanner() {

    const form = getElement("travelForm");

    form.addEventListener("submit", handleTravelSubmission);

    getElement("newPlanBtn").addEventListener("click", () => {

        currentState.plan = null;

        getElement("resultsSection").classList.add("hidden");

        getElement("planner").scrollIntoView({
            behavior: "smooth"
        });

    });

    getElement("saveTripBtn").addEventListener("click", saveCurrentTrip);

    getElement("downloadTripBtn").addEventListener(
        "click",
        downloadCurrentTrip
    );
}


// ==========================================
// 6. GET USER PREFERENCES
// ==========================================

function collectTravelPreferences() {

    const interests = Array.from(
        document.querySelectorAll(
            'input[name="interests"]:checked'
        )
    ).map(input => input.value);

    return {
        origin: getElement("origin").value.trim(),

        budget: Number(getElement("budget").value),

        days: Number(getElement("days").value),

        travelers: Number(getElement("travelers").value),

        interests: interests
    };
}


// ==========================================
// 7. SUBMIT TRAVEL REQUEST
// ==========================================

async function handleTravelSubmission(event) {

    event.preventDefault();

    hideError();

    const preferences = collectTravelPreferences();

    // Validate travel preferences

    if (!preferences.origin) {
        showError("Please enter your starting location.");
        return;
    }

    if (
        !Number.isFinite(preferences.budget) ||
        preferences.budget < 500 ||
        preferences.budget > 500000
    ) {
        showError("Enter a valid budget between ₹500 and ₹5,00,000.");
        return;
    }

    if (
        !Number.isInteger(preferences.days) ||
        preferences.days < 1 ||
        preferences.days > 7
    ) {
        showError("Travel duration must be between 1 and 7 days.");
        return;
    }

    if (
        !Number.isInteger(preferences.travelers) ||
        preferences.travelers < 1 ||
        preferences.travelers > 20
    ) {
        showError("Number of travellers must be between 1 and 20.");
        return;
    }

    if (preferences.interests.length === 0) {
        showError("Please select at least one travel interest.");
        return;
    }

    setLoading(true);

    try {

        // Send preferences to Python backend

        const response = await fetch("/api/plan", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(preferences)

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to generate your trip.");
        }

        if (!data.success || !data.destination || !data.budget) {
            throw new Error("The server returned an invalid travel plan.");
        }

        currentState.plan = data;

        displayTravelResults(data);

    } catch (error) {

        console.error("Travel planning error:", error);

        showError(
            error.message.includes("Failed to fetch")
                ? "Cannot connect to the server. Make sure Flask is running."
                : error.message
        );

    } finally {

        setLoading(false);

    }
}


// ==========================================
// 8. DISPLAY TRAVEL RESULTS
// ==========================================

function displayTravelResults(data) {

    const destination = data.destination;
    const budget = data.budget;

    const results = getElement("resultsSection");

    results.classList.remove("hidden");


    // Destination information

    getElement("resultDestination").textContent = destination.name;

    getElement("resultRegion").textContent =
        "📍 " + destination.region;

    getElement("resultDescription").textContent =
        destination.description;

    getElement("resultRating").textContent = destination.rating;

    getElement("resultDays").textContent = data.days;

    getElement("resultTravelers").textContent = data.travelers;


    // Destination image

    const destinationImage = getElement("resultImage");

    destinationImage.src = getDestinationImage(destination.name);
    destinationImage.alt = destination.name + " travel destination";


    // Budget information

    getElement("totalBudget").textContent =
        formatCurrency(budget.total);

    getElement("userBudget").textContent =
        "Budget: " + formatCurrency(budget.user_budget);

    getElement("transportCost").textContent =
        formatCurrency(budget.transport);

    getElement("accommodationCost").textContent =
        formatCurrency(budget.accommodation);

    getElement("foodCost").textContent =
        formatCurrency(budget.food);

    getElement("activityCost").textContent =
        formatCurrency(budget.activities);

    getElement("miscCost").textContent =
        formatCurrency(budget.miscellaneous);

    getElement("breakdownTotal").textContent =
        formatCurrency(budget.total);


    // Budget status and progress

    const budgetStatus = getElement("budgetStatus");

    if (budget.within_budget) {

        budgetStatus.textContent =
            formatCurrency(budget.remaining) +
            " remaining in your budget.";

    } else {

        budgetStatus.textContent =
            formatCurrency(Math.abs(budget.remaining)) +
            " above your selected budget.";

    }

    const percentage = Math.min(
        100,
        (budget.total / budget.user_budget) * 100
    );

    getElement("budgetProgressBar").style.width =
        percentage + "%";


    // Generate itinerary

    displayItinerary(data.itinerary, destination.name);


    // Display map

    displayDestinationMap(
        destination,
        data.origin
    );


    // Update save button

    updateSaveButton();


    // Scroll to results

    setTimeout(() => {

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }, 150);

}


// ==========================================
// 9. GENERATE ITINERARY
// ==========================================

function displayItinerary(itinerary, destinationName) {

    const container = getElement("itineraryContainer");

    if (!Array.isArray(itinerary) || itinerary.length === 0) {
        container.textContent = "No itinerary is available.";
        return;
    }

    container.innerHTML = itinerary.map(day => {

        const activities = Array.isArray(day.activities)
            ? day.activities
            : [];

        return `

            <article class="itinerary-card">

                <div class="itinerary-day">

                    <span>DAY</span>

                    <span>${escapeHTML(day.day)}</span>

                </div>

                <div class="itinerary-details">

                    <h4>${escapeHTML(day.title || `Explore ${destinationName}`)}</h4>

                    <div class="itinerary-activities">

                        ${activities.map(activity => `

                            <span class="activity-item">
                                ✦ ${escapeHTML(activity)}
                            </span>

                        `).join("")}

                    </div>

                </div>

            </article>

        `;

    }).join("");

}


// ==========================================
// 10. INTERACTIVE MAP
// ==========================================

function displayDestinationMap(destination, origin) {

    const mapContainer = getElement("travelMap");

    const mapCaption = document.querySelector(".map-caption");

    getElement("mapLocation").textContent =
        destination.name + ", " + destination.region;


    // Google Maps directions link

    const directionsURL =
        "https://www.google.com/maps/dir/?api=1" +
        "&origin=" + encodeURIComponent(origin) +
        "&destination=" + encodeURIComponent(destination.name + ", " + destination.region) +
        "&travelmode=driving";

    const existingLink = mapCaption.querySelector(".directions-link");

    if (existingLink) {
        existingLink.remove();
    }

    const directionsLink = document.createElement("a");

    directionsLink.className = "directions-link";
    directionsLink.href = directionsURL;
    directionsLink.target = "_blank";
    directionsLink.rel = "noopener noreferrer";
    directionsLink.textContent = "Open directions ↗";

    directionsLink.style.marginLeft = "auto";
    directionsLink.style.color = "#174c3b";
    directionsLink.style.fontSize = "11px";
    directionsLink.style.fontWeight = "700";

    mapCaption.appendChild(directionsLink);


    // Check Leaflet availability

    if (typeof L === "undefined") {

        mapContainer.innerHTML = `
            <div style="
                display:grid;
                place-items:center;
                height:100%;
                padding:20px;
                text-align:center;
                color:#174c3b;
            ">
                <div>
                    <h3>📍 ${escapeHTML(destination.name)}</h3>
                    <p>Map library unavailable. Use Open directions above.</p>
                </div>
            </div>
        `;

        return;
    }


    const latitude = Number(destination.lat);
    const longitude = Number(destination.lng);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
    ) {
        mapContainer.textContent = "Location coordinates unavailable.";
        return;
    }


    // Create map once

    if (!currentState.map) {

        currentState.map = L.map("travelMap").setView(
            [latitude, longitude],
            11
        );

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,

                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }
        ).addTo(currentState.map);

    } else {

        currentState.map.setView(
            [latitude, longitude],
            11
        );

    }


    // Remove previous marker

    if (currentState.marker) {

        currentState.map.removeLayer(currentState.marker);

    }


    // Add destination marker

    currentState.marker = L.marker([
        latitude,
        longitude
    ]).addTo(currentState.map);

    currentState.marker.bindPopup(
        "<strong>" + escapeHTML(destination.name) + "</strong><br>" +
        escapeHTML(destination.region)
    ).openPopup();


    // Fix map rendering after revealing hidden section

    setTimeout(() => {

        currentState.map.invalidateSize();

    }, 300);

}


// ==========================================
// 11. SAVED TRIPS - LOCAL STORAGE
// ==========================================

function getSavedTrips() {

    try {

        const saved = localStorage.getItem("roamly_saved_trips");

        if (!saved) {
            return [];
        }

        const parsed = JSON.parse(saved);

        return Array.isArray(parsed) ? parsed : [];

    } catch (error) {

        console.error("Could not read saved trips:", error);

        return [];

    }

}


function storeSavedTrips(trips) {

    try {

        localStorage.setItem(
            "roamly_saved_trips",
            JSON.stringify(trips)
        );

        return true;

    } catch (error) {

        console.error("Could not save trips:", error);

        showError(
            "Unable to save your trip. Your browser storage may be full or unavailable."
        );

        return false;

    }

}


// ==========================================
// 12. SAVE CURRENT TRIP
// ==========================================

function saveCurrentTrip() {

    const plan = currentState.plan;

    if (!plan) {
        showError("Generate a travel plan before saving it.");
        return;
    }

    const trips = getSavedTrips();

    const alreadySaved = trips.some(trip =>

        trip.plan.destination.name === plan.destination.name &&
        trip.plan.origin === plan.origin &&
        trip.plan.days === plan.days &&
        trip.plan.budget.user_budget === plan.budget.user_budget &&
        trip.plan.travelers === plan.travelers

    );

    if (alreadySaved) {

        showError("This travel plan is already saved.");
        return;

    }

    const newTrip = {

        id: String(Date.now()),

        savedAt: new Date().toISOString(),

        plan: plan

    };

    trips.unshift(newTrip);

    if (!storeSavedTrips(trips)) {
        return;
    }

    renderSavedTrips();

    updateSaveButton();

    hideError();

}


function updateSaveButton() {

    const button = getElement("saveTripBtn");

    if (!currentState.plan) return;

    const trips = getSavedTrips();

    const plan = currentState.plan;

    const alreadySaved = trips.some(trip =>

        trip.plan.destination.name === plan.destination.name &&
        trip.plan.origin === plan.origin &&
        trip.plan.days === plan.days &&
        trip.plan.budget.user_budget === plan.budget.user_budget &&
        trip.plan.travelers === plan.travelers

    );

    button.textContent = alreadySaved
        ? "✓ Trip saved"
        : "♡ Save this trip";

}


// ==========================================
// 13. DISPLAY SAVED TRIPS
// ==========================================

function renderSavedTrips() {

    const container = getElement("savedTripsContainer");

    const trips = getSavedTrips();

    if (trips.length === 0) {

        container.innerHTML = `

            <div class="empty-saved-state">

                <span>♡</span>

                <h3>No saved journeys yet</h3>

                <p>Your saved travel plans will appear here.</p>

                <a href="#planner">Plan your first trip ↗</a>

            </div>

        `;

        return;

    }


    container.innerHTML = trips.map(trip => {

        const plan = trip.plan;
        const destination = plan.destination;

        return `

            <article class="saved-trip-card">

                <img
                    src="${escapeHTML(getDestinationImage(destination.name))}"
                    alt="${escapeHTML(destination.name)}"
                >

                <div class="saved-trip-content">

                    <h4>${escapeHTML(destination.name)}</h4>

                    <p>
                        ${escapeHTML(plan.days)} days ·
                        ${escapeHTML(plan.travelers)} travellers
                    </p>

                    <p>
                        ${formatCurrency(plan.budget.total)}
                    </p>

                    <div class="saved-trip-actions">

                        <button
                            type="button"
                            data-action="view"
                            data-id="${escapeHTML(trip.id)}"
                        >
                            View trip
                        </button>

                        <button
                            type="button"
                            class="delete-trip"
                            data-action="delete"
                            data-id="${escapeHTML(trip.id)}"
                        >
                            Delete
                        </button>

                    </div>

                </div>

            </article>

        `;

    }).join("");

}


// ==========================================
// 14. VIEW AND DELETE SAVED TRIPS
// ==========================================

function initializeSavedTrips() {

    renderSavedTrips();

    const container = getElement("savedTripsContainer");

    container.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const tripId = button.dataset.id;

        const action = button.dataset.action;

        const trips = getSavedTrips();

        const selectedTrip = trips.find(
            trip => trip.id === tripId
        );


        if (action === "view" && selectedTrip) {

            currentState.plan = selectedTrip.plan;

            displayTravelResults(selectedTrip.plan);

        }


        if (action === "delete") {

            const updatedTrips = trips.filter(
                trip => trip.id !== tripId
            );

            if (!storeSavedTrips(updatedTrips)) {
                return;
            }

            renderSavedTrips();

            updateSaveButton();

        }

    });

}


// ==========================================
// 15. DOWNLOAD ITINERARY
// ==========================================

function downloadCurrentTrip() {

    const plan = currentState.plan;

    if (!plan) {
        showError("Please generate a travel plan first.");
        return;
    }

    const destination = plan.destination;
    const budget = plan.budget;

    let content = "";

    content += "====================================\n";
    content += "           ROAMLY AI\n";
    content += "       YOUR TRAVEL ITINERARY\n";
    content += "====================================\n\n";

    content += "DESTINATION: " + destination.name + "\n";
    content += "REGION: " + destination.region + "\n";
    content += "STARTING LOCATION: " + plan.origin + "\n";
    content += "DURATION: " + plan.days + " days\n";
    content += "TRAVELLERS: " + plan.travelers + "\n\n";

    content += "------------------------------------\n";
    content += "          TRAVEL ITINERARY\n";
    content += "------------------------------------\n\n";


    plan.itinerary.forEach(day => {

        content += day.title + "\n";

        day.activities.forEach((activity, index) => {

            content += "  " + (index + 1) + ". " + activity + "\n";

        });

        content += "\n";

    });


    content += "------------------------------------\n";
    content += "         BUDGET BREAKDOWN\n";
    content += "------------------------------------\n\n";

    content += "Transportation: " +
        formatCurrency(budget.transport) + "\n";

    content += "Accommodation: " +
        formatCurrency(budget.accommodation) + "\n";

    content += "Food: " +
        formatCurrency(budget.food) + "\n";

    content += "Activities: " +
        formatCurrency(budget.activities) + "\n";

    content += "Miscellaneous: " +
        formatCurrency(budget.miscellaneous) + "\n";

    content += "\nTOTAL ESTIMATED COST: " +
        formatCurrency(budget.total) + "\n";

    content += "YOUR BUDGET: " +
        formatCurrency(budget.user_budget) + "\n";

    content += "\n------------------------------------\n";

    content += "Note: All costs are estimates and may vary.\n";

    content += "Generated by Roamly AI.\n";


    // Generate downloadable file

    const blob = new Blob(
        [content],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");

    downloadLink.href = url;

    downloadLink.download =
        "Roamly-" + destination.name.replace(/\s+/g, "-") + "-Itinerary.txt";

    document.body.appendChild(downloadLink);

    downloadLink.click();

    downloadLink.remove();

    URL.revokeObjectURL(url);

}


// ==========================================
// 16. APPLICATION INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    initializeNavigation();

    initializePlanner();

    initializeSavedTrips();

    console.log(
        "%c ROAMLY AI ",
        "background:#174c3b;color:white;padding:8px;font-weight:bold;"
    );

    console.log("Smart Local Travel Planner initialized.");

});
