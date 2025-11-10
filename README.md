# Safe URL

React + Node/Express + MongoDB service to analyze URLs for safety using VirusTotal, Google Safe Browsing, and urlscan.io. Paste one or more URLs to scan; the app computes per-link verdicts and an overall score.

## Stack
- Frontend: React (Vite)
- Backend: Node.js, Express, Mongoose
- DB: MongoDB (Atlas recommended)
- External: VirusTotal, Google Safe Browsing, urlscan.io

## Quick start

1. Backend
   - Copy env and install deps
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env and set MONGODB_URI and any API keys you have
   npm install
   npm run dev
   ```
   - Health check: GET http://localhost:4000/api/health

2. Frontend
   ```bash
   cd ../frontend
   npm install
   # Optional: create .env and set VITE_API_BASE=http://localhost:4000/api
   npm run dev
   ```
   - Open the printed Vite URL (defaults to http://localhost:5173). The app proxies API calls to the backend if VITE_API_BASE not set and proxy is configured.

## Environment variables
See `backend/.env.example` for full list. Minimum required:
- `MONGODB_URI` – your MongoDB connection string
- API keys (optional but recommended): `VT_API_KEY`, `GSB_API_KEY`, `URLSCAN_API_KEY`

## API
- `POST /api/scan` body `{ url: string }` → returns saved scan doc with `verdict`, `confidence`, `indicators`, `reasons`
- `GET /api/scan/:id` → returns a single scan
- `GET /api/history?page=1&limit=10` → recent scans

## Notes
- Caching: in-memory TTL + Mongo reuse within `CACHE_TTL_SECONDS`.
- Rate limits: minimal in-memory limiter.
- urlscan screenshots: initial submit is immediate; we poll a few times; for production, offload to a worker queue.
- Privacy: URLs are sent to third-party services when those keys are provided; disclose to users.

## Deploy
- Frontend: Vercel/Netlify
- Backend: Render/Heroku/AWS
- DB: MongoDB Atlas

## License
MVP for learning purposes. Verify each API's ToS before production use.
