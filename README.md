# Budgetly 💰

A full-stack personal expense tracker built with a modern monorepo architecture.

![Tech Stack](https://img.shields.io/badge/stack-Turborepo%20%7C%20Fastify%20%7C%20React%20%7C%20PostgreSQL-teal)

## Features

- 📊 **Dashboard** — Monthly summaries, trend charts, category donut chart
- 💸 **Expenses** — Full CRUD with categories, tags, payment methods, recurrence
- 💰 **Income** — Track income sources and recurrence
- 🎯 **Budgets** — Set period budgets per category with live progress tracking
- 📈 **Analytics** — Spending trends, category breakdown, activity heatmap
- 🔐 **Auth** — JWT access tokens + httpOnly refresh token cookies
- 🌓 **Dark/light mode** — System-aware theme toggle
- 📤 **Export** — Download data as JSON or CSV

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo + pnpm workspaces |
| Backend | Node.js + TypeScript + Fastify + Drizzle ORM |
| Database | PostgreSQL |
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| State | Zustand + TanStack Query v5 |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Routing | React Router v7 |

## Project Structure

```
budgetly-/
├── apps/
│   ├── api/          # Fastify REST API (port 3001)
│   └── web/          # React SPA (port 5173)
├── packages/
│   ├── types/        # Shared TypeScript types
│   ├── schemas/      # Shared Zod validation schemas
│   ├── utils/        # Shared utility functions
│   └── config/       # Shared configs
├── docker/           # Dockerfiles + docker-compose
└── .github/workflows/ # CI/CD workflows
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 15+ (or Docker)

### 1. Clone and install

```bash
git clone https://github.com/ashanr/budgetly-.git
cd budgetly-
pnpm install
```

### 2. Start PostgreSQL

```bash
docker compose -f docker/docker-compose.yml up postgres -d
```

### 3. Configure environment

```bash
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env with your settings
```

### 4. Run database migrations

```bash
pnpm db:generate
pnpm db:migrate
```

### 5. Start development servers

```bash
pnpm dev
```

- API: http://localhost:3001
- Web: http://localhost:5173
- Swagger docs: http://localhost:3001/docs

## Docker (full stack)

```bash
docker compose -f docker/docker-compose.yml up
```

## API Overview

All endpoints are prefixed with `/api/v1/`.

| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/register | Register new user |
| POST | /auth/login | Login |
| POST | /auth/refresh | Refresh access token |
| POST | /auth/logout | Logout |
| GET | /expenses | List expenses (paginated, filterable) |
| POST | /expenses | Create expense |
| PATCH | /expenses/:id | Update expense |
| DELETE | /expenses/:id | Delete expense |
| GET | /income | List income |
| POST | /income | Create income |
| GET | /budgets | List budgets with spend tracking |
| POST | /budgets | Create budget |
| GET | /analytics/summary | Monthly summary |
| GET | /analytics/categories | Spending by category |
| GET | /analytics/trends | Monthly trends |
| GET | /analytics/heatmap | Daily spending heatmap |
| GET | /backup/export | Export data as JSON |
| GET | /backup/export/csv | Export expenses as CSV |

## Environment Variables

See `apps/api/.env.example` for all required environment variables.

## License

MIT
A clean, minimal personal expense tracker to log, categorize, and visualize daily spending. Built with HTML, CSS, and JavaScript.
