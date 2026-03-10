# Frontend Deployment (Vercel)

## Runtime
- Framework: Next.js
- Package manager: pnpm

## Vercel Project Setup
- Root directory: `.` (this repo root)
- Install command: `pnpm install --frozen-lockfile`
- Build command: `pnpm build`
- Output: auto-detected by Vercel for Next.js

## Required Environment Variables
- `NEXT_PUBLIC_API_BASE_URL` = URL of your Render backend (for example, `https://your-backend.onrender.com`)

## Optional Environment Variables
- `NEXT_PUBLIC_SESSION_IDLE_MINUTES`
- `NEXT_PUBLIC_TIMETABLE_POLL_MS`
- `NEXT_PUBLIC_GENERATION_MAX_DURATION_MS`
- `NEXT_PUBLIC_GENERATION_STALE_TIMEOUT_MS`
