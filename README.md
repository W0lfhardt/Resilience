# Resilience — Climate observation comparison

<img src="https://raw.githubusercontent.com/W0lfhardt/w0lfhardt/main/assets/portfolio-resilience.jpg" width="600" alt="Landscape and climate observations" />

A runnable, deterministic climate-data explorer. Import CSV observations, compare locations, and see temperature and precipitation indicators with the stated source and observation period.

## Try the interactive demo

**[Open Resilience](https://w0lfhardt.github.io/Resilience/)** — the Angular dashboard operates entirely in the browser in public demo mode. Import observations, compare locations and export a summary. The example is synthetic; it is not measured weather or a forecast. CSV data stays on the device in the public demo.

## Run locally (Angular + Spring Boot)

With Docker and Compose:

```bash
docker compose up -d --build
```

Open http://localhost:8080. The Angular app calls the Spring Boot API on the same origin. It uses the original Java 21 climate calculation domain; the API limits submissions to 1 MB / 10,000 observations. The port is bound to loopback.

For frontend development: `cd frontend && npm ci && npm start`. Run the Java API on port 8080 (Java 21 + `bash mvnw spring-boot:run` in the repository root). Browser-only mode is available at `?demo=1`.

The original dependency-free Java server and UI are preserved for learning: `bash run.sh` (Java 21 JDK), `bash test.sh` for its domain and HTTP checks.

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
- Java 21 domain logic independent of HTTP; Spring Boot API and Angular frontend, with the original JDK-only implementation preserved.
- Local HTTP API: POST /api/compare with the CSV text body, returns JSON or a validation error.
- Domain, browser, Spring API and container smoke tests in GitHub Actions.

```bash
bash test.sh
```

## Limitations and roadmap

This MVP summarizes only the observations supplied by the user. Source labels are not independently validated. Missing dates and different time windows can make comparisons misleading. It does not provide weather predictions, climate projections, hazard ratings or property safety advice. It is not a public production service.

The original broader [architecture and roadmap](docs/ROADMAP.md) remains preserved. Spring Boot and Angular are now implemented for the comparison workflow; PostGIS, external climate datasets, persistence and AI integrations are future extensions, not implemented in this version.

## Authorship

Original concept and scope: Anthony Mets (W0lfhardt). The executable MVP, automated checks and new documentation were developed with AI assistance (Leona / ChatGPT) in December 2026.

## Engineering checks

See [engineering and verification](docs/ENGINEERING.md) for architecture, quality commands, coverage and scope.
