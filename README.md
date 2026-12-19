# KhetSathi – Smart Farming Made Simple

KhetSathi is a simple, welcoming, bilingual (**English & Hindi**) agricultural platform built for everyday Indian farmers, including hill farmers in Himachal Pradesh and North India.

## Main Features

- **Realistic Countryside Welcome & Integrated Auth**: Full-screen morning meadow landscape with gentle animations, integrated Clerk **Login**, **Create Account**, **Forgot Password**, and email verification.
- **Mandatory Legal Consent**: Create Account requires explicit agreement to the **Terms & Conditions** and **Privacy Policy**, with an in-place scrollable reader modal and server-side timestamp persistence.
- **Bilingual Crop Guide**: Season, soil, sowing, irrigation, fertilizer, harvest, and common disease guidance for major Indian and hill crops.
- **Live Weather & 7-Day Forecast**: Powered by **Open-Meteo** with simple daily farming tips based on rain, wind, heat, cold, and humidity.
- **Official Mandi Prices**: Integrates with **Government of India data.gov.in (AGMARKNET)** with Himachal Pradesh mandis prioritized. Never displays estimated or fabricated prices.
- **Crop Problem Help**: Simple symptom checklist and safe first-step guidance for common crop issues with KVK reminders.
- **My Farm Notebook**: Optional crop diary to save sowing dates, irrigation and fertilizer reminders, and harvest notes per account.
- **Government Schemes & Farming Tips**: Easy-to-read summaries of Central and Himachal Pradesh farmer schemes with official portal links.
- **Informational & Policy Pages**: About Us, Contact Us, Privacy Policy, and Terms & Conditions.

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Wouter, TanStack Query, Lucide Icons
- **Backend**: Node.js, Express 5, TypeScript, Zod, Pino HTTP logging, custom sliding-window rate limiting
- **Authentication**: Clerk (`@clerk/react` & `@clerk/express`)
- **Database**: PostgreSQL with Drizzle ORM (`lib/db`)
- **External APIs**: Open-Meteo (weather), Government of India `data.gov.in` AGMARKNET (optional live mandi prices)

## Project Structure

```text
artifacts/
  khetsathi/     # React + Vite frontend
  api-server/    # Express backend API & static production host
lib/
  api-spec/      # OpenAPI spec
  api-zod/       # Shared Zod validation schemas
  api-client-react/ # Generated React Query API client
  db/            # PostgreSQL + Drizzle ORM schema & connection
scripts/         # Utility scripts
```

## Getting Started

### 1. Install Dependencies

This monorepo uses `npm` / `bun` workspaces:

```bash
bun install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` in the repository root and fill in your credentials. **Never commit `.env` to GitHub.**

```bash
cp .env.example .env
```

| Variable | Side | Required | Purpose |
| --- | --- | --- | --- |
| `PORT` | Server | Optional | Server port (defaults to `3000`). |
| `APP_URL` | Server | Production | Canonical deployed URL for CORS allowlisting. |
| `ALLOWED_ORIGINS` | Server | Optional | Comma-separated additional allowed origins for CORS. |
| `DATABASE_URL` | Server | Recommended | PostgreSQL connection string (falls back to in-memory store if unset). |
| `VITE_CLERK_PUBLISHABLE_KEY` | Client | Yes (for Auth) | Public Clerk publishable key (`pk_test_...` or `pk_live_...`). |
| `CLERK_PUBLISHABLE_KEY` | Server | Yes (for Auth) | Matching Clerk publishable key for Express middleware. |
| `CLERK_SECRET_KEY` | Server | Yes (for Auth) | Private Clerk secret key (`sk_test_...` or `sk_live_...`). |
| `VITE_CLERK_PROXY_URL` | Client | Optional | Clerk Frontend API proxy URL (only for production custom-domain deployments). |
| `DATA_GOV_IN_API_KEY` | Server | Optional | API key from [data.gov.in](https://data.gov.in/) for live AGMARKNET mandi rates. |

### 3. Push Database Schema

When `DATABASE_URL` is configured:

```bash
bun run --cwd lib/db push
```

Creates the `farm_crops`, `farm_activities`, `contact_messages`, and `terms_acceptances` tables with a foreign-key cascade from `farm_activities.crop_id` to `farm_crops.id`.

## Development Commands

```bash
# Start backend + Vite frontend middleware on port 3000
npm run dev

# Run TypeScript checks across all workspaces
npm run typecheck
```

## Production Build & Run

```bash
# Build frontend (artifacts/khetsathi/dist/public) and backend (artifacts/api-server/dist/index.mjs)
npm run build

# Start production server (serves both /api/* and built frontend SPA)
npm start
```

## API Configuration Notes

- **Open-Meteo Weather**: Works out of the box with no API key required.
- **AGMARKNET Mandi Prices (Optional)**: Register for a free API key at [data.gov.in](https://data.gov.in/), request access to resource `9ef84268-d588-465a-a308-a864a43d0070`, and set `DATA_GOV_IN_API_KEY` on the server. When unset, KhetSathi honestly shows an unavailable notice instead of fabricating prices.
- **Clerk Authentication**: Create a Clerk application, enable Email + Password sign-in (and email verification / password reset as desired), and configure the three Clerk variables above.

## Security Notes

- Keep all private keys (`CLERK_SECRET_KEY`, `DATABASE_URL`, `DATA_GOV_IN_API_KEY`) strictly in server-side environment variables.
- Never commit `.env`, `.env.local`, or credential files to version control.
- Rotate any credentials immediately if they are ever accidentally exposed in logs, screenshots, or commits.
- Protected endpoints enforce server-side authentication, resource ownership checks, strict input validation, CORS allowlisting, security headers, and rate limiting.

## Deployment Checklist

1. Provision a managed PostgreSQL database and run `bun run --cwd lib/db push`.
2. Set all required server and client environment variables in your hosting provider's secrets/environment settings.
3. Set `NODE_ENV=production` and `APP_URL=https://your-domain.com`.
4. Build with `npm run build` and start with `npm start`.
5. Confirm `GET /api/healthz` returns `{"status":"ok"}`.
