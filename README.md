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

