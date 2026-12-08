
from flask import Flask, render_template, request, jsonify
from math import ceil

app = Flask(__name__)

# ==========================================
# ROAMLY AI
# SMART LOCAL TRAVEL PLANNER
# Backend application
# ==========================================


# ==========================================
# 1. DESTINATION DATABASE
# ==========================================

DESTINATIONS = [

    {
        "name": "Darjeeling",
        "region": "West Bengal",
        "type": ["mountains", "nature", "adventure"],
        "description": "Explore beautiful tea gardens, Himalayan views and charming mountain streets.",
        "daily_cost": 1400,
        "rating": 4.8,
        "lat": 27.0410,
        "lng": 88.2663,
        "activities": [
            "Visit Tiger Hill",
            "Explore Batasia Loop",
            "Visit Darjeeling Tea Gardens",
            "Explore Mall Road"
        ]
    },

    {
        "name": "Kalimpong",
        "region": "West Bengal",
        "type": ["mountains", "nature", "culture"],
        "description": "Discover peaceful hill landscapes, monasteries and beautiful viewpoints.",
        "daily_cost": 1200,
        "rating": 4.7,
        "lat": 27.0667,
        "lng": 88.4667,
        "activities": [
            "Visit Deolo Hill",
            "Explore local monasteries",
            "Visit Cactus Nursery",
            "Explore local markets"
        ]
    },

    {
        "name": "Mirik",
        "region": "West Bengal",
        "type": ["nature", "relaxation", "romantic"],
        "description": "Enjoy a peaceful lakeside experience surrounded by forests and tea gardens.",
        "daily_cost": 1000,
        "rating": 4.6,
        "lat": 26.8886,
        "lng": 88.1870,
        "activities": [
            "Visit Sumendu Lake",
            "Explore tea gardens",
            "Enjoy boating",
            "Visit Bokar Monastery"
        ]
    },

    {
        "name": "Gangtok",
        "region": "Sikkim",
        "type": ["mountains", "adventure", "culture"],
        "description": "Experience mountain scenery, monasteries and vibrant Himalayan city life.",
        "daily_cost": 1800,
        "rating": 4.9,
        "lat": 27.3389,
        "lng": 88.6065,
        "activities": [
            "Explore MG Marg",
            "Visit Rumtek Monastery",
            "Visit Tashi View Point",
            "Explore local markets"
        ]
    },

    {
        "name": "Lava",
        "region": "West Bengal",
        "type": ["nature", "adventure", "mountains"],
        "description": "A beautiful mountain destination surrounded by forests and misty landscapes.",
        "daily_cost": 1100,
        "rating": 4.7,
        "lat": 27.0928,
        "lng": 88.6667,
        "activities": [
            "Visit Lava Monastery",
            "Explore Neora Valley surroundings",
            "Enjoy forest walks",
            "Visit local viewpoints"
        ]
    },

    {
        "name": "Kurseong",
        "region": "West Bengal",
        "type": ["nature", "relaxation", "mountains"],
        "description": "Explore peaceful hills, heritage railway views and beautiful tea estates.",
        "daily_cost": 900,
        "rating": 4.5,
        "lat": 26.8820,
        "lng": 88.2770,
        "activities": [
            "Visit Eagle's Crag",
            "Explore tea estates",
            "Visit local churches",
            "Enjoy mountain views"
        ]
    }

]


# ==========================================
# 2. ALLOWED TRAVEL INTERESTS
# ==========================================

ALLOWED_INTERESTS = {
    "mountains",
    "nature",
    "adventure",
    "culture",
    "relaxation",
    "romantic"
}


# ==========================================
# 3. BUDGET CALCULATOR
# ==========================================

def calculate_budget(destination, days, travelers):

    daily_cost = destination["daily_cost"]

    # Approximate travel allowance per traveller.
    # This is a placeholder, not a live transport quote.

    transport = 500 * travelers

    accommodation = round(
        daily_cost * 0.40 * days * travelers
    )

    food = round(
        daily_cost * 0.30 * days * travelers
    )

    activities = round(
        daily_cost * 0.20 * days * travelers
    )

    miscellaneous = round(
        daily_cost * 0.10 * days * travelers
    )

    total = (
        transport
        + accommodation
        + food
        + activities
        + miscellaneous
    )

    return {
        "transport": transport,
        "accommodation": accommodation,
        "food": food,
        "activities": activities,
        "miscellaneous": miscellaneous,
        "total": total
    }


# ==========================================
# 4. DESTINATION RECOMMENDATION ENGINE
# ==========================================

def recommend_destination(interests, budget, days, travelers):

    matching_destinations = []

    for destination in DESTINATIONS:

        # Compare user interests with destination categories.

        matching_interests = (
            set(interests) & set(destination["type"])
        )

        preference_score = len(matching_interests)

        if preference_score == 0:
            continue

        # Estimate destination expenses.

        estimated_budget = calculate_budget(
            destination,
            days,
            travelers
        )

        within_budget = (
            estimated_budget["total"] <= budget
        )

        matching_destinations.append({
            "destination": destination,
            "score": preference_score,
            "within_budget": within_budget,
            "estimated_cost": estimated_budget["total"]
        })

    # Fallback if no destination matches the interests.

    if not matching_destinations:

        for destination in DESTINATIONS:

            estimated_budget = calculate_budget(
                destination,
                days,
                travelers
            )

            matching_destinations.append({
                "destination": destination,
                "score": 0,
                "within_budget": (
                    estimated_budget["total"] <= budget
                ),
                "estimated_cost": estimated_budget["total"]
            })

    # Prioritize destinations within budget,
    # then interest matches, then rating.

    matching_destinations.sort(
        key=lambda item: (
            item["within_budget"],
            item["score"],
            item["destination"]["rating"]
        ),
        reverse=True
    )

    return matching_destinations[0]["destination"]


