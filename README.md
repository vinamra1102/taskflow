# taskflow

A small task management app. React + Vite frontend, FastAPI + Postgres backend, deployed to Vercel.

## Stack

- **Frontend:** React 18, Vite, TypeScript, React Query v5, React Router v6, Axios, Zod
- **Backend:** FastAPI, SQLAlchemy (async) + asyncpg, Alembic, python-jose, passlib[bcrypt]
- **Database:** PostgreSQL (Supabase in production)

## Repo layout

```
frontend/   React app (Vite)
api/        FastAPI app (also the Vercel serverless entry)
vercel.json deployment config
```

## Prerequisites

- Node 18+
- Python 3.11+
- A Postgres database (local or Supabase)

## Local development

### 1. Database

Create a Postgres database. For Supabase: project → Settings → Database → Connection string (use the **session** pooler URL and replace `postgres://` with `postgresql+asyncpg://`).

### 2. Backend

```bash
cd api
python -m venv .venv
.venv\Scripts\activate          # PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy the env template at the repo root and fill it in:

```bash
cp ../.env.example ../.env
# edit ../.env — set DATABASE_URL and a real JWT_SECRET (use `openssl rand -hex 32`)
```

Run migrations (from `api/`, where `alembic.ini` lives):

```bash
alembic upgrade head
```

Start the API (from the repo root, so `.env` resolves and the `api.*` imports work):

```bash
uvicorn api.main:app --reload --port 8000
```

The API is at http://localhost:8000, OpenAPI docs at http://localhost:8000/docs.

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local   # VITE_API_URL defaults to http://localhost:8000
npm install
npm run dev
```

The app is at http://localhost:5173.

## Environment variables

Backend (`.env` at repo root):

| var | purpose |
| --- | --- |
| `DATABASE_URL` | async sqlalchemy url, e.g. `postgresql+asyncpg://user:pw@host:5432/db` |
| `JWT_SECRET` | random 64-char string used to sign JWTs |
| `JWT_ALGORITHM` | defaults to `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | defaults to `15` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | defaults to `7` |
| `FRONTEND_ORIGIN` | CORS allowlist, e.g. `http://localhost:5173` |

Frontend (`frontend/.env.local`):

| var | purpose |
| --- | --- |
| `VITE_API_URL` | base URL of the API |

## Auth model

- Access token: short-lived JWT (15 min default), held in memory by `AuthContext`. Never written to localStorage.
- Refresh token: longer-lived JWT (7 days default), set as an httpOnly + Secure + SameSite=Strict cookie scoped to `/api/auth`.
- On any 401 response, the axios interceptor calls `/api/auth/refresh`, swaps in the new access token, and retries the original request once.

## Deploying to Vercel

1. Push to GitHub.
2. Import the repo in Vercel. Framework preset: **Other**.
3. Set environment variables in the Vercel project:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `FRONTEND_ORIGIN` — set this to your deployed URL, e.g. `https://taskflow.vercel.app`
   - `VITE_API_URL` — set this to the same deployed URL (the rewrite in `vercel.json` routes `/api/*` to the Python function)
4. Run migrations against the production database manually:
   ```bash
   DATABASE_URL=... alembic upgrade head
   ```
5. Deploy.

The `vercel.json` build command builds the Vite app into `frontend/dist` and exposes `api/index.py` as a serverless function for any `/api/*` request.

## Useful commands

```bash
# new migration after editing models
cd api && alembic revision --autogenerate -m "describe change"

# typecheck the frontend
cd frontend && npm run typecheck
```
