# Breathe ESG — Data Schema & Model Specification

This document details the multi-tenant database architecture, model fields, constraints, and audit design for the Breathe ESG prototype. The schema is designed for PostgreSQL compatibility, using UUID primary keys throughout to support massive scale, distributed systems, and clean multi-tenant isolation.

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    Tenant ||--o{ User : "has"
    Tenant ||--o{ DataSource : "owns"
    Tenant ||--o{ EmissionRecord : "owns"
    Tenant ||--o{ AuditLog : "tracks"

    User ||--o{ DataSource : "uploads"
    User ||--o{ EmissionRecord : "reviews"
    User ||--o{ AuditLog : "performs actions"

    DataSource ||--o{ EmissionRecord : "contains"
    EmissionRecord ||--o{ AuditLog : "changes logged"
    
    EmissionFactor ||--o{ EmissionRecord : "calculates"
```

---

## 1. Core Platform & Identity Models

These models form the foundation of our multi-tenancy, authentication, and security model.

### Tenant
Represents an enterprise organization. All data tables in the platform must link to this model to maintain strict row-level logical multi-tenancy.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: `uuid_generate_v4()` | Unique tenant identifier. |
| `name` | VARCHAR(255) | Unique, Required | Enterprise organization name. |
| `industry` | VARCHAR(100) | Required | Classification (e.g., Manufacturing, Finance). |
| `reporting_year` | INTEGER | Required | Current active carbon reporting fiscal year. |
| `created_at` | TIMESTAMPTZ | Default: `NOW()` | Timestamp when tenant was registered. |
| `updated_at` | TIMESTAMPTZ | Default: `NOW()` | Timestamp of last modification. |

### User (Custom User Model)
Extends Django's `AbstractUser` to support UUIDs, tenant-scoping, and role-based access control.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: `uuid_generate_v4()` | Unique user identifier. |
| `tenant_id` | UUID (FK) | Required, Cascade | Link to the user's organization. |
| `email` | VARCHAR(255) | Unique, Required | User's email (serves asusername). |
| `role` | VARCHAR(20) | Choice: `ADMIN`, `ANALYST`, `VIEWER` | RBAC role determining access level. |
| `first_name` | VARCHAR(150) | Optional | User's first name. |
| `last_name` | VARCHAR(150) | Optional | User's last name. |
| `is_active` | BOOLEAN | Default: `True` | Designates whether this account is active. |
| `is_staff` | BOOLEAN | Default: `False` | Access to admin panel. |
| `created_at` | TIMESTAMPTZ | Default: `NOW()` | Registration timestamp. |

---

## 2. Ingestion & Provenance Models

These models track where data came from, preserving the complete chain of custody and parsing outcomes for auditability.

### DataSource
Tracks file uploads, status of parsing, and links processed rows back to their physical files.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: `uuid_generate_v4()` | Unique source identifier. |
| `tenant_id` | UUID (FK) | Required, Cascade | Scope to tenant. |
| `source_type` | VARCHAR(20) | Choice: `SAP`, `UTILITY`, `TRAVEL` | Source category. |
| `name` | VARCHAR(255) | Required | Human-friendly description (e.g., "Q1 Fuel"). |
| `file_name` | VARCHAR(255) | Required | The physical name of the uploaded CSV file. |
| `file_hash` | VARCHAR(64) | Required | SHA-256 hash of the CSV content for deduplication. |
| `uploaded_by` | UUID (FK) | Nullable, Set Null | User who initiated the upload. |
| `uploaded_at` | TIMESTAMPTZ | Default: `NOW()` | Ingestion timestamp. |
| `row_count` | INTEGER | Default: `0` | Total rows parsed from the file. |
| `error_count` | INTEGER | Default: `0` | Count of rows with structural parsing errors. |
| `status` | VARCHAR(20) | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` | State of ingestion job. |
| `processing_log` | JSONB | Nullable | Detailed JSON logging of warnings and errors. |

---

## 3. Emissions Ledger

This is the core data table where all carbon accounting sits. Rows are normalized from multiple formats into a uniform transactional schema.

### EmissionRecord
Represents a single activity event that causes emissions. It stores raw fields, normalized activity figures, calculation parameters, data quality flags, and approval workflow state.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: `uuid_generate_v4()` | Unique transaction ID. |
| `tenant_id` | UUID (FK) | Required, Cascade | Scope to tenant. |
| `data_source_id` | UUID (FK) | Required, Cascade | Backlink to the uploaded file. |
| `source_row_number` | INTEGER | Required | Row index in original file (for audit trace). |
| `raw_data` | JSONB | Required | Exact row dictionary from CSV as-is. |
| **Classification** | | | |
| `ghg_scope` | VARCHAR(10) | Choice: `SCOPE_1`, `SCOPE_2`, `SCOPE_3` | GHG Protocol Scope. |
| `ghg_category` | VARCHAR(100) | Required | Subcategory (e.g., "Stationary Combustion"). |
| `activity_type` | VARCHAR(100) | Required | specific fuel/service (e.g., "Diesel Fuel"). |
| **Quantities** | | | |
| `activity_description`| TEXT | Required | Human-readable details. |
| `quantity` | DECIMAL(18,6)| Required | **Normalized** numeric value. |
| `unit` | VARCHAR(50) | Required | **Normalized** unit of measure. |
| `original_quantity` | DECIMAL(18,6)| Required | Raw quantity as imported. |
| `original_unit` | VARCHAR(50) | Required | Raw unit as imported. |
| **Temporal** | | | |
| `activity_date` | DATE | Required | Occurred date. |
| `reporting_period_start`| DATE | Required | Billing/reporting cycle start. |
| `reporting_period_end` | DATE | Required | Billing/reporting cycle end. |
| **Location & Entity** | | | |
| `facility_code` | VARCHAR(100) | Required | Plant code, meter ID, office identifier. |
| `facility_name` | VARCHAR(255) | Required | User-friendly location name. |
| `cost_center` | VARCHAR(100) | Nullable | ERP cost center. |
| `vendor` | VARCHAR(255) | Nullable | Supplier name. |
| **Emissions Calculation**| | | |
| `emission_factor` | DECIMAL(12,6)| Required | Factor used (kg CO2e per normalized unit). |
| `emission_factor_source`| VARCHAR(100) | Required | Reference (e.g., "DEFRA 2025"). |
| `co2e_kg` | DECIMAL(18,6)| Required | Calculated carbon emissions: `quantity * factor`. |
| **Data Quality** | | | |
| `quality_flags` | JSONB (Array) | Default: `[]` | List of triggers (e.g., `["OUTLIER"]`). |
| `quality_score` | INTEGER | Range: 0-100, Default: 100| Composite metric of data confidence. |
| `is_estimated` | BOOLEAN | Default: `False` | True if reading was marked as "Estimated". |
| **Workflow State** | | | |
| `review_status` | VARCHAR(20) | `PENDING`, `APPROVED`, `REJECTED`, `FLAGGED` | Approval workflow status. |
| `reviewed_by` | UUID (FK) | Nullable, Set Null | Analyst/Admin who updated the status. |
| `reviewed_at` | TIMESTAMPTZ | Nullable | Date of review action. |
| `review_notes` | TEXT | Nullable | Notes for rejection or flagging. |
| `is_locked` | BOOLEAN | Default: `False` | Immutable flag; locks record for external audit. |
| `locked_at` | TIMESTAMPTZ | Nullable | Timestamp of locking. |
| `locked_by` | UUID (FK) | Nullable, Set Null | Admin who locked the record. |
| **System Audit** | | | |
| `created_at` | TIMESTAMPTZ | Default: `NOW()` | Database write date. |
| `updated_at` | TIMESTAMPTZ | Default: `NOW()` | Database update date. |

---

## 4. Reference Tables

### EmissionFactor
Stores historical and regional conversion rates of activities into equivalent carbon values.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: `uuid_generate_v4()` | Unique factor identifier. |
| `category` | VARCHAR(100) | Required | High-level (e.g., "Fuels", "Electricity"). |
| `activity_type` | VARCHAR(100) | Required, Unique in composite | specific activity item (e.g., "Diesel"). |
| `unit` | VARCHAR(50) | Required | Normalized denominator unit (e.g., "liters"). |
| `factor_value` | DECIMAL(12,6)| Required | Total kg CO2e per unit. |
| `co2_value` | DECIMAL(12,6)| Default: `0.0` | Carbon dioxide component (kg CO2). |
| `ch4_value` | DECIMAL(12,6)| Default: `0.0` | Methane component (kg CH4). |
| `n2o_value` | DECIMAL(12,6)| Default: `0.0` | Nitrous oxide component (kg N2O). |
| `source` | VARCHAR(100) | Required | Database source (e.g., "DEFRA 2025"). |
| `region` | VARCHAR(50) | Default: `Global` | Geographical scope (e.g., "UK", "US-TX"). |
| `valid_from` | DATE | Required | Start date of validity. |
| `valid_to` | DATE | Nullable | End date of validity (if superseded). |

---

## 5. Security & Traceability

### AuditLog
Maintains an immutable record of all changes to emissions data for audit preparation.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: `uuid_generate_v4()` | Unique entry identifier. |
| `tenant_id` | UUID (FK) | Required, Cascade | Scope to tenant. |
| `record_id` | UUID (FK) | Required, Cascade | Affected `EmissionRecord`. |
| `action` | VARCHAR(20) | `CREATED`, `UPDATED`, `APPROVED`, `REJECTED`, `LOCKED` | Type of modification. |
| `field_changed` | VARCHAR(100) | Nullable | Field that was edited. |
| `old_value` | TEXT | Nullable | Prior value. |
| `new_value` | TEXT | Nullable | New value. |
| `performed_by` | UUID (FK) | Nullable, Set Null | User who performed the change. |
| `performed_at` | TIMESTAMPTZ | Default: `NOW()` | Timestamp of action. |
| `ip_address` | VARCHAR(45) | Required | IPv4 or IPv6 of the acting user agent. |
