# Breathe ESG — Engineering Tradeoffs & Omissions

To deliver a high-quality prototype of the Breathe ESG platform within our timeframe, we made three deliberate engineering tradeoffs. These omissions represent conscious decisions to prioritize the core ingestion, normalization, and review architecture while postponing highly complex production features.

---

## Tradeoff 1: Synchronous CSV Ingestion vs. Distributed Task Queues (Celery/Redis)

### Context & Implementation
In our current implementation, when an analyst uploads a CSV file (SAP, Utility, or Travel), the parsing, normalization, quality checking, and carbon calculations occur **synchronously** inside the HTTP request thread. The server returns the final status of the upload only after all rows are written to the database.

### Tradeoff Decision
For files under 1,000 rows, this process takes less than 3 seconds on modern hardware. However, if a client uploads an annual corporate travel file containing 50,000 expense records, this synchronous approach will exceed typical reverse proxy timeouts (e.g., Gunicorn's default 30 seconds or Render's 30-second HTTP limit), causing the upload to fail halfway through and leaving the database in an inconsistent state.

### Mitigation in Production
A production ESG platform must decouple the upload from the processing:
1. When a user uploads a file, the API immediately saves the file to secure storage (e.g. AWS S3) and returns a `202 Accepted` status with a task ID.
2. The ingestion job is queued using a distributed task runner like **Celery** backed by **Redis** or **RabbitMQ**.
3. Background workers process the file row-by-row, updating the `DataSource` state asynchronously.
4. The React frontend polls a status endpoint or listens via WebSockets to show a progress bar and real-time warnings to the analyst.

---

## Tradeoff 2: Country/Regional Average Grid Factors vs. Hourly Location-Based Factors

### Context & Implementation
Our emissions factor engine maps utility electricity consumption (Scope 2) to country-level averages (DEFRA UK, CEA India) or regional subgrid averages (EPA US).

### Tradeoff Decision
Real utility grids change their carbon intensity every hour depending on weather, demand, and solar/wind availability. A manufacturing facility consuming 10,000 kWh of electricity at noon (when solar power is peak) has a significantly lower carbon footprint than consuming the same power at 8:00 PM (when coal/gas peaker plants run).
Furthermore, advanced accounting (market-based Scope 2) requires tracing **Energy Attribute Certificates (EACs)** and **Power Purchase Agreements (PPAs)**. Integrating these real-time subgrid data feeds (e.g. via Tomorrow's Electricity Maps or WattTime APIs) was left out of this prototype.

### Mitigation in Production
A production-grade product would:
- Integrate third-party locational marginal emissions APIs (e.g., WattTime, PJM, or ENTSO-E).
- Allow tenants to upload their hourly smart meter interval data (Green Button XML or AMI data formats).
- Model separate location-based and market-based ledgers to support corporate green power procurement accounting.

---

## Tradeoff 3: Flag-and-Warn Deduplication vs. Hard Ingestion Blocking

### Context & Implementation
In this prototype, when a potential duplicate row is found (e.g., same transaction date, supplier, and quantity), the system flags it as `DUPLICATE_SUSPECT` and lowers the record's quality score. However, it still allows the record to be imported and calculated.

### Tradeoff Decision
Hard blocking duplicates would prevent double-counting. However, corporate data is often messy, and two legitimate transactions (e.g. taxi rides on the same day with the same amount) can look identical. Blocking would prevent analysts from importing complete datasets. Our choice shifts the responsibility of merging or deleting duplicates to the human analyst during the review phase.

### Mitigation in Production
In a fully featured SaaS application, we would implement:
- An interactive **deduplication wizard** during the review workflow.
- Highlighting groups of matching records and giving the analyst the choice to merge, ignore, or delete.
- Machine-learning models trained on historical tenant actions to automatically resolve high-confidence duplicates over time.
