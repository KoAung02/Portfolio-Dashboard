# Portfolio Management Dashboard

A full-stack web application for managing investment portfolios, built for the Manulife Technology Industrial Placement Program 2026 assessment.

## Features

- **User Authentication** — Register, login, and logout with JWT (JSON Web Tokens)
- **Portfolio Overview** — Dashboard with total value, cost basis, gain/loss, and overall return
- **Asset Allocation Chart** — Donut chart breaking down stocks, bonds, and mutual funds
- **Investment Management** — Add, edit, and delete investments with real-time performance metrics
- **Transaction History** — Buy/sell transaction log with automatic quantity updates

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript, Tailwind CSS, Recharts |
| Backend | FastAPI (Python), SQLAlchemy ORM |
| Database | PostgreSQL 16 |
| Auth | JWT via python-jose + passlib |
| DevOps | Docker + Docker Compose |

## Getting Started

### Prerequisites
- Docker Desktop installed and running

### Run with Docker Compose

```bash
git clone https://github.com/KoAung02/Portfolio-Dashboard.git
cd Portfolio-Dashboard
docker compose up --build
```

Then open **http://localhost:3000** in your browser.

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Stop the application

```bash
docker compose down
```

> **Note:** Use `docker compose down -v` to also delete the database volume.

## Project Structure

```
portfolio-dashboard/
├── backend/
│   ├── app/
│   │   ├── routers/        # API route handlers
│   │   ├── models.py       # SQLAlchemy database models
│   │   ├── schemas.py      # Pydantic request/response schemas
│   │   ├── auth.py         # JWT authentication logic
│   │   ├── database.py     # Database connection
│   │   └── main.py         # FastAPI application entry point
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/          # Dashboard, Investments, Transactions, Login, Register
│   │   ├── components/     # Navbar, InvestmentModal, ProtectedRoute
│   │   ├── contexts/       # Auth context
│   │   ├── services/       # Axios API client
│   │   └── types/          # TypeScript interfaces
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/investments/` | List all investments |
| POST | `/api/investments/` | Add new investment |
| PUT | `/api/investments/{id}` | Update investment |
| DELETE | `/api/investments/{id}` | Delete investment |
| GET | `/api/transactions/` | List all transactions |
| POST | `/api/transactions/` | Add buy/sell transaction |
| GET | `/api/portfolio/summary` | Get portfolio summary |
