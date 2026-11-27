<div align="center">

# SAFAR (सफ़र)

### *The journey is yours.*
**Indian Road Travel Planner · Live Route Weather · Highway Assist · Offline Vehicle Doctor · Bluetooth Automatic SOS**

[![Live App](https://img.shields.io/badge/Live%20App-mysafar.vercel.app-BC6039?style=for-the-badge&logo=vercel&logoColor=white)](https://mysafar.vercel.app)
[![React 18](https://img.shields.io/badge/React-18-18251D?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.12-18251D?style=for-the-badge&logo=fastapi&logoColor=009688)](https://fastapi.tiangolo.com)
[![PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-18251D?style=for-the-badge&logo=postgresql&logoColor=4169E1)](https://neon.tech)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline%20Ready-697653?style=for-the-badge)](#architecture--offline-pwa)
[![License: MIT](https://img.shields.io/badge/License-MIT-D6C4A5?style=for-the-badge)](LICENSE)

</div>

---

## Live Production Deployments

- **Vercel Full-Stack PWA:** [https://mysafar.vercel.app](https://mysafar.vercel.app)
- **GitHub Pages Mirror:** [https://mishrasakshamm14-sketch.github.io/my-safar-/](https://mishrasakshamm14-sketch.github.io/my-safar-/)
- **API Health Check:** [https://mysafar.vercel.app/api/v1/admin/health](https://mysafar.vercel.app/api/v1/admin/health)
- **Database:** Managed Neon PostgreSQL (`psycopg` v3 + SQLAlchemy 2.0)

> **Privacy First:** Safar enforces a strict private login gate on first visit. Every user starts with a clean personal workspace (zero hardcoded demo trips or mock vehicles) isolated by JWT authentication and Bcrypt-12 password hashing.

---

## Key Features

### 1. Safar Plan — Dynamic Google Maps Routing, Fuel Cost & Live Weather
- **Direct Google Maps GPS Navigation:** Enter any origin and destination to launch turn-by-turn Google Maps navigation (`dir_action=navigate`) with live traffic layers and interactive route embeds.
- **Real Road Conditions & Alternative Routes:** Powered by live OSRM road routing to surface primary and alternative corridors alongside distance, ETA, terrain/road-condition advisories, and transparent fuel/toll/stay cost breakdowns.
- **Today's Route Weather & Vehicle-Specific Advisories:** Integrates live **Open-Meteo** precipitation probability (`%` chance of rain), temperature, and wind data along the selected route — tailoring guidance to your active vehicle (e.g. *raincoat, waterproof boots & visor tips for motorcycles*, *wiper/defogger checks for cars*, and *wet-road range buffers for EVs*).
- **Unified Personal Garage:** Add and manage your own motorcycles, cars, or EVs (mileage, tank/battery capacity, registration, odometer) — synced seamlessly across **Home**, **Plan**, and **SOS**.

### 2. Safar Assist — Dynamic Route Highway Intelligence
- **Real POIs Along Your Selected Route:** Live OpenStreetMap Overpass queries along your chosen corridor for **Dhabas & Restaurants**, **Petrol Pumps**, **EV Charging Stations**, **Mechanics & Repair Shops**, **24x7 Towing Services**, and **Stays & Camps**.
- **Public Google Reviews & Instant Navigation:** Direct links to live public Google reviews, star ratings, and one-tap Google Maps directions for every highway stop.
- **Stay & Camp Price Comparison:** Displays nightly INR pricing estimates and lets travellers compare multiple stays/camps side by side on price, amenities, ratings, and proximity to route.

### 3. Safar Doctor — Offline Vehicle Breakdown Assistant & Real Photo Diagnostics
- **16 Offline Indian Roadside Repair Guides:** Word-boundary-matched troubleshooting engine covering flat tyres, chain derailment, dead battery, starter failure, engine overheating, brake fade, clutch cable snap, coolant leaks, EV limp mode, and more.
- **Safety Triage Engine:** Classifies every issue into **GREEN** (Safe DIY), **AMBER** (Caution / Temporary Fix), or **RED** (Stop Driving Immediately — e.g. *never open a hot radiator cap*).
- **Real Photo Upload & Inspection:** Upload an actual photo (`multipart/form-data`) of a damaged or suspect vehicle part for diagnostic triage, plus **Web Speech Read-Aloud** hands-free step-by-step guidance.

### 4. Safar Guardian — Bluetooth-Based Automatic SOS & Emergency Safety
- **Bluetooth Vehicle Connect (BLE + Classic):** Pair and connect with Bluetooth-enabled cars and motorcycles via real **Web Bluetooth API** (BLE scan, pair, connect, auto-reconnect) or OS-paired Bluetooth Classic link, displaying live vehicle name and connection state.
- **Automatic Accident Detection (Sensor Fusion):** Once paired, monitors smartphone **Accelerometer (`DeviceMotion`)**, **Gyroscope (`DeviceOrientation`)**, **GPS speed drop**, and supported Bluetooth telemetry — while **never** triggering an SOS solely from a normal Bluetooth disconnect.
- **15-Second Audible Alarm & Safe Cancellation:** On potential impact, triggers a loud Web Audio API emergency siren and a **15-second countdown** with a prominent **"I Am Safe"** cancellation button, plus **Screen Wake Lock** support during active monitoring.
- **Enable/Disable Toggle & Safe SOS Testing Mode:** Test the full alarm, countdown, and alert preview safely without notifying real contacts.
- **Real Emergency Contact Dispatch (Up to 5 Contacts):** Manage up to 5 personal emergency contacts (CRUD enforced on both frontend and backend) and dispatch alerts containing user name, vehicle details, timestamp, GPS coordinates, and Google Maps link via SMS, WhatsApp, and email — plus official one-tap dials for **India 112**, **Ambulance 108**, and **Police 100** through authorized device tel/OS mechanisms.

### 5. Safar Wallet, Tribe & Passport
- **Safar Wallet:** Trip budget vs. actual expense ledger across fuel, tolls, food, stays, and repairs, with group splitting and one-click CSV export.
- **Safar Tribe:** Create and join community road trips with real-time group discussion.
- **Safar Passport:** Digital expedition stamps and personal road-trip journal.

---

## Security & Privacy Architecture

- **Strict First-Land Auth Gate:** All private endpoints require a valid HS256 JWT (`401 Unauthorized` on missing, expired, or forged tokens — zero guest fallback).
- **Password Hashing:** Bcrypt with cost factor 12 (`passlib` / `bcrypt`).
- **Forgot Password Email Recovery:** 6-digit one-time reset codes stored exclusively as **HMAC-SHA256 digests** with 15-minute expiry, delivered via **Resend API** or **SMTP (Gmail App Password)**.
- **Account Self-Service:** Profile updates, password changes, and permanent self-service account deletion (`DELETE /api/v1/auth/me`) cascading across all user-owned records.
- **Defense in Depth:** Sliding-window per-IP rate limiting on auth & SOS routes, `Cache-Control: no-store` on `/api/v1/auth/*`, role-gated admin stats, sensitive-path 404 blocking, and strict CSP / HSTS / `X-Frame-Options` headers.

See [SECURITY.md](SECURITY.md) for full details and emergency service compliance disclosures.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript 5.7, Vite 6, Tailwind CSS 3, Lucide Icons, Dexie.js (IndexedDB), Web Bluetooth API, DeviceMotion/Orientation, Screen Wake Lock, Service Worker PWA |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, `psycopg` v3, PyJWT, Bcrypt |
| **Database** | Neon Managed PostgreSQL (Production), SQLite (Zero-config local development) |
| **External Data** | Google Maps Directions/Search, OSRM Routing, OpenStreetMap Overpass POIs, Open-Meteo Weather Forecast |
| **Deployment** | Vercel Serverless Python (`api/index.py`) + Static CDN (`public/`), Docker Compose, Render |

---

## Project Structure

```text
safar/
├── api/
│   └── index.py                  # Vercel Serverless FastAPI entrypoint
├── apps/
│   └── web/                      # React 18 + TypeScript + Vite PWA
│       ├── public/               # favicon.svg, sw.js, robots.txt, sitemap.xml
│       └── src/
│           ├── components/       # PlanView, AssistView, DoctorView, GuardianView, AuthLandingPage, etc.
│           └── lib/              # api.ts, bluetoothSos.ts, offlineDb.ts
├── services/
│   └── api/
│       └── app/
│           ├── api/v1/endpoints/ # auth, routes, vehicles, facilities, doctor, emergency, wallet, community
│           ├── core/             # config.py, security.py, rate_limit.py
│           ├── models/           # SQLAlchemy ORM models
│           └── services/         # routing_engine, doctor_engine, email_service, weather/POI helpers
├── tests/
│   └── api/                      # 30 automated pytest integration & security tests
├── .env.example                  # Safe environment variable template
├── vercel.json                   # Vercel build, CDN & security headers config
├── Dockerfile & docker-compose.yml
├── DEPLOYMENT.md                 # Full GitHub + Vercel + Neon + SMTP deployment guide
├── SECURITY.md                   # Security controls & emergency compliance notice
└── CONTRIBUTING.md               # Local setup & contribution workflow
```

---

## Local Development Quick Start

### Prerequisites
- **Python 3.12+**
- **Node.js 20+** and `npm`

### 1. Clone & Configure Environment
```bash
git clone https://github.com/mishrasakshamm14-sketch/my-safar-.git
cd my-safar-
cp .env.example .env
```
*(For quick local dev, SQLite works out of the box if `DATABASE_URL` is omitted.)*

### 2. Run the FastAPI Backend
```bash
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r services/api/requirements.txt
PYTHONPATH=services/api uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- API Base: `http://localhost:8000`
- OpenAPI Docs (dev only): `http://localhost:8000/docs`

### 3. Run the React Frontend
```bash
cd apps/web
npm install
npm run dev
```
- Web App: `http://localhost:3000`

### 4. Run Automated Tests & Type Check
```bash
# Backend integration + security hardening tests (30 tests)
PYTHONPATH=services/api pytest tests/api -v

# Frontend TypeScript & production bundle check
cd apps/web && npm run build
```

---

## Production Deployment

- **Vercel + Neon PostgreSQL (Recommended):** Follow the step-by-step guide in [DEPLOYMENT.md](DEPLOYMENT.md).
- **Docker Compose:**
  ```bash
  docker compose up -d --build
  ```

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
