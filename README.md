# Employee Management System

Full-stack Employee Management System built with **Express 5 + Prisma 7 + PostgreSQL** and **Angular 21 + Angular Material + NgRx Signals**.

## Structure

- `backend/` — Express + TypeScript REST API ([Backend README](./backend/README.md))
- `frontend/` — Angular SPA ([Frontend README](./frontend/README.md))

## Prerequisites

- **Node.js** & **npm**
- **PostgreSQL** (with an empty database created)

## Quick Start

### 1. Backend
```powershell
cd backend
npm install
Copy-Item .env.example .env
```
Fill in all values in `backend/.env` (none can be blank; set `CLIENT_URL` to match your frontend origin, e.g. `http://localhost:4200`).

```powershell
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run dev
```
Verify at `http://localhost:3000/health`.

### 2. Frontend
```powershell
cd frontend
npm install
npm start
```
Open `http://localhost:4200`. *(If using a custom port like `--port 4300`, update `CLIENT_URL` in `backend/.env` and restart the backend.)*

### 3. Sign Up & Sign In
Register at `/sign-up` (select `Admin` for full access to Employees, Departments, and Designations), save the generated Employee ID (e.g. `E0001`), and sign in at `/sign-in`.
