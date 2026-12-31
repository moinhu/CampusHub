# CampusHub
Campus event management and registration system. React 18 + Vite + Tailwind, Express 5, Sequelize, MySQL or PostgreSQL.

## Features
- Student signup/login, event discovery and categories, real seat availability, registration questions, confirmed/waitlisted registrations, QR entry passes and cancellation.
- Club membership-based authorization, event creation wizard, poster upload (up to 2 MB), editing before registration, cancellation, venue conflict detection, participant CSV, analytics and QR attendance.
- Faculty event approval/rejection; administrator role, club/membership, venue, analytics and calendar management.
- Signed entry passes; public signup is student-only. Event and venue locks protect registration/booking concurrency. Entry passes must be scanned during an approved event.

## Run locally
1. Install Node 22.12+ (or Node 24) and MySQL 8 or PostgreSQL.
2. Create an empty database named `campushub`. Copy `backend/.env.example` to `backend/.env`. Fill the MySQL settings or set `DATABASE_URL` for PostgreSQL. Use a fresh, random JWT secret (e.g. `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
3. In **backend**: `npm ci`, then `npm run dev`. API health is `http://localhost:4000/api/health`.
4. In **frontend**: `npm ci`, then `npm run dev`. Open `http://localhost:5173`.
5. For first admin, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your private backend environment (at least 8 characters; use a strong unique password) and run `npm run create-admin`. Alternatively the server bootstraps an initial admin on startup if both variables are set and no admin exists. Remove the bootstrap password after startup.
6. Sign in as admin. Add a venue; create a club; have an organizer and faculty sign up as students and grant their corresponding roles; assign the organizer to the club in the Clubs tab. Organizer submits an event, faculty/admin approves it, student registers, organizer scans pass during event.

Existing MySQL databases: back up first. The new schema adds JSON registration questions/answers, unique indexes, and a larger poster column. On a backed-up local database, start once with `DB_SYNC_ALTER=true` (resolve pre-existing duplicate attendance/registrations before migration), then disable it. Production defaults to non-destructive `sync()`. A new hosted DB is empty; existing local data is not automatically migrated.

## Deploy
Existing Render web service:
- root directory: `backend`
- build command: `npm ci`
- start command: `npm start`
- health check: `/api/health`
- environment: set `DATABASE_URL` to the hosted PostgreSQL **internal** URL in the same region/workspace, or supply the five remote MySQL variables. Set a fresh `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CORS_ORIGINS` to the exact frontend origin (comma-separated if needed). Do not use a laptop's localhost database. Render provides PORT.
- optional bootstrap: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` once; remove password after verifying.
- PostgreSQL with external TLS: provider-specific verified TLS settings are required; `DB_SSL=true` enforces certificate verification.

Vercel frontend: set root directory `frontend`, framework Vite, build command `npm run build`, output `dist`, and `VITE_API_URL=https://your-backend.onrender.com/api`. Redeploy after changing a Vite variable. SPA rewrites are configured in `frontend/vercel.json`. Use HTTPS for camera access.

Posters and operational data use SQL in this release instead of requiring an additional MongoDB server. MongoDB-based activity logs/notifications and club discussions are future extensions, not required for the core workflow.

## Tests
In backend: `npm test` runs validation tests. Set `TEST_DATABASE_URL` to a dedicated **disposable** PostgreSQL database with a name ending in `_test` to run the end-to-end test (it resets that database's tables). Tests exercise unauthorized privileges, signup/login, organizer membership, venue booking, approval, concurrent seat allocation, waitlist promotion, signed QR attendance, duplicate scans, analytics, and hash redaction.
In frontend: `npm run build` performs the production build.

## Project structure
```
backend/src/{config,models,routes,controllers,services,middleware,utils}
frontend/src/{api,context,components,pages,router,utils}
```
Never commit .env or passwords. Rotate any credentials previously shared or used in development. QR tokens and sessions are signed with the JWT secret; rotating it invalidates old sessions and reissues passes on next dashboard load.
