# FeedBackPILOT

> Turn raw client feedback into polished, embeddable testimonials using Claude AI.

A testimonial collection web app where business owners share a link with their clients, who answer 3 guided questions. Claude transforms the answers into an authentic, polished testimonial that owners can embed anywhere with a one-line snippet.

## Features

- **Client submission form** — 3 guided questions with character counters (30–300) and speech-to-text support
- **AI-powered polishing** — raw answers transformed into authentic 60–100 word testimonials via Claude Sonnet 4
- **Embeddable widget** — copy a self-contained JavaScript snippet to paste anywhere
- **Owner dashboard** — manage all collected testimonials, mark favorites as featured
- **Authentication** — sign up, sign in, and forgot-password flows for the dashboard
- **Responsive design** — clean, minimal, mobile-first UI in DM Sans with a #6C63FF brand color

## Tech Stack

- **Frontend:** React 18 + Vite + React Router
- **Backend:** Express
- **AI:** Anthropic Claude Sonnet 4 API
- **Storage:** In-memory (demo) — swap for a database in production

## Getting Started

### Prerequisites

- Node.js 18 or higher
- An Anthropic API key from [console.anthropic.com](https://console.anthropic.com/)

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/feedback-pilot.git
cd feedback-pilot
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### Running Locally

**Development mode** (Vite dev server with hot reload + Express backend):

```bash
# Terminal 1 — backend
ANTHROPIC_API_KEY=sk-ant-... npm run server

# Terminal 2 — frontend with hot reload
npm run dev
```

Visit http://localhost:5173

**Production mode** (single server serves both API and built frontend):

```bash
ANTHROPIC_API_KEY=sk-ant-... npm start
```

Visit http://localhost:3001

## Routes

- `/` — landing page
- `/signup` — create account
- `/signin` — sign in
- `/forgot` — forgot-password flow
- `/submit/:linkId` — client testimonial form (no auth required)
- `/dashboard` — owner dashboard (protected)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/generate` | Generate polished testimonial from 3 raw answers |
| `GET` | `/api/testimonials` | List all collected testimonials |
| `PATCH` | `/api/testimonials/:id/toggle-featured` | Toggle the featured flag |

## Project Structure

```
feedback-pilot/
├── src/
│   ├── App.jsx          # All React components & routes
│   └── main.jsx         # React entry point
├── server.js            # Express API server
├── index.html           # HTML entry
├── vite.config.js       # Vite + dev proxy config
├── package.json
├── .env.example
└── .gitignore
```

## Roadmap

- [ ] Persistent database (Postgres/SQLite)
- [ ] Real authentication with JWT/sessions and hashed passwords
- [ ] Email notifications when testimonials are submitted
- [ ] Custom branding per business owner
- [ ] Multiple form templates and unique collection links per client

## License

MIT
