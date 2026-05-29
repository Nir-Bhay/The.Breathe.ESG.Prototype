# Breathe ESG — Carbon Accounting & Ingestion Platform

Breathe ESG is a highly scalable, enterprise-grade carbon emissions data ingestion and review platform designed for compliance with modern sustainability standards (GHG Protocol, Corporate Sustainability Reporting Directive - CSRD, and SEC climate disclosure rules).

The platform decouples data collection from engineering analysis, ingesting raw operational and financial streams from three distinct corporate data sources, normalizing them into standard carbon ledgers, and surfacing a high-fidelity analyst review dashboard with auditable workflows.

---

## Technical Stack & Architecture

### Backend
- **Core Framework**: Django 5.x
- **API Engine**: Django REST Framework (DRF)
- **Database**: PostgreSQL (UUID keys, Row-Level Isolation)
- **Authentication**: Stateful JSON Web Token (JWT) with Stateless verification (`django-rest-framework-simplejwt`)
- **Web Server**: Gunicorn + Whitenoise (production-ready static asset serving)

### Frontend
- **Core Library**: React (Vite-scaffolded for blazing-fast development)
- **Styling**: Sleek modern CSS with harmony dark palette and glassmorphism styling
- **Charts & Visuals**: Recharts (native React SVG data charts)
- **Routing**: React Router DOM (v7)
- **HTTP Client**: Axios (with custom auth interceptors and automatic token refresh)

---

## Core Features & Design Pillars

### 1. Robust Multi-Tenancy
- Strong, row-level isolation using foreign key mapping on all client data tables.
- Security-first custom Django model manager filtering that ensures users can only access their specific tenant domain, completely eliminating data leakage.

### 2. High-Realism Corporate Ingestion
The ingestion engine processes CSV records from three primary enterprise pipelines:
1. **SAP MM (Materials Management) Exports**: Parses localized German fields, posting dates, and movements to distinguish between warehousing and actual fuel consumption.
2. **Utility Billing Portals**: Ingests multi-address billing histories, handles non-calendar monthly cycles, and captures estimated versus actual read states.
3. **SAP Concur Business Travel Accounts**: Automatically parses flight and lodging expense records. Integrates a **Haversine coordinate search** of the top 100 corporate airports to calculate physical distance when missing, and applies standard DEFRA cabin class multipliers.

### 3. Automated Unit Normalization
- Enforces strict database invariants by converting all imported units (gallons, MWh, passenger-miles) into uniform base metrics (liters, kilograms, kWh, passenger-kilometers) at the moment of write.
- Preserves raw quantities and units to guarantee full provenance and zero-loss audit tracking.

### 4. Dynamic Data Quality Flagging
During file ingestion, every record runs through a rules engine that triggers quality alerts:
- `MISSING_REQUIRED` — e.g. empty quantity or date.
- `OUTLIER` — statistical outliers exceeding 3 standard deviations from average consumption.
- `DUPLICATE_SUSPECT` — matching transaction date, vendor, and quantity.
- `ESTIMATED_DATA` — utility bill estimates.
- `BILLING_GAP` — missing months in facility billing.

### 5. Analyst Workflow Dashboard
- Custom glassmorphism React interface built with pure CSS.
- Interactive Scope breakdown and emissions trend lines.
- Drill-down row expanding to inspect raw CSV imports against final normalized calculations.
- Bulk workflow operations (approve, flag, reject, lock records).

---

## Directory Layout

```
calm-mendel/
├── backend/                    # Django REST API
│   ├── breathe_esg/            # Settings, WSGI, URLs
│   ├── core/                   # Tenant, custom User, AuditLog models
│   ├── ingestion/              # SAP, Utility, Travel parsers
│   ├── emissions/              # Ledger and carbon calculator
│   ├── review/                 # Approvals and workflow logic
│   └── sample_data/            # Realistic test CSVs
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── api/                # Client config & JWT token refresh
│   │   ├── components/         # Charts, cards, dropzone, sidebar
│   │   ├── contexts/           # AuthContext provider
│   │   └── pages/              # Login, Dash, Review, Audit logs
├── docs/                       # Project Documentation
│   ├── MODEL.md                # ERD and field specifications
│   ├── DECISIONS.md            # Rationale for architectural choices
│   ├── TRADEOFFS.md            # Documented prototype omissions
│   └── SOURCES.md              # ERP schema mappings
└── README.md                   # Setup and operations guide (This file)
```

---

## Setup & Running Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend Service Setup

First, navigate to the `backend/` directory:
```bash
cd backend
```

Create and activate a virtual environment:
```bash
python -m venv venv
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate
```

Install requirements:
```bash
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:
```env
DJANGO_SETTINGS_MODULE=breathe_esg.settings
DJANGO_ENV=development
SECRET_KEY=dev-breathe-esg-secret-2026
DB_ENGINE=django.db.backends.sqlite3
DB_NAME=db.sqlite3
```

Run database migrations:
```bash
python manage.py migrate
```

Seed initial carbon factors, demo accounts, and sample ledger data:
```bash
# Seed DEFRA/EPA factors
python manage.py seed_emission_factors

# Create demo users (analysts and admins)
python manage.py create_demo_users

# Seed demo activity records
python manage.py seed_demo_data
```

Start the Django REST development server:
```bash
python manage.py runserver
```

---

### 2. React Frontend Setup

Open a new terminal session and navigate to the `frontend/` directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```

The React dashboard will be running locally at `http://localhost:5173`. The Vite config automatically proxies requests to `/api` back to the Django development server at `http://localhost:8000`.

---

## Testing & Verification

### Ingestion Validation
Run the backend tests to verify parser precision, Haversine routing accuracy, and unit conversions using clean module mapping:
```bash
python manage.py test core.tests emissions.tests ingestion.tests review.tests
```

### Manual Testing
1. Log in to the application using the seeded demo credentials:
   - **Email**: `analyst@breatheesg.com`
   - **Password**: `demo1234`
2. Navigate to the **Upload Page** and upload the realistic test files located in `backend/sample_data/`:
   - `sap_fuel_export.csv`
   - `utility_electricity.csv`
   - `travel_expenses.csv`
3. View the **Dashboard** to see the Scope charts and emissions trend lines populate.
4. Open the **Review Page** to explore detailed records, inspect the data quality score, read quality flags, and execute single-row or bulk workflow approvals.
