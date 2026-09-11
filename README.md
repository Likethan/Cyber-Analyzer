# CyberAnalyzer — Website OSINT & Security Dashboard

A full-stack OSINT toolkit for quick domain/URL security analysis. Built with a React + TypeScript frontend and a Python Flask backend, it runs 17 parallel checks and presents results in a modern dark-mode dashboard.

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Python 3, Flask, Flask-CORS |
| Animations | Framer Motion |
| DNS | dnspython |
| ML Phishing | Rule-based heuristics (Machine_Learning.py) |
| Screenshots | Playwright (headless Chromium) |

---

## Features

- **17 OSINT modules** run concurrently per domain
- SSL certificate inspection (expiry, issuer, PEM)
- HTTP security headers audit (CSP, HSTS, X-Frame-Options…)
- DNS records (A, AAAA, MX, NS, TXT) via parallel queries
- WHOIS registration & domain lifespan
- Open port scan (80, 443, 22, 21, 25, 3306)
- Server geolocation via ipinfo.io
- Traceroute (no reverse DNS — fast)
- Subdomain sweep (parallelized)
- Wayback Machine archive stats
- Carbon footprint estimation + eco rating (A+→F)
- Page rank & global traffic rank
- Phishing detection (heuristics)
- AI domain description
- Website screenshot + favicon capture
- Scan history (localStorage, last 20 scans)
- Security score gauge (0–100)
- PDF export via browser print

---

## Quick Start
 
Running the app is now a single step:
 
```bash
npm run dev
# or double-click start.bat
```
 
> **Automatic Backend Management**: Running `npm run dev` (or `start.bat`) automatically checks if the Python Flask backend is running on port 5000 and starts it for you if it isn't. You never need to manually start the backend in a separate terminal!
 
If you ever want to run the backend in the background silently without a terminal, you can also double-click `start-backend-silent.vbs`.

---

## Project Structure

```
OSINT/
├── api/
│   ├── app.py                  # Flask routes & caching
│   ├── dns_records.py          # Parallel DNS lookups
│   ├── dns_associated_hosts.py # Subdomain sweep
│   ├── http_security.py        # Header audit
│   ├── hsts.py                 # HSTS check
│   ├── Ssl.py                  # SSL certificate fetch
│   ├── up_or_down.py           # Status check
│   ├── trace_route.py          # Traceroute
│   ├── open_ports.py           # Port scanner
│   ├── server_info.py          # Geo + IP info
│   ├── domain_details_whois.py # WHOIS
│   ├── archive.py              # Wayback Machine
│   ├── carbon.py               # Carbon footprint
│   ├── page_rank.py            # Page rank
│   ├── screenshot.py           # Playwright screenshot
│   ├── Machine_Learning.py     # Phishing detection
│   └── Artificial_Intelligence.py # AI description
├── src/
│   ├── components/             # 13 formatter components
│   ├── pages/Dashboard/        # Main dashboard logic
│   └── context/                # Toast context
├── requirements.txt
└── package.json
```

---

## Environment Variables

Create a `.env` file in the project root:

```env
OPENROUTER_API_KEY=your_key_here   # optional — for AI domain descriptions
```

Without the key, the AI module falls back to web scraping the target site's meta description.

---

## API Endpoints

| Method | Endpoint | Param |
|--------|----------|-------|
| GET | `/api/status` | `url` |
| GET | `/api/ssl` | `url` |
| GET | `/api/http_security` | `url` |
| GET | `/api/hsts` | `url` |
| GET | `/api/phishing` | `url` |
| GET | `/api/dns` | `domain` |
| GET | `/api/whois` | `domain` |
| GET | `/api/ip` | `domain` |
| GET | `/api/open_ports` | `domain` |
| GET | `/api/server_info` | `domain` |
| GET | `/api/traceroute` | `domain` |
| GET | `/api/associated_hosts` | `domain` |
| GET | `/api/wayback` | `url` |
| GET | `/api/carbon` | `url` |
| GET | `/api/page_rank` | `domain` |
| GET | `/api/screenshot` | `url` |
| GET | `/api/domain_details` | `domain` |

All endpoints include in-memory caching (5-min TTL) and rate limiting (100 req/min).

---

## License

MIT
