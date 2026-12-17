# AeroInsight

### Flight Data Analysis System | v1.0

AeroInsight is a client-side web application for analyzing recorded flight telemetry from CSV files. Built using HTML, CSS, JavaScript and IndexedDB, without a backend or AI model.

## Features

| Page | Functionality |
|---|---|
| Dashboard | CSV upload, validation, file information and clear data |
| Flight Data | Grouped parameter display, sample selection, recorded time and navigation controls |
| Flight Parameters | Minimum, maximum, average, valid and missing sample counts, search and category filters |
| Limit Monitoring | Automatic detection of high and low violations against configured demonstration limits |
| Flight Reports | Flight summary, maximum altitude, recorded duration, data completeness and PDF export |

## Technologies

- HTML5 — Application structure
- CSS3 — Dark-themed interface and print layout
- JavaScript — CSV processing, calculations and dynamic UI
- IndexedDB — Persistent browser storage
- FileReader API — Local CSV reading
- DOM API — Interface updates
- Browser Print API — PDF export

## Architecture

```mermaid
flowchart TD
    A[CSV Upload] --> B[Validation and Parsing]
    B --> C[IndexedDB]
    C --> D[Flight Data]
    C --> E[Parameter Statistics]
    C --> F[Limit Monitoring]
    C --> G[Flight Summary Report]
    G --> H[Save as PDF]
```

## Project Structure

```text
AeroInsight/
├── dashboard.html
├── dashboard.css
├── dashboard.js
├── database.js
├── flight-data.html
├── flight-data.css
├── flight-data.js
├── flight-parameters.html
├── flight-parameters.css
├── flight-parameters.js
├── limit-monitoring.html
├── limit-monitoring.css
├── limit-monitoring.js
├── flight-reports.html
├── flight-reports.css
├── flight-reports.js
├── Data/
│   └── 300 CSV flight data files
├── screenshots/
│   ├── Dashboard.png
│   ├── FlightData1.png
│   ├── FlightData2.png
│   ├── FlightParametr.png
│   ├── LimitMonitoring.png
│   └── FlightReport.png
├── .gitignore
└── README.md
```

## Getting Started

1. Open the project folder in Visual Studio Code.
2. Install the Live Server extension if needed.
3. Open `dashboard.html` with Live Server.
4. Click Upload Flight Data.
5. Select a compatible CSV file from the local Data folder.
6. Navigate between the five application pages.
7. Open Flight Reports, click Download PDF and choose Save as PDF in the browser print dialog.

## Flight Dataset

The local project contains a Data folder with 300 CSV flight data files for application testing and flight parameter analysis.

The dataset can be used for:

- Flight telemetry visualization
- Sample-wise parameter analysis
- Statistical calculations
- Limit violation detection
- Flight summary report generation
- Application functionality testing

The current version analyzes one flight CSV file at a time.

The local dataset is excluded from Git tracking by default. Only public, synthetic or explicitly authorized flight data may be distributed publicly.

## Data Storage

IndexedDB stores one active flight recording locally in the browser.

Data persists across page refreshes and navigation between application pages. The stored data can be replaced by a new valid upload or removed using Clear Flight Data.

No backend server or external database is required.

## Analysis Methods

- **Minimum:** Lowest valid numerical value.
- **Maximum:** Highest valid numerical value.
- **Average:** Sum of valid numerical values divided by their count.
- **Limit violation:** A value above its configured maximum or below its configured minimum.
- **Recorded duration:** Difference between the first and last recorded timestamps.
- **Maximum altitude:** Highest valid recorded `ALT` value.
- **Data completeness:** Percentage of expected CSV cells containing non-empty values.

```text
Total values = Total samples × Total columns

Available values = Total values − Missing values

Data completeness = (Available values / Total values) × 100
```

## Application Screenshots

### 1. Dashboard

CSV upload, validation and uploaded flight information.

![Dashboard](screenshots/Dashboard.png)

### 2. Flight Data

Flight information, sample selection and grouped flight parameters.

![Flight Data Overview](screenshots/FlightData1.png)

![Grouped Flight Parameters](screenshots/FlightData2.png)

### 3. Flight Parameters

Statistical analysis of recorded flight parameters, including minimum, maximum and average values.

![Flight Parameters](screenshots/FlightParametr.png)

### 4. Limit Monitoring

Automatic detection of recorded parameter values outside configured limits.

![Limit Monitoring](screenshots/LimitMonitoring.png)

### 5. Flight Reports

Flight summary, data quality assessment and PDF report export.

![Flight Reports](screenshots/FlightReport.png)

## Known Limitations

- The CSV parser is intended for compatible, simple CSV files; full quoted-field support is not established.
- Parameter units and monitoring limits require verification against authoritative aircraft documentation.
- Monitoring limits are demonstration values, not certified operating limits.
- Recorded duration is not necessarily airborne duration.
- Data completeness measures availability, not accuracy or flight safety.
- Rounding can display 100% completeness despite a small number of missing cells.
- Arithmetic averages may not be meaningful for identifiers, status codes or circular quantities such as heading.
- Only one flight recording can be analyzed at a time.
- PDF export uses the browser print dialog.
- No backend, historical flight comparison or AI functionality is included.

This application is a flight data analysis prototype, not a certified aviation safety system. It must not be used for operational flight decisions.

Use only public, synthetic or explicitly authorized flight data and screenshots.

## Future Enhancements

A separate project, **AeroInsight AI**, is planned to introduce:

- Backend server integration
- Historical flight data storage
- Machine learning-based anomaly detection
- Historical flight comparison
- Flight behaviour analysis
- AI-generated observations
- Advanced flight assessment reports

## Developer

**Satyajit Bhuyan**

Software Developer

## Project Status

| Component | Status |
|---|---|
| Project Name | AeroInsight |
| Version | 1.0 (Prototype) |
| Frontend Development | Completed |
| JavaScript Functionality | Implemented |
| IndexedDB Integration | Implemented |
| Statistical Analysis | Implemented |
| Limit Monitoring | Implemented |
| PDF Report Export | Implemented |
| Documentation | Completed |
| Application Screenshots | Captured |
| Full Functionality Verification      | Completed |
| Parameter Specification Verification | Completed |
| AI Integration | Planned as a separate project |