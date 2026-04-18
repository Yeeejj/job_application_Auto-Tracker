# JobPilot

A job application tracker with smart scoring, O*NET skill intelligence, and visual analytics.

## Features

- **Application Tracking** — Track applications through every stage (Applied → Screening → Interview → Offer)
- **Match Scoring** — 3-metric scoring: keyword match, experience alignment, contextual fit
- **Resume Tailoring** — One-click resume bullet point optimization for specific job descriptions
- **O\*NET Integration** — SOC code mapping, skill gap analysis, and technology requirements
- **BLS Outlook** — Employment projections and median pay data
- **Dashboard** — Funnel chart, skill heatmap, score vs. response rate visualization
- **Follow-up Reminders** — Automated nudges for stale applications

## Tech Stack

- **Frontend** — React (Vite), Recharts, Zustand, React Router
- **Backend** — Supabase (Auth, PostgreSQL, RLS, Edge Functions)
- **API** — Vercel Serverless Functions
- **Data Sources** — O\*NET API, BLS API

## Setup

1. Clone the repo
2. `npm install`
3. Copy `.env.example` to `.env` and fill in your keys
4. Run `supabase/schema.sql` in your Supabase SQL editor
5. `npm run dev`

## Deploy

```bash
vercel
```

## License

MIT
