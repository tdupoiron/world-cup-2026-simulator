# ⚽ World Cup 2026 Simulator ⚽

An interactive web app that simulates the entire FIFA World Cup 2026 — all 48 teams, 12 groups, and the full knockout bracket through to the final.

## Features

- **Full 48-team tournament** modelled on the real World Cup 2026 format (12 groups of 4)
- **Group stage simulation** — every team plays a full round robin (6 matches per group)
- **Live standings** with points, goal difference and the top two qualifiers highlighted
- **Best third-placed teams** — the 8 best third-placed sides advance, just like the real format
- **32-team knockout bracket** rendered round by round: Round of 32 → Round of 16 → Quarter-finals → Semi-finals → Final
- **Penalty shootouts** decide knockout ties that finish level
- **Champion banner** crowning the winner and runner-up
- **Reproducible results** — pass a numeric seed to replay the exact same tournament
- **Rating-based match engine** using a Poisson goal model weighted by each team's strength
- **REST API** (Express) with Swagger UI documentation

## Tech Stack

### Frontend
- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4

### Backend
- Node.js + Express + TypeScript
- Swagger UI (`/api/docs`)
- Vitest (unit tests + coverage)

### Tooling
- Playwright (end-to-end tests)
- GitHub Actions (CI for API and e2e tests)

## Getting Started

Install all dependencies:

```bash
npm run install:all
```

Start both frontend and backend in development mode:

```bash
npm run dev
```

| Service  | URL                            |
|----------|--------------------------------|
| Frontend | http://localhost:5173          |
| Backend  | http://localhost:3001          |
| Swagger  | http://localhost:3001/api/docs |

### Run tests

```bash
# Backend API + simulation unit tests
npm test

# End-to-end tests (auto-starts the dev servers)
npm run test:e2e
```

### Build for production

```bash
npm run build
```

## Project Structure

```
world-cup-2026-simulator/
├── frontend/
│   └── src/
│       ├── api/
│       │   └── tournament.ts       # API client (teams, groups, simulate)
│       ├── components/
│       │   ├── BracketView.tsx     # Knockout bracket, round by round
│       │   ├── ChampionBanner.tsx  # Winner / runner-up banner
│       │   ├── ControlPanel.tsx    # Seed input + simulate button
│       │   └── GroupCard.tsx       # Group table with standings
│       ├── hooks/
│       │   └── useTournamentData.ts # Loads teams + groups
│       ├── types/                  # Shared TypeScript types
│       ├── App.tsx                 # Root layout + simulation state
│       └── main.tsx                # React entry point
├── backend/
│   └── src/
│       ├── data/
│       │   └── teams.json          # 48 teams across 12 groups
│       ├── routes/
│       │   ├── teams.ts            # GET /api/teams, /api/teams/:id
│       │   ├── groups.ts           # GET /api/groups
│       │   └── simulate.ts         # GET/POST /api/simulate
│       ├── __tests__/
│       │   └── api.test.ts         # API + simulation engine tests
│       ├── simulation.ts           # Tournament simulation engine
│       ├── data.ts                 # Team data loader
│       ├── app.ts                  # Express app setup
│       ├── openapi.ts              # OpenAPI spec
│       └── index.ts                # Server entry point
├── e2e/
│   └── tournament.spec.ts          # Playwright end-to-end tests
└── playwright.config.ts            # Playwright config + dev servers
```

## API Overview

| Method | Endpoint           | Description                                   |
|--------|--------------------|-----------------------------------------------|
| GET    | `/api/teams`       | List all 48 teams                             |
| GET    | `/api/teams/:id`   | Get a single team by id                       |
| GET    | `/api/groups`      | List the 12 groups with their teams           |
| GET    | `/api/simulate`    | Simulate a tournament (optional `?seed=`)     |
| POST   | `/api/simulate`    | Simulate a tournament (optional `{ "seed" }`) |
