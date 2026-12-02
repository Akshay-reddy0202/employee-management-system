# Frontend — Employee Management System

Angular 21 SPA built with **Angular Material**, **NgRx Signals**, **ECharts** (`ngx-echarts`), **ngx-toastr**, and **Vitest**.

## Structure

```text
frontend/
├── public/             # Static assets & favicon
└── src/
    ├── environments/   # environment.ts (local) & environment.prod.ts (prod)
    └── app/
        ├── core/       # guards, interceptors, services, constants, models
        ├── features/   # auth, dashboard, employees, departments, designations, profile (+ stubs)
        ├── layouts/    # auth-layout & dashboard-layout
        └── shared/     # reusable components, directives, pipes, validators, icons
```

## Setup & Scripts

```powershell
npm install
npm start
```
Open `http://localhost:4200` (or `npm start -- --port 4300` — keep `CLIENT_URL` in `backend/.env` aligned).

| Script | Description |
|---|---|
| `npm start` | Start Angular dev server (`ng serve`) |
| `npm run build` | Production build to `dist/` |
| `npm run watch` | Watch-mode development build |
| `npm test` | Run unit tests with Vitest |
| `npm run json-server` | Legacy mock server on port `3000` (do not run alongside the Express backend) |

## Environment Notes
- Local dev (`src/environments/environment.ts`) targets `http://localhost:3000/api`.
- `src/environments/environment.prod.ts` currently has a leading space in `apiUrl`—trim it before deploying a production build.
