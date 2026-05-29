# Breathe ESG — Architectural & Design Decisions

This document presents and defends the core architectural, design, and technical decisions made during the design and implementation of the Breathe ESG platform prototype.

---

## 1. Multi-Tenant Strategy: Shared Database with Row-Level Tenant Isolation

### Options Considered
1. **Schema-per-Tenant**: Separate database schemas for each tenant in a shared database.
2. **Database-per-Tenant**: Separate physical databases for each tenant.
3. **Row-Level Tenant Isolation (Chosen)**: A shared database and schema with a foreign key column (`tenant_id`) on all client-specific data tables.

### Rationale
- **Development Overhead & Complexity**: For a prototype/MVP scale, schema-per-tenant introduces complex migration managers, separate routing middleware, and increased connection pool consumption. Row-level isolation uses standard Django multi-tenancy middleware that intercepts all queries.
- **Resource Constraints**: Render's free tier PostgreSQL database does not support dynamic database creation or infinite schemas. Row-level isolation operates seamlessly under standard SQL.
- **SaaS Standard**: At our target scale (tens of tenants with thousands of records), row-level isolation combined with PostgreSQL **Row Level Security (RLS)** or robust Django custom managers (filtering all queries by the request tenant context) provides sufficient security and performance.
- **Security Control**: We implement custom Django model managers and middleware to automatically inject the `tenant_id` filter on all database reads, preventing accidental data leakage (cross-tenant contamination).

---

## 2. Unit Normalization: Strict Database Invariant

### The Decision
All physical quantities imported from files are converted to uniform base units at the point of ingestion and stored alongside their raw (original) figures:
- All volumes → **liters**
- All masses/weights → **kilograms**
- All energy consumption → **kilowatt-hours (kWh)**
- All distances → **passenger-kilometers (pkm)**

### Rationale
- **Query Simplicity & Performance**: Calculating totals, averages, and scopes across different facilities requires simple sum queries if all records share the same unit. Without normalization at ingestion, every dashboard query would require massive runtime conditional conversions, which is highly inefficient.
- **Calculations Provenance**: We retain `original_quantity` and `original_unit` in the database. This allows auditors to verify that the raw CSV data matches the physical records exactly, ensuring compliance and data transparency.

---

## 3. Data Quality Flagging: Asynchronous Composite System

### The Decision
During CSV ingestion, every row is put through a rules engine that assigns binary quality flags (e.g., `OUTLIER`, `UNIT_MISMATCH`, `DUPLICATE_SUSPECT`) and calculates a composite `quality_score` (0-100).

### Rationale
- **Trustworthy Disclosures**: Enterprise ESG data is notoriously dirty. The flagging system immediately surfaces suspicious data to sustainability analysts, saving weeks of manual validation.
- **Calculation Details**:
  ```
  score = Max(0, 100 - Sum(flag.severity_weight))
  ```
  We assign severity weights based on whether the flag renders the calculation invalid:
  - `MISSING_REQUIRED` (Weight: 30) — e.g. missing date or quantity.
  - `UNIT_MISMATCH` (Weight: 20) — e.g. "gallons" imported for electricity.
  - `OUTLIER` (Weight: 15) — e.g. a utility bill 3 times larger than the historical average.
  - `DUPLICATE_SUSPECT` (Weight: 10) — e.g. identical transaction dates and quantities.

---

## 4. Corporate Travel Distance: Great-Circle Haversine Formula

### The Decision
If corporate flight expenses (Concur) do not contain physical distance figures, we extract the three-letter IATA airport codes from the transaction context (e.g. "JFK to LHR") and calculate the distance using the **Haversine great-circle formula** using a pre-seeded table of airport coordinates.

### Rationale
- **Data Completeness**: Expense reports rarely contain flight distances, but they almost always contain the origin and destination airport codes.
- **Realism**: Sustainability platforms must fill data gaps. By using a pre-compiled dataset of the top 100 corporate travel airports and calculating great-circle distance, we can automate Scope 3 calculations without requiring external Google Maps or flight tracker API keys.
- **Great-Circle Distance Formula**:
  $$d = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)}\right)$$
  Where $R$ is the Earth's radius (6,371 km), $\phi$ is latitude, and $\lambda$ is longitude. We add a standard **8% routing factor** to the calculated great-circle distance to account for non-direct flight paths, matching real greenhouse gas accounting guidelines (DEFRA/GHG Protocol).

---

## 5. Authentication: Stateless JSON Web Tokens (JWT)

### The Decision
We chose stateless JWT authentication using `django-rest-framework-simplejwt` instead of session-based cookies.

### Rationale
- **Separation of Concerns**: The React frontend and Django backend are developed as decoupled applications. JWT allows the backend to remain completely stateless, making it easier to host on separate environments or scale horizontally in production.
- **Short-Lived Access Tokens**: To protect the platform, access tokens expire in 15 minutes, while refresh tokens are stored securely in the browser's localStorage (with fallback options) to obtain a new access token without requiring re-authentication.
