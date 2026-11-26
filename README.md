# SAFAR (सफ़र) — Commercial-Grade Road Travel Companion

> **The journey is yours.**  
> *Some roads take you places. Others change you.*  
> **Plan. Explore. Connect. Solve. Protect. Remember.**

---

## 1. Product Summary
**Safar** is an intelligent road travel planning, vehicle assistance, emergency safety, adventure discovery, and traveller connectivity ecosystem. Designed with authentic Indian road-trip culture, it optimizes travel routes, transparently calculates true journey costs (fuel, tolls, food, stays), guides beginner-friendly roadside mechanical breakdowns (Safar Doctor), simulates sensor-based emergency detection and SOS dispatch (Safar Guardian), coordinates community group rides (Safar Tribe), tracks personal fleet maintenance (Safar Garage), and preserves travel memories (Safar Passport).

---

## 2. Production Technology Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, Dexie.js (IndexedDB offline database), Vite, Progressive Web App (PWA) with Service Worker (`sw.js`).
- **Backend**: Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, WebSockets, PyJWT, Bcrypt.
- **Database**: PostgreSQL with PostGIS in production, SQLite zero-config local development database.
- **Design System**: Forest Black (`#18251D`), Terracotta (`#BC6039`), Sandstone (`#D6C4A5`), Warm Ivory (`#F5F0E6`), Mountain Slate (`#46545C`), Expedition Olive (`#697653`). Red (`#DC2626`) reserved strictly for emergency warnings.
- **Multilingual Support**: English, Hindi (हिन्दी), Marathi (मराठी).

---

## 3. Key Implemented Modules
1. **Safar Plan — Intelligent Route & Cost Engine**:
   - Compares 4 alternative route profiles: **Fastest Highway**, **Scenic Mountain Bypass**, **Cost-Optimized Cruiser (Toll-avoiding)**, and **Highway Guardian Corridor (Roadside Support Priority)**.
   - Transparent cost optimization with detailed explanations.
   - Conversational travel planning via structured natural language extraction.
   - Interactive SVG/Canvas route geometry map rendering Indian terrain contours.
   - Fuel Desert Alerts and daylight fatigue management rest schedules.
2. **Safar Fuel — Vehicle Database**:
   - Pre-loaded Indian motorcycle and car fleet (Himalayan 450, Classic 350, KTM 390 Adventure, Swift, Nexon EV, Scorpio-N).
   - Real-world mileage calculations with regional fuel price variations.
3. **Safar Assist — Highway Corridor Intelligence**:
   - Discovery of mechanics, puncture shops, 24x7 fuel pumps, EV fast chargers, towing recovery, and family-friendly dhabas.
   - Clean washroom and vegetarian food filters.
   - Distance from active route and click-to-call actions.
4. **Safar Doctor — Offline Vehicle Assistant (Flagship)**:
   - Natural language breakdown troubleshooting ("My bike chain has come off", "My car is not starting", "Engine is overheating").
   - Safety Triage Engine: **GREEN** (Safe DIY), **AMBER** (Caution / Temp Fix), **RED** (Stop Driving Immediately).
   - Critical Safety Rules: **NEVER open hot radiator cap**.
   - Interactive "Guide Me" mode with Step-by-Step actions, Next, Repeat, Done, and Voice Narration.
   - Camera / Photograph inspection simulation for component alignment verification.
5. **Safar Guardian — Emergency Safety System**:
   - Immediate manual SOS dispatch with exact GPS coordinates (21.3650, 77.3820), vehicle specifications, and medical notes (Blood Group B+, Penicillin allergy).
   - Sensor-based accident simulation (4.5g impact, deceleration > 40 km/h/s, tilt > 75°) with a 30-second audible/visual countdown and user confirmation safe-cancellation.
   - Trusted emergency contacts priority queue.
   - Time-limited Ride Guardian live tracking link generation.
   - Reference to India's unified 112 emergency standard.
6. **Safar Tribe — Community & Matchmaking**:
   - Community ride discovery (e.g. "Sunday Ghats Ride: Amravati to Chikhaldara").
   - Explainable rider compatibility algorithm (pace, vehicle, interests alignment).
   - Real-time ride group discussion chat.
   - Host new community rides.
7. **Safar Garage**:
   - Multi-vehicle management, odometer tracking, observed mileage, and insurance/PUC expiry alerts.
8. **Safar Wallet**:
   - Planned budget vs actual expenditure tracking.
   - Fuel, food, toll, and repair categories.
   - Group expense splitting with settled status.
   - One-click CSV export.
9. **Safar Passport & Road Stories**:
   - Digital expedition stamps (Chikhaldara Ghats, Malshej Ghat).
   - Personal adventure journal timeline.
   - Editorial long-form road stories.
10. **Safar Partner Portal & Admin**:
    - Highway business verification queues, regional fuel feeds, and system health monitors.
11. **PWA Offline Architecture**:
    - Service Worker (`sw.js`) caching static shell assets.
    - Dexie.js IndexedDB storing offline journeys, repair guides, and emergency logs.

---

## 4. Local Quick Start Commands

### Prerequisites
- Python 3.12+ (or staged `.tools\python\`)
- Node.js 20+ (or staged `.tools\node\`)

### 1. Launch FastAPI Backend
```powershell
# From the repository root:
$env:PYTHONPATH = "$PWD\services\api"
& "$PWD\.venv\Scripts\uvicorn.exe" app.main:app --host 0.0.0.0 --port 8000 --reload
```
Backend API will be accessible at: `http://localhost:8000`  
Interactive Swagger OpenAPI Docs: `http://localhost:8000/docs`

### 2. Launch React Frontend
```powershell
$env:PATH = "$PWD\.tools\node;" + $env:PATH
Set-Location "$PWD\apps\web"
& "$PWD\..\.tools\node\npm.cmd" run dev
```
Frontend Web Application will be accessible at: `http://localhost:3000`

---

## 5. Automated Test Suite Execution
Execute all 22 end-to-end integration tests:
```powershell
$env:PYTHONPATH = "$PWD\services\api"
& "$PWD\.venv\Scripts\pytest.exe" "$PWD\tests\api" -v
```
All 22 test suites cover authentication, route cost optimization, natural language planning, Safar Doctor triage, photo analysis, emergency accident simulation and false-alarm cancellation, community rides, and expense CSV export.

---

## 6. Production Docker Deployment
```bash
docker compose up -d --build
```
This deploys:
- `db`: PostgreSQL 16 + PostGIS on port 5432
- `backend`: FastAPI Python 3.12 container on port 8000
- `frontend`: High-performance Nginx Alpine container serving optimized React PWA build on port 3000

---

## 7. Demo Accounts & Credentials
- **Traveller Account**: `traveller@safar.in` / `safar2026` (Arjun Roy, Himalayan 450 rider)
- **Admin Account**: `admin@safar.in` / `admin2026`
- **Partner Mechanic**: `mechanic@safar.in` / `mechanic2026` (Rajesh Sharma, Sharma Auto Works)

---

## 8. Compliance & Emergency Architecture Notice
- Emergency dispatch reference: India Unified Emergency Number **112**.
- Automated remote emergency escalation remains in safe simulation mode until verified authority credentials and compliance agreements are deployed.
