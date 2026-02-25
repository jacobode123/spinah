# SEO Readiness Checker

A modern web-based SEO scanning tool that analyzes any webpage and returns a detailed, structured report with a score from 0–100.

Built with **React 18 + TypeScript + Vite + TailwindCSS** on the frontend and **Vercel Serverless Functions + Cheerio** on the backend.

---

## Features

- **24 SEO checks** across 6 categories: Meta Tags, Open Graph, Twitter Cards, Content Structure, Technical SEO, and Performance
- **Score 0–100** with Excellent / Good / Poor ratings
- **Clean modern UI** — responsive, card-based layout with animated transitions
- **Vercel-native** — no Express server, pure serverless functions
- **Production-ready** error handling, timeouts, and input validation

---

## Project Structure

```
seo-readiness-checker/
│
├── api/                        # Vercel Serverless Functions
│   ├── scan.ts                 # POST /api/scan — main SEO analysis endpoint
│   └── health.ts               # GET /api/health — health check
│
├── frontend/                   # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx      # Gradient header with branding
│   │   │   ├── ScanForm.tsx    # URL input form with loading state
│   │   │   └── ReportView.tsx  # Full report with score ring and check cards
│   │   ├── types/
│   │   │   └── seo.ts          # Shared TypeScript types and constants
│   │   ├── App.tsx             # Root component with state management
│   │   ├── main.tsx            # React DOM entry point
│   │   └── index.css           # Tailwind directives + custom styles
│   ├── index.html              # HTML template
│   ├── package.json
│   ├── vite.config.ts          # Vite config with dev proxy
│   ├── tailwind.config.js      # Custom theme (colors, fonts, animations)
│   └── postcss.config.js
│
├── package.json                # Root package with API dependencies
├── tsconfig.json               # TypeScript config for API functions
├── vercel.json                 # Vercel build + routing configuration
└── README.md
```

---

## Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd seo-readiness-checker

# Install root dependencies (API)
npm install

# Install frontend dependencies
cd frontend && npm install && cd ..
```

---

## Local Development

### Option 1: Vercel CLI (recommended)

```bash
# Install Vercel CLI globally
npm i -g vercel

# Run the full stack locally
vercel dev
```

This serves both the frontend and API functions together, matching production behavior.

### Option 2: Run separately

**Terminal 1 — Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 2 — API:**
You'll need `vercel dev` or another method to serve the `/api` functions locally.

The frontend Vite config includes a proxy that forwards `/api` requests to `localhost:3001` during development.

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | No | `/api` | API base URL (only change for non-Vercel deployments) |

For local development with Vercel CLI, no environment variables are needed.

---

## Deployment on Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

### 2. Import in Vercel

1. Go to [vercel.com](https://vercel.com) and click **"New Project"**
2. Import your GitHub repository
3. Vercel will auto-detect the `vercel.json` configuration
4. Click **Deploy**

The `vercel.json` configures:
- **Build command:** `cd frontend && npm install && npm run build`
- **Output directory:** `frontend/dist`
- **Framework:** Vite
- **API functions:** Auto-detected from `api/` directory

### 3. Verify

- Visit your deployment URL
- Enter a URL (e.g., `https://example.com`)
- You should see a full SEO report

---

## API Endpoints

### `POST /api/scan`

Analyzes a URL for SEO readiness.

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com",
    "scannedAt": "2025-02-25T12:00:00.000Z",
    "score": 75,
    "rating": "Good",
    "checks": {
      "title": { "status": "pass", "message": "Title length is optimal (42 chars).", "value": "Example Domain" },
      ...
    }
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Description of what went wrong."
}
```

### `GET /api/health`

Returns API status.

---

## SEO Checks Performed

| Category | Checks |
|---|---|
| **Basic Meta Tags** | Title, Meta Description, Viewport, Canonical, Robots, Charset, Language |
| **Open Graph** | og:title, og:description, og:image, og:url, og:type |
| **Twitter Card** | twitter:card, twitter:title, twitter:description, twitter:image |
| **Content Structure** | H1 Presence, Multiple H1 Warning, Heading Hierarchy |
| **Technical SEO** | HTTPS, JSON-LD Structured Data, Image Alt Attributes |
| **Performance** | Page Load Time, Page Size |

---

## Scoring

- **Pass** = 1 point
- **Warning** = 0.5 points
- **Fail** = 0 points

Final score: `(earned / total) × 100`

| Score | Rating |
|---|---|
| 80–100 | Excellent |
| 60–79 | Good |
| Below 60 | Poor |

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, TailwindCSS
- **Backend:** Vercel Serverless Functions, TypeScript, Cheerio
- **Deployment:** Vercel

---

## License

MIT
