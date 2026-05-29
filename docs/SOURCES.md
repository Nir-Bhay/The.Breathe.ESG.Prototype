# Breathe ESG — Data Source Realism & Mapping Specification

This document details the structure, field semantics, and carbon accounting logic for the three real-world corporate data streams ingested by the Breathe ESG platform.

---

## 1. SAP MM (Materials Management) Procurement & Fuel Log

### Corporate Context
Large industrial firms do not write data directly into carbon tools; they generate scheduled exports from their ERP system (typically SAP ECC or S/4HANA). The most common format is a CSV export from **SAP Materials Management (MM)** containing material documents (transaction code `MB51` or table `MSEG`).

### Field Mapping & Translation
SAP uses short, standardized column headers derived from German database field names (abbreviated ABAP naming conventions). Our parser handles both standard German SAP fields and common English ERP translations.

| SAP Column Name | ERP Technical Name | Description | Carbon Mapping & Logic |
| :--- | :--- | :--- | :--- |
| `MBLNR` | Material Document | `VARCHAR(10)` | Unique transaction identifier. Used as audit reference. |
| `MJAHR` | Document Year | `INTEGER` | Calendar year of transaction. Used for validation checks. |
| `ZEILE` | Item Position | `INTEGER` | Multi-item document position (1-indexed). |
| `BUDAT` | Posting Date | `DATE` | Date when document was posted (format: `DD.MM.YYYY` or `YYYYMMDD`). Used as the activity date. |
| `MATNR` | Material Number | `VARCHAR(18)` | Unique material SKU (e.g. `000000000050001234` for Diesel). Maps to emission factors. |
| `MAKTX` | Material Description| `VARCHAR(40)` | Human-readable name (e.g., "Diesel Fuel EN590"). Backs up material mapping. |
| `WERKS` | Plant / Site | `VARCHAR(4)` | Physical facility code (e.g., `1000` = Munich plant). Maps to facility code. |
| `BWART` | Movement Type | `VARCHAR(3)` | The physical direction of goods (101=Receipt, 201=Consumption, 202=Reversal). |
| `MENGE` | Quantity | `DECIMAL(13,3)` | Quantity of material. Formatted with comma for decimal (`5.000,00` or `5000.00`). |
| `MEINS` | Unit of Measure | `VARCHAR(3)` | SAP unit code (e.g. `L` = Liters, `KG` = Kilograms, `TO` = Metric Tons). |
| `KOSTL` | Cost Center | `VARCHAR(10)` | Organizational unit responsible for the expense. |
| `LIFNR` | Vendor Account | `VARCHAR(10)` | Supplier ID (e.g. Shell, BP). Maps to vendor tracking. |

### Movement Type Logic (Double-Counting Prevention)
A critical issue in SAP logistics is distinguishing between *purchasing* a material and *consuming* it.
- **Goods Receipt (Movement Type 101)**: The fuel is delivered and stored in an on-site tank. This is inventory, not combustion. **Do not calculate Scope 1 emissions here** to prevent double-counting.
- **Consumption for Cost Center (Movement Type 201)**: The fuel is drawn from the tank and pumped into a generator or fleet vehicle. **This triggers a Scope 1 emission calculation**.
- **Reversal of Consumption (Movement Type 202)**: If an analyst cancels a fuel issue, the transaction is reversed. Our parser automatically detects `BWART = 202` and treats it as a negative emission adjustment to maintain audit integrity.

---

## 2. Utility Bill Portal Logs

### Corporate Context
Utility tracking usually comes from monthly accounts payable (AP) systems or files exported from energy management portals (e.g., Siemens Navigator or Gridium).

### Billing Challenges & Ingestion Rules
Unlike fuel transactions, electricity bills do not occur on neat calendar months.

1. **Non-Calendar Billing Cycles**: A utility bill might run from January 14th to February 12th.
   - **Ingestion rule**: The parser extracts `Billing Period Start` and `Billing Period End`. It maps emissions to the reporting period rather than forcing them to a single day, ensuring compatibility with corporate finance.
2. **Estimated Reads**: During cold periods or manual read failures, utility companies issue bills based on *Estimated* reads, correcting them the next month with an *Actual* read.
   - **Ingestion rule**: The parser flags any bill marked as `Estimated` (`Read Type = "Estimated"`). This sets `is_estimated = True` in the database, warning auditors that the value is subject to revision.
3. **Power Quality Metrics (Power Factor)**: Industrial facilities track Peak Demand (`Demand (kW)`) and `Power Factor` (real vs apparent power).
   - **Ingestion rule**: A low Power Factor (< 0.90) indicates inefficient energy use. Our parser stores these metrics in the `raw_data` JSON to allow building efficiency audits.

---

## 3. SAP Concur Travel Expense Extract

### Corporate Context
For corporate business travel, companies pull a standardized report from their expense management system, typically **SAP Concur Standard Accounting Extract (SAE)** or **Navan**.

### Parsing & Distance Calculation Engine
Travel expense lines contain unstructured descriptions and lack physical distance figures. Our parser runs the following logic to normalize and calculate carbon values:

```
                  ┌───────────────────────────────┐
                  │      Ingest Expense Line      │
                  └──────────────┬────────────────┘
                                 ▼
                     /───────────────────────\
                    <   Is Airfare Expense?   >
                     \───────────────────────/
                       /                   \
                YES   /                     \  NO
                     ▼                       ▼
      ┌──────────────────────────────┐   ┌───────────────────────────────┐
      │ Extract Origin/Destination   │   │ Route to ground/hotel parser   │
      │ IATA Codes (e.g. JFK -> LHR) │   │ (nights or ground mileage)   │
      └──────────────┬───────────────┘   └───────────────┬───────────────┘
                     ▼                                   │
      ┌──────────────────────────────┐                   │
      │ Calculate Haversine Distance │◄──────────────────┘
      │      (with 8% routing)       │
      └──────────────┬───────────────┘
                     ▼
      ┌──────────────────────────────┐
      │ Map Cabin Class Multiplier  │
      │ (Business = 2.9x, First=4.0x)│
      └──────────────┬───────────────┘
                     ▼
      ┌──────────────────────────────┐
      │ Apply DEFRA Emission Factor  │
      └──────────────────────────────┘
```

### Travel Category Rules
- **Air Travel**: Classified as **Scope 3 Category 6** (Business Travel).
  - Short-haul (<500km), medium-haul (500-3700km), and long-haul (>3700km) flights use distinct emission factors.
  - Multipliers are applied for premium cabin classes to account for the larger spatial footprint of business class seats.
- **Hotel Stays**: Quantity represents the number of room-nights.
  - Carbon is calculated by multiplying the number of nights by the regional hotel emission factor (e.g., US averages are more carbon-intensive than UK averages due to grid composition).
- **Ground Transport**: Routes based on vehicle type (e.g., taxi, rental car, ride-share).
  - Calculated based on passenger-kilometers.
