# Fitflow — Fitness Tracker

A responsive fitness tracker with a React/Vite frontend and a small Express API backend. Your profile name, daily step count, and workouts are stored on the server in `server/data/fitness.json`, so they persist across refreshes and restarts on the same machine.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Vite prints the frontend URL (usually http://localhost:5173); the API runs on http://127.0.0.1:3001. The Vite development server proxies `/api` requests to the backend. `npm run build` creates the frontend production bundle.

## What works

- Edit and save the profile name
- Add and delete today's workouts
- Update today's step count in +500-step increments
- Calories and workout totals update from saved workout entries
- Server-side validation for profile, step, and workout data
- Data persists in a local JSON file across refreshes and server restarts

## API

- `GET /api/health` — health check
- `GET /api/dashboard` — today's profile and activity summary
- `PUT /api/profile` — update the profile name (`{ "name": "..." }`)
- `PATCH /api/steps` — set today's steps (`{ "steps": 500 }`)
- `POST /api/workouts` — add a workout (`name`, `type`, `duration`, `calories`)
- `DELETE /api/workouts/:id` — delete one of today's workouts

## Storage and deployment note

This starter backend is designed for one person running the app locally. The JSON file is created automatically, is intentionally ignored by Git, and should be backed up if you need to keep its data. It does not include accounts or authentication, so do not expose this API publicly or use it for multiple users as-is. A hosted multi-user version needs authentication, per-user data isolation, HTTPS, and a production database.
