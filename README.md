# Resilience — Climate observation comparison

<img src="https://raw.githubusercontent.com/W0lfhardt/w0lfhardt/main/assets/portfolio-resilience.jpg" width="600" alt="Landscape and climate observations" />

A runnable, deterministic climate-data explorer. Import CSV observations, compare locations, and see temperature and precipitation indicators with the stated source and observation period.

## Run locally

Requires a **Java 21 JDK** (no Maven or third-party dependencies). On Linux/macOS, or Windows using Git Bash:

```bash
bash run.sh
```

Open http://localhost:8080. The sample dataset is entirely **synthetic**; replace it with a CSV file containing your own observations. The server binds to loopback only.

## CSV format

```csv
location,date,tmax_c,precipitation_mm,source
Demo Coast,2026-07-01,24,2,Synthetic example
Demo Inland,2026-07-01,31,0,Synthetic example
```

Use one observation per location/date, ISO dates, decimal point, degrees Celsius and millimeters. The simple importer accepts five comma-separated fields without quoted commas. Each row must include a source. Maximum 1 MB / 10,000 observations.

## What the MVP implements

- Validated CSV input, including duplicate detection and numeric range checks.
- Comparison cards with mean daily high, days ≥ 30 °C, sum of precipitation, days with < 1 mm rain, counts, periods and source labels.
- Java 21 domain logic independent of HTTP; JDK HTTP server; browser-based HTML/CSS/JavaScript UI.
- Local HTTP API: POST /api/compare with the CSV text body, returns JSON or a validation error.
- Unit and HTTP integration checks in GitHub Actions.

```bash
bash test.sh
```

## Limitations and roadmap

This MVP summarizes only the observations supplied by the user. Source labels are not independently validated. Missing dates and different time windows can make comparisons misleading. It does not provide weather predictions, climate projections, hazard ratings or property safety advice. It is not a public production service.

The original broader [architecture and roadmap](docs/ROADMAP.md) remains preserved, including Spring Boot, Angular, PostGIS and AI integrations. Those are **not implemented** in this version. The dependency-free Java MVP is deliberately narrower to make the core logic reproducible and immediately runnable.

## Authorship

Original concept and scope: Anthony Mets (W0lfhardt). The executable MVP, automated checks and new documentation were developed with AI assistance (Leona / ChatGPT) in December 2026.
