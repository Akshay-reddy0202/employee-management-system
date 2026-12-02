# Backend — Employee Management System API

Express 5 + TypeScript REST API using **Prisma 7** (`@prisma/adapter-pg`), **PostgreSQL**, **Zod**, **JWT** (with HTTP-only refresh cookies), **Nodemailer**, and **Cloudinary**.

## Structure

```text
backend/
├── prisma/             # schema.prisma & PostgreSQL migrations
├── prisma7.config.ts   # Prisma 7 CLI config
└── src/
    ├── config/         # env validation, Prisma client, cookie options
    ├── middleware/     # auth, authorize, validate, upload, rate-limit, error
    ├── modules/        # auth, dashboard, departments, designations, employees, profile
    ├── services/       # email (SMTP) & cloudinary
    ├── utils/          # JWT, token-expiry, response/error helpers
    ├── app.ts          # Express app & route mounting
    └── server.ts       # DB connect & server startup
```

## Setup & Prisma Commands

```powershell
npm install
Copy-Item .env.example .env
```
Fill in all values in `backend/.env` (`src/config/env.ts` validates every variable at startup). Then run Prisma commands with `--config prisma7.config.ts`:

```powershell
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server (`tsx watch src/server.ts`) — restart manually after `.env` edits |
| `npm run build` | Run `prisma generate` and compile TypeScript to `dist/` |
| `npm start` | Run compiled production server (`node dist/server.js`) |

## Notes
- CORS allows only the exact `CLIENT_URL` origin with `credentials: true`.
- `JWT_REFRESH_EXPIRES` must use `s`, `m`, `h`, or `d` units (e.g. `7d`).
