
# ✦ Roamly AI
### Smart Local Travel Planner

Roamly is a web-based travel planning application designed to help users discover destinations, generate personalized travel itineraries, visualize destination locations and estimate travel expenses.

The project aims to simplify travel planning through an intuitive interface and a smart recommendation engine.

---

## 🌍 Project Overview

Planning a trip often involves searching for destinations, organizing activities, estimating expenses and deciding where to visit.

Roamly brings these tasks together in one application.

Users can enter their travel preferences and receive a suggested destination, a day-by-day itinerary and an estimated budget.

## ✨ Features

- **Smart Destination Discovery:** Recommends destinations according to selected interests.
- **Personalized Travel Planning:** Accepts travel preferences, budget and trip duration.
- **Itinerary Generator:** Creates a day-by-day activity schedule.
- **Budget Calculator:** Estimates transportation, accommodation, food and activity expenses.
- **Interactive Map:** Displays the recommended destination using Leaflet and OpenStreetMap.
- **Google Maps Directions:** Provides a link to view directions.
- **Saved Trips:** Stores travel plans in browser local storage.
- **Downloadable Itinerary:** Allows users to download their travel plan.
- **Responsive Interface:** Supports desktop and mobile screens.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Website design and responsive layout |
| JavaScript | Frontend functionality |
| Python | Backend application logic |
| Flask | Web server and REST API |
| Leaflet | Interactive maps |
| OpenStreetMap | Map tiles |
| Local Storage | Saving travel plans |

## 📁 Project Structure

```text
Smart-Local-Travel-Planner/
│
├── app.py
├── requirements.txt
├── .gitignore
├── README.md
│
├── templates/
│   └── index.html
│
├── static/
│   ├── style.css
│   └── script.js
│
├── documentation/
│
└── venv/
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project directory

```bash
cd Smart-Local-Travel-Planner
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

### 4. Activate the environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Start the application

```bash
python app.py
```

### 7. Open the website

Visit:

https://roamly-ai-travel-planner.onrender.com/#

## 🔌 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/` | GET | Loads the website |
| `/api/health` | GET | Checks server status |
| `/api/destinations` | GET | Returns available destinations |
| `/api/plan` | POST | Generates a travel plan |

### Example API Request

```json
{
  "origin": "Siliguri",
  "budget": 5000,
  "days": 3,
  "travelers": 2,
  "interests": ["mountains", "nature"]
}
```

## 🧠 Recommendation Engine

The current version uses a rule-based recommendation engine.

It compares user-selected interests with destination categories, considers estimated expenses and prioritizes suitable destinations.

The application currently uses a curated destination dataset.

An actual Large Language Model (LLM) integration is planned as a future enhancement. The current version does not require an external AI API key.

## ⚠️ Important Notes

- Travel costs are illustrative estimates, not live prices.
- Transportation costs are placeholder allowances.
- Destination availability, opening hours and booking information are not retrieved live.
- Interactive maps and external images require an internet connection.
- Saved trips are stored locally in the user's browser.

## 🚀 Future Enhancements

- Integration with an actual LLM API.
- Live weather information.
- More destination recommendations.
- Real-time transport and accommodation pricing.
- Improved route and distance calculations.
- User authentication and cloud-based trip storage.
- PDF itinerary generation.

## 🎓 Project Purpose

Developed as part of the **From Prompt to Product** event.

The project demonstrates how AI-assisted development and prompt engineering can help transform an idea into a functional software product.

---

**Roamly | Discover More. Worry Less. Travel Freely.**
