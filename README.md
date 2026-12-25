<div align="center">

# 💧 AquaSentry AI

### **Predict · Explain · Prevent · Sustain**

**Integrated Village Water Intelligence and Sustainable Agriculture Platform for Andhra Pradesh, India**

[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite%20%2B%20TS-0284C7?style=for-the-badge)](https://vitejs.dev/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20SQLAlchemy-0D9488?style=for-the-badge)](https://fastapi.tiangolo.com/)
[![ML](https://img.shields.io/badge/ML-scikit--learn%20Random%20Forest-00C8E8?style=for-the-badge)](https://scikit-learn.org/)
[![Mobile](https://img.shields.io/badge/Mobile-PWA%20%2B%20Capacitor%20Android-071827?style=for-the-badge)](https://capacitorjs.com/)
[![Coverage](https://img.shields.io/badge/Coverage-26%20AP%20Districts-18D6C0?style=for-the-badge)](#data-sources--synchronisation)

</div>

---

## Overview

**AquaSentry AI** is a full-stack, data-grounded rural water intelligence and sustainable agriculture platform covering **26 Andhra Pradesh districts**. Built with strict scientific honesty, every displayed value carries an explicit provenance label (`Measured`, `Official estimate`, `Model estimate`, or `Unavailable`) and distinguishes district/grid data from village-level readings.

The platform separates everyday citizens and government officers into **two dedicated, backend-enforced role-based portals** — never mixing technical analytics with farmer-facing simplicity.

---

## Key Features

### 1. Citizen Portal *(Exact 6 Pages — Bilingual English & తెలుగు)*
| Page | Purpose |
| :--- | :--- |
| **Dashboard** | Clean village water status, alerts, and freshness indicators |
| **AquaAgri** | Water-smart crop planner — enter a village to see water availability, recommended crops, and clear reasons why |
| **Water & Groundwater** | Plain-language **Underground Water** well-tube gauge (in **feet & meters**) + **Water Available in Your Area (%)** tank/reservoir meter, **Listen / వినండి** button, and **Simple View (No Graphs)** vs **Show Graphs** toggle |
| **Complaints** | Submit complaints with optional Camera/GPS & **offline draft saving**, track unique Ticket IDs, and confirm *"Has your problem been solved?"* |
| **Telugu Assistant** | Grounded Telugu & English Q&A for crops, groundwater, irrigation, and complaints |
| **Login & Profile** | Citizen sign-in/registration, default village, language, alerts, and mobile backend URL configuration |

### 2. Officer Portal *(Exact 7 Pages — Role-Verified Access)*
| Page | Purpose |
| :--- | :--- |
| **Dashboard** | **Water Availability (%)** KPI bar, total complaints, latest groundwater depth, quick module links & cross-module intelligence |
| **AquaWater** | **3–4 Day Rainfall-Based Scarcity Outlook** with actionable mitigation solutions, reservoirs, conservation structures, irrigation projects, disaster feed, **AquaPredict**, and **Synchronise** button |
| **AquaGround** | **Groundwater Availability Prediction**, trained Random Forest risk screening, interactive **593-well CGWB Leaflet map**, **AquaLocate** click-anywhere GIS potential grid, and **Synchronise** button |
| **AquaAgri** | Separate crop suitability plans for **all 26 AP districts**, root-zone soil moisture, APMC market prices, irrigation coverage, NDVI & ET context |
| **Complaint Management** | **Public Accountability & Anti-Neglect Monitor**, SLA overdue flags (`24h/48h/72h/120h`), hotspot detection, one-click Official Escalation Brief, action submission with photo evidence |
| **Data Management** | Dataset inventory, 26-district coverage matrix, sync run history, revalidation, WebSocket `/ws/sync` live indicator |
| **Settings / Admin** | Securely provision authorized Officer/Citizen accounts, manage system settings, and view platform documentation |

---

## Proof-Backed Complaint Accountability

Unlike paper or verbal offline complaints that can be lost or closed without fixing the issue:
- Every submission receives a **unique Ticket ID** and timestamped DB record.
- **No silent auto-closing:** The backend explicitly blocks officers from marking complaints `Resolved` directly (`HTTP 400`). Officers submit action taken (+ optional after-photo), moving status to **`Awaiting Citizen Confirmation`**.
- **Only the citizen** clicking *"Yes, problem solved"* closes the ticket; clicking *"No"* automatically sets status to **`Reopened`**.
- Automatic SLA aging flags unresolved complaints as **`OVERDUE`** and logs supervisor escalations in an immutable `complaint_status_history` audit trail.

*(Note: The app cannot physically force a department to act — it eliminates the loss, silence, and false-closure gaps that delay offline resolutions.)*

---

## AI, Models & Formulas *(Transparent & Verified)*

| Module | Method | Actual Implementation | Verified Metrics / Status |
| :--- | :--- | :--- | :--- |
| **AquaGround** *(Depth & Risk)* | **Real scikit-learn ML** (`gw_models.pkl`, 3.35 MB) | `RandomForestRegressor` (200 trees, `max_depth=8`) + `RandomForestClassifier` (`balanced`, 200 trees, `max_depth=7`) trained on `593` CGWB Jan 2026 wells & 18 real predictors | **5-Fold CV:** Regressor MAE **`2.823 m`**, R² **`0.139`** · Classifier (`≥8 m`) Accuracy **`83.6%`**, Weighted F1 **`0.844`**, Positive-class F1 **`0.26`** |
| **AquaLocate** *(Map Grid)* | GIS Spatial Formula | MCE / AHP weighted overlay + IDW interpolation from real CGWB wells (`45 km`) | Heuristic `0–100` screening score *(not ML)* |
| **AquaWater** *(Scarcity Outlook)* | Rule-based Projection | Combined reservoir + MI tank fill % with `-0.35%/day` conservative drawdown + Open-Meteo daily rain proxy (`3–4 day` outlook) | Scenario estimate *(not ML)* |
| **AquaAgri** *(Crop Ranking)* | Weighted Agronomic Formula | Continuous 6-factor score (`12–97`): soil moisture (`32 pts`), groundwater + canal (`24 pts`), ET/PET (`16 pts`), rainfall (`12 pts`), soil pH/clay (`10 pts`), NDVI (`6 pts`) | Domain suitability score *(unique across 26/26 AP districts; not ML)* |

**Honest Limitation:** The Random Forest model is trained on a single-season CGWB snapshot (`Jan 2026`, `n=593` where `534` wells are `<8 m`), so it is strictly labeled `Model estimate` for spatial screening — always verify with local field tests before drilling.  
Retrain anytime: `python scripts/train_phase3_models.py` · Metrics saved at `backend/app/ml_models/metrics.json` and served live at `GET /api/v3/ai/model-status`.

---

## Security & Role-Based Access Control (RBAC)

- **Strict Server-Side Enforcement (`ENFORCE_RBAC=true` by default)** in `backend/app/api/portal/auth.py`.
- **PBKDF2-SHA256** salted password hashing (`120,000` iterations) + **HMAC-SHA256** signed session tokens with unique `jti`.
- **Cross-Portal Blocking (`expected_role`):** Citizens are blocked from Officer Login (`HTTP 403`) and officer-only APIs (`401`/`403`); self-registration as Officer is blocked without a server invite code.
- **Immediate Logout Revocation:** `POST /api/auth/logout` stores token `jti` in `revoked_tokens` table.
- **Frontend Route Guards:** Post-login portal switcher is removed; `ProtectedRoute` enforces strict URL isolation.
- **Verified:** `13/13` checks passing in `backend/scripts/test_role_auth.py`.

---

## Data Sources & Synchronisation

- **Database snapshot included for deployment:** `backend/seed_data/aquasentry_public.db` (`16.07 MB`, sanitized — **`0` personal users, `0` complaints**, **`23` data tables**, **`55,223` real rows**, **`26` AP districts**, **`593` CGWB wells**).
- **Live API Synchronisation (Verified `SYNC_SUCCESS`):**
  - **[Open-Meteo](https://open-meteo.com/)** — 7-day district weather forecasts
  - **[GDACS](https://www.gdacs.org/)** — India flood, cyclone & drought alerts
- **Official Static / Periodic Sources:**
  - **AP Govt:** [APWRIMS](https://apwrims.ap.gov.in/), [AP Finance](https://apfinance.gov.in/), [AP WRD](https://irrigationap.cgg.gov.in/)
  - **Govt of India:** [CGWB](https://cgwb.gov.in/), [IMD](https://mausam.imd.gov.in/), [India-WRIS](https://indiawris.gov.in/), [ISRO Bhuvan](https://bhuvan.nrsc.gov.in/), [Census 2011](https://censusindia.gov.in/), [Agmarknet](https://agmarknet.gov.in/), [data.gov.in](https://data.gov.in/), [LGD](https://lgdirectory.gov.in/)
  - **Scientific / Satellite:** [Microsoft Planetary Computer](https://planetarycomputer.microsoft.com/) (Copernicus DEM, MOD16A3GF ET, MOD13Q1 NDVI, Annual LULC), [ISRIC SoilGrids 2.0](https://soilgrids.org/), [NASA POWER](https://power.larc.nasa.gov/), [NOAA NCEI](https://www.ncei.noaa.gov/), [HydroSHEDS](https://www.hydrosheds.org/), [Macrostrat](https://macrostrat.org/), [GEM](https://www.globalquakemodel.org/), [HDX GLIDE](https://data.humdata.org/)

*(Raw geospatial rasters `>1.4 GB` are excluded from Git via `.gitignore`; processed summaries and `datasets_01_30_catalog.json` are included.)*

---

## PWA, Voice Guidance & Android Mobile App

- **Progressive Web App (PWA):** `manifest.webmanifest`, static-shell-only `sw.js` (never caches live `/api`, `/uploads`, or `/ws`), install prompt & browser guide modal, and safe update banner.
- **Multilingual Voice Guidance (English & తెలుగు):** Modular `VoiceProvider` using browser `speechSynthesis` (ON/OFF, Mute, Replay, cancels overlap). **Never speaks Telugu with an English voice** — displays a bilingual text fallback notice if no `te-IN` voice pack is installed on the device.
- **Capacitor 6 Android Project (`frontend/android/`):** Package ID `in.gov.ap.aquasentry` with 7 native plugins (`camera`, `geolocation`, `network`, `local-notifications`, `status-bar`, `splash-screen`, `app`), offline complaint drafts queue, branded icons & splash screens, and runtime server URL switcher. *(Build `app-debug.apk` via Android Studio or JDK 17 + Android SDK: `.\gradlew.bat assembleDebug`.)*

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS 4, Recharts, Leaflet / React-Leaflet, Lucide Icons
- **Backend:** FastAPI, Uvicorn, SQLAlchemy, Pydantic, SQLite (local/free deploy) / PostgreSQL + PostGIS (production target)
- **Data & ML:** Python 3.12, Pandas, NumPy, scikit-learn, Pillow, OpenCV
- **Mobile & Deploy:** Capacitor 6 Android, PWA Service Worker, Multi-stage Docker (`Dockerfile`), Render Blueprint (`render.yaml`)

---

## Quick Start (Local Development — Windows PowerShell)

```powershell
# Terminal 1 — FastAPI Backend
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Terminal 2 — React + Vite Frontend
cd frontend
npm.cmd run dev -- --port 5173 --host 127.0.0.1
```

- **App:** `http://127.0.0.1:5173`
- **API Docs:** `http://127.0.0.1:8000/docs`
- **Model Metrics:** `http://127.0.0.1:8000/api/v3/ai/model-status`

Create an authorized account locally:
```powershell
cd backend
.\.venv\Scripts\python.exe scripts\create_portal_user.py --name "Officer Name" --email "officer@example.gov.in" --password "StrongPassword@2026" --role officer
```

---

## Deploy on Render (1 Free Docker Web Service)

1. Push this repo to GitHub and open **Render → New + → Web Service** → select **`Docker`** runtime.
2. Add these **Environment Variables**:
   - `APP_ENV` = `production`
   - `AQUASENTRY_ENFORCE_RBAC` = `true`
   - `AQUASENTRY_AUTH_SECRET` = *(generate random secret)*
   - `AQUASENTRY_BOOTSTRAP_OFFICER_EMAIL` = `officer@aquasentry.gov.in`
   - `AQUASENTRY_BOOTSTRAP_OFFICER_PASSWORD` = *(your strong password)*
   - `DATABASE_URL` = *(optional PostgreSQL URL for permanent persistence across redeploys)*
3. Set **Health Check Path** to `/api/health` and click **Deploy web service**.
4. The container automatically initializes from `backend/seed_data/aquasentry_public.db` (`26` AP districts, `55,223` real rows, zero dashes) and bootstraps the Officer account securely from env vars.

---

## Project Structure

```text
AquaSentry-AI/
├── backend/
│   ├── app/
│   │   ├── api/portal/       # auth, complaints, datasets, modules
│   │   ├── api/v2/           # boundaries, aquawater, aquaground, aquaagri, registry
│   │   ├── api/v3/           # ML risk, crop ranker, water forecast, shared intelligence
│   │   ├── ml_models/        # gw_models.pkl & metrics.json
│   │   ├── models/           # SQLAlchemy entities
│   │   └── services/         # phase2 & phase3 services, scheduler, WebSocket
│   ├── scripts/              # create_portal_user.py, test_role_auth.py
│   └── seed_data/            # sanitized aquasentry_public.db (26 AP districts)
├── frontend/
│   ├── android/              # Capacitor 6 Android project (in.gov.ap.aquasentry)
│   ├── public/               # icons, images, manifest.webmanifest, sw.js
│   └── src/
│       ├── components/       # Layout, WaterBackground, WaterDropLogo, ProtectedRoute
│       ├── hooks/            # Portal, Village, Theme, VoiceGuidance
│       ├── i18n/             # English & Telugu translations + voice scripts
│       └── pages/            # auth/, citizen/ (6 pages), officer/ (7 pages)
├── scripts/                  # train_phase3_models.py, audit & ingestion scripts
├── docs/                     # 10 verified engineering, GIS, API & AI reports
├── Dockerfile                # Single-URL React + FastAPI production container
└── render.yaml               # Optional Render two-service Blueprint
```

---

## Documentation & Reports

- [AI Readiness & Model Evaluation](docs/AI_READINESS_REPORT.md)
- [Dataset Register](docs/DATASET_REGISTER.md) · [Validation Report](docs/DATASET_VALIDATION_REPORT.md) · [26-District Coverage](docs/DATA_COVERAGE_REPORT.md)
- [Data Synchronisation Report](docs/DATA_SYNCHRONISATION_REPORT.md) · [GIS Processing Report](docs/GIS_PROCESSING_REPORT.md) · [API Docs](docs/API_DOCUMENTATION.md)
- [UI Transformation & Role Auth Report](UI_TRANSFORMATION_AND_ROLE_AUTH_REPORT.md)
- [PWA & Multilingual Voice Report](PWA_AND_MULTILINGUAL_VOICE_REPORT.md)
- [Android Mobile App Completion Report](ANDROID_MOBILE_APP_COMPLETION_REPORT.md)

---

## Disclaimer & Scientific Honesty

- **AquaSentry AI** distinguishes `Measured`, `Official estimate`, `Model estimate`, and `Unavailable` across all screens.
- Census 2011 data and erstwhile 13-district agricultural market records are preserved accurately without artificial redistribution.
- Satellite/grid layers and Random Forest depth screening do **not** replace physical piezometer readings, soil lab tests, or official government engineering approvals.

---

<div align="center">
  <sub>Built for resilient rural water governance and sustainable agriculture in Andhra Pradesh.</sub>
</div>
