# La Primorà — Style That Speaks Louder

Full-stack e-commerce platform restructured into independent `frontend/` and `backend/` applications, accompanied by complete technical analysis and backend planning documentation.

## Repository Structure

```text
e-commerce/
├── frontend/                                     # React + Vite + Tailwind storefront & admin dashboard
├── backend/                                      # Node.js + Express (ESM) API foundation
├── Z_COMPLETE_PROJECT_ANALYSIS_AND_BACKEND_PLAN.md
└── README.md
```

## Current Phase Status

- **Frontend (`frontend/`):** Preserved React 18 + Vite storefront and admin dashboard, configured to proxy `/api` requests to `http://localhost:5000` in development.
- **Backend (`backend/`):** Modular Express foundation with security middlewares, Zod validators, utilities, unit/integration tests, `GET /api/health`, and route scaffolds for all 26 planned modules.
- **Database Integration:** Intentionally deferred to the next phase (planned stack: MySQL via XAMPP + Prisma ORM).

## Running the Applications

### 1. Backend (`http://localhost:5000`)

```bash
cd backend
npm install
npm run dev
```

Verify health endpoint:
- `GET http://localhost:5000/api/health`

Run backend tests:
```bash
cd backend
npm test
```

### 2. Frontend (`http://localhost:3000`)

```bash
cd frontend
npm install
npm run dev
```

Build frontend for production:
```bash
cd frontend
npm run build
```

## Documentation

See [Z_COMPLETE_PROJECT_ANALYSIS_AND_BACKEND_PLAN.md](./Z_COMPLETE_PROJECT_ANALYSIS_AND_BACKEND_PLAN.md) for the complete frontend audit, user flows, database schema design, API specification, security guidelines, and backend implementation roadmap.
