# RiskView360 - Architecture Document

## Overview

RiskView360 is an enterprise-grade organizational security posture dashboard that simulates PWNDORA learner data, maps it to MITRE ATT&CK and NIST CSF frameworks, and provides actionable security recommendations.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS |
| Charts | Recharts, D3.js |
| Backend | Python 3.11, FastAPI |
| ORM | SQLAlchemy 2.0 |
| Database | PostgreSQL 16 |
| Validation | Pydantic v2 |
| PDF Export | ReportLab |
| Containerization | Docker, Docker Compose |
| Routing | React Router v7 |

## Project Structure

```
riskview360/
├── backend/
│   ├── app/
│   │   ├── api/routes/       # API endpoint handlers
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── services/         # Business logic services
│   │   ├── scoring/          # Scoring engine + config
│   │   ├── main.py           # FastAPI app factory
│   │   ├── config.py         # Environment settings
│   │   └── database.py       # Engine, session, Base
│   ├── data/
│   │   └── scoring_config.json
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/              # API client (Axios)
│   │   ├── components/       # Reusable UI components
│   │   │   ├── layout/       # Sidebar, Header, Layout
│   │   │   ├── dashboard/    # KPI cards, score widgets
│   │   │   ├── charts/       # D3 heatmap, Recharts charts
│   │   │   └── common/       # Loading spinner, etc.
│   │   ├── pages/            # Route page components
│   │   ├── types/            # TypeScript type definitions
│   │   └── App.tsx           # Router + layout wrapper
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

## Database Schema

### Tables

1. **organizations** - Company/tenant info
2. **users** - Employee/user accounts with roles (admin, ciso, manager, employee)
3. **labs** - PWNDORA training labs (40 labs across 14 categories)
4. **user_results** - Lab completion records with scores
5. **mitre_mappings** - Maps labs to MITRE ATT&CK techniques
6. **nist_mappings** - Maps labs to NIST CSF functions
7. **organization_scores** - Calculated organizational posture scores
8. **history** - Historical posture scores (12 months)
9. **recommendations** - AI-generated training recommendations

## Scoring Engine

### Configurable Weights (data/scoring_config.json)

| Component | Weight | Description |
|-----------|--------|-------------|
| ATT&CK Coverage | 35% | % of enterprise techniques covered by completed labs |
| NIST CSF Maturity | 30% | Average score across 6 CSF functions |
| Lab Completion | 20% | % of assigned labs completed |
| Score Average | 15% | Average score across all completed labs |

### Risk Level Thresholds

| Score Range | Risk Level |
|-------------|-----------|
| 90-100 | Low |
| 75-89 | Medium |
| 60-74 | High |
| 0-59 | Critical |

### Formula

```
Overall Score = (0.35 × ATT&CK%) + (0.30 × NIST_avg%) + (0.20 × Completion%) + (0.15 × Score_avg%)
```

## MITRE ATT&CK Integration

- 14 Enterprise tactics mapped
- 40+ technique mappings across labs
- Coverage calculated per tactic and overall
- D3.js heatmap visualization

### Tactic-to-Lab Mapping

Each lab maps to one or more ATT&CK tactics via `mitre_mappings` table. Coverage is calculated as:

```
Tactic Coverage = (Completed unique techniques in tactic / Total unique techniques in tactic) × 100
```

## NIST CSF Integration

### 6 Functions

| Function | Categories | Description |
|----------|-----------|-------------|
| GOVERN | 6 | Cybersecurity strategy and policy |
| IDENTIFY | 3 | Asset and risk understanding |
| PROTECT | 5 | Safeguards implementation |
| DETECT | 2 | Attack detection |
| RESPOND | 4 | Incident response |
| RECOVER | 2 | Incident recovery |

### ATT&CK-to-NIST Mapping

Each ATT&CK tactic maps to one or more NIST CSF functions. Labs are mapped to NIST functions via `nist_mappings` table.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/dashboard | Dashboard KPIs + summary |
| GET | /api/users | List users (filterable) |
| GET | /api/users/{id} | User detail + lab history |
| GET | /api/labs | List labs (filterable) |
| GET | /api/mitre | ATT&CK coverage by tactic |
| GET | /api/mitre/techniques | Individual technique coverage |
| GET | /api/nist | NIST CSF scores |
| GET | /api/posture | Full posture assessment |
| GET | /api/history | Historical scores (12 months) |
| GET | /api/recommendations | Training recommendations |
| GET | /api/riskview360/posture-export | RiskView360 JSON export |
| GET | /api/riskview360/posture-export/json | Download JSON |
| GET | /api/riskview360/posture-export/pdf | Download PDF report |
| POST | /api/generate/data | Generate all simulated data |

## Roles

| Role | Access Level |
|------|-------------|
| Admin | Full access: all pages, data generation, settings |
| CISO | Executive dashboard, ATT&CK, NIST, analytics, export |
| Manager | Team overview, employees, labs, recommendations |
| Employee | Personal dashboard, labs, recommendations |

## Key Features

1. **Simulated PWNDORA Data** - 10 users, 40 labs, 200+ results, 12-month history
2. **MITRE ATT&CK Heatmap** - D3.js visualization of 14 tactics with coverage %
3. **NIST CSF Radar** - Recharts radar chart for 6 CSF functions
4. **Configurable Scoring** - JSON-based weight configuration
5. **Recommendation Engine** - Detects weak areas, suggests labs
6. **RiskView360 Export** - JSON + PDF executive reports
7. **Role-Based Access** - 4 roles with different navigation
8. **Responsive Design** - 1920x1080 and 1366x768 support