# ==========================================
# 5. ITINERARY GENERATOR
# ==========================================

def generate_itinerary(destination, days):

    activities = destination["activities"]

    itinerary = []

    for day in range(days):

        first_activity = activities[
            (day * 2) % len(activities)
        ]

        second_activity = activities[
            (day * 2 + 1) % len(activities)
        ]

        itinerary.append({

            "day": day + 1,

            "title": (
                f"Day {day + 1} - Explore "
                f"{destination['name']}"
            ),

            "activities": [
                first_activity,
                second_activity
            ]

        })

    return itinerary


# ==========================================
# 6. HOME PAGE
# ==========================================

@app.route("/")
def home():

    return render_template("index.html")


# ==========================================
# 7. SERVER HEALTH CHECK
# ==========================================

@app.route("/api/health", methods=["GET"])
def health_check():

    return jsonify({

        "status": "online",

        "application": "Roamly AI",

        "message": "Travel planning server is running."

    })


# ==========================================
# 8. DESTINATION API
# ==========================================

@app.route("/api/destinations", methods=["GET"])
def get_destinations():

    public_destinations = []

    for destination in DESTINATIONS:

        public_destinations.append({

            "name": destination["name"],

            "region": destination["region"],

            "description": destination["description"],

            "rating": destination["rating"],

            "daily_cost": destination["daily_cost"],

            "lat": destination["lat"],

            "lng": destination["lng"],

            "type": destination["type"]

        })

    return jsonify({

        "success": True,

        "count": len(public_destinations),

        "destinations": public_destinations

    })


# ==========================================
# 9. MAIN TRAVEL PLANNING API
# ==========================================

@app.route("/api/plan", methods=["POST"])
def generate_plan():

    try:

        data = request.get_json(silent=True)

        if not isinstance(data, dict):

            return jsonify({
                "success": False,
                "error": "Invalid request. Expected JSON data."
            }), 400

        # ----------------------------------
        # Extract user preferences
        # ----------------------------------

        origin = data.get("origin", "Siliguri")

        if not isinstance(origin, str) or not origin.strip():

            return jsonify({
                "success": False,
                "error": "Please enter a valid starting location."
            }), 400

        origin = origin.strip()[:100]

        budget = data.get("budget", 5000)

        days = data.get("days", 3)

        travelers = data.get("travelers", 1)

        interests = data.get("interests", ["nature"])

        # ----------------------------------
        # Validate numeric inputs
        # ----------------------------------

        if isinstance(budget, bool) or not isinstance(budget, int):

            return jsonify({
                "success": False,
                "error": "Budget must be a valid whole number."
            }), 400

        if isinstance(days, bool) or not isinstance(days, int):

            return jsonify({
                "success": False,
                "error": "Travel duration must be a valid number."
            }), 400

        if isinstance(travelers, bool) or not isinstance(travelers, int):

            return jsonify({
                "success": False,
                "error": "Number of travellers must be a valid number."
            }), 400

        if not 500 <= budget <= 500000:

            return jsonify({
                "success": False,
                "error": "Budget must be between ₹500 and ₹5,00,000."
            }), 400

        if not 1 <= days <= 7:

            return jsonify({
                "success": False,
                "error": "Travel duration must be between 1 and 7 days."
            }), 400

        if not 1 <= travelers <= 20:

            return jsonify({
                "success": False,
                "error": "Traveller count must be between 1 and 20."
            }), 400

        # ----------------------------------
        # Validate travel interests
        # ----------------------------------

        if not isinstance(interests, list) or not all(
            isinstance(item, str) for item in interests
        ):

            return jsonify({
                "success": False,
                "error": "Invalid travel interests."
            }), 400

        interests = [
            item.lower()
            for item in interests
            if item.lower() in ALLOWED_INTERESTS
        ]

        if not interests:

            return jsonify({
                "success": False,
                "error": "Please select at least one valid travel interest."
            }), 400

        # ----------------------------------
        # Find suitable destination
        # ----------------------------------

        selected_destination = recommend_destination(
            interests,
            budget,
            days,
            travelers
        )

        # ----------------------------------
        # Calculate estimated expenses
        # ----------------------------------

        expenses = calculate_budget(
            selected_destination,
            days,
            travelers
        )

        remaining_budget = budget - expenses["total"]

        # ----------------------------------
        # Generate itinerary
        # ----------------------------------

        itinerary = generate_itinerary(
            selected_destination,
            days
        )

        # ----------------------------------
        # Final response
        # ----------------------------------

        response = {

            "success": True,

            "mode": "Smart Planner (rule-based)",

            "origin": origin,

            "destination": selected_destination,

            "days": days,

            "travelers": travelers,

            "itinerary": itinerary,

            "budget": {

                **expenses,

                "user_budget": budget,

                "remaining": remaining_budget,

                "within_budget": (
                    expenses["total"] <= budget
                )

            }

        }

        return jsonify(response), 200

    except Exception as error:

        app.logger.exception(
            "An error occurred while generating a travel plan."
        )

        return jsonify({

            "success": False,

            "error": "Something went wrong while generating your travel plan."

        }), 500


# ==========================================
# 10. ERROR HANDLING
# ==========================================

@app.errorhandler(404)
def page_not_found(error):

    return jsonify({

        "success": False,

        "error": "Requested resource not found."

    }), 404


# ==========================================
# 11. START APPLICATION
# ==========================================

if __name__ == "__main__":

    print("\n" + "=" * 45)

    print("          ROAMLY AI")

    print("    SMART LOCAL TRAVEL PLANNER")

    print("=" * 45)

    print("\nServer starting...")

    print("Open: http://127.0.0.1:5000")

    print("\n" + "=" * 45)

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
