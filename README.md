# 🛡️ CyberAnalyzer — Website Security & OSINT Dashboard

### An AI-Powered OSINT Platform for Comprehensive Website Security, Infrastructure, and Intelligence Analysis

> Analyze websites with AI-driven insights, Open Source Intelligence (OSINT), Machine Learning, and advanced security analysis through a unified, high-performance dashboard.

---

## Overview

**CyberAnalyzer** (Website Security & Intelligence Analyzer) is a full-stack cybersecurity and intelligence platform built with **Python (Flask)** and **React + TypeScript** that centralizes website reconnaissance and security analysis into one fast, unified application. Instead of using multiple independent tools for SSL inspection, DNS lookup, WHOIS analysis, HTTP security validation, phishing detection, server information, and historical website investigation, this platform combines 17 concurrent modules into a single, sleek dark-mode dashboard.

The backend exposes modular REST APIs with in-memory caching and rate limiting, while the frontend delivers a responsive interface with instant loading, security scores, scan history, and PDF export capabilities.

---

## Key Features

### 🔒 Security Audit
- **Website Status & Latency**: Real-time HTTP availability and response latency measurement.
- **SSL/TLS Certificate Analysis**: Validity, expiration countdown, certificate issuer, subject, and fingerprints.
- **HTTP Security Header Audit**: Verification of strict headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy).
- **HSTS Verification**: Strict-Transport-Security enforcement check.
- **Open Port Detection**: Rapid non-intrusive scan of standard service ports (80, 443, 22, 21, 25, 3306).
- **Phishing URL Detection**: Rule-based heuristics and machine learning indicators.

### 🌐 Domain Intelligence & OSINT
- **DNS Records Lookup**: Concurrent resolution of A, AAAA, MX, NS, and TXT records.
- **WHOIS Registration**: Registrar, creation date, expiration, and domain lifespan.
- **Server Information & Geolocation**: Hosting provider, ASN, organization, country, and IP location.
- **IP Resolution**: Forward and reverse DNS mapping.
- **Associated Subdomains**: Rapid sweep of common subdomains and hostnames.
- **Traceroute**: Optimized hop-by-hop network routing trace.

### ⚡ Performance & History
- **Wayback Machine Stats**: Historical snapshot count, first snapshot, and latest snapshot date.
- **Carbon Footprint Estimation**: Web page carbon emissions calculation with eco ratings (A+ to F).
- **PageRank**: Open PageRank score and global traffic metrics.

### 🎨 Visual & Intelligence
- **Website Screenshot & Favicon**: Headless Chromium screenshot generation and automatic logo extraction.
- **AI Domain Intelligence**: Automated description and metadata extraction.
- **Scan History**: LocalStorage persistence storing the last 20 domain security scans.
- **Overall Security Score**: Dynamic 0–100 security grade calculation with interactive gauge.
- **PDF Report Export**: One-click printable PDF security audit reports.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend**: Python 3, Flask, Flask-CORS, dnspython, python-whois, Playwright
- **Storage & State**: Browser LocalStorage for scan history, in-memory caching (5-minute TTL) with rate-limiting

---

## Quick Start

Running the app is a single step:

```bash
# 1. Install dependencies (first time only)
npm install
pip install -r requirements.txt

# 2. Start the development server
npm run dev
# or double-click start.bat
```

> **⚡ Automated Backend Management**: Running `npm run dev` (or `start.bat`) automatically checks if the Python Flask backend is running on port 5000 and starts it for you if it isn't. You never need to manually start the backend in a separate terminal!
>
> If you want to run the backend silently in the background, you can double-click `start-backend-silent.vbs`.

---

## Project Structure

```text
OSINT/
├── api/
│   ├── app.py                  # Central Flask API & routing
│   ├── dns_records.py          # Parallel DNS lookups
│   ├── dns_associated_hosts.py # Subdomain sweep
│   ├── http_security.py        # Header audit
│   ├── hsts.py                 # HSTS verification
│   ├── Ssl.py                  # SSL certificate fetch & validation
│   ├── up_or_down.py           # Website status & latency
│   ├── trace_route.py          # Traceroute hops
│   ├── open_ports.py           # Port scanner
│   ├── server_info.py          # Geolocation & IP info
│   ├── domain_details_whois.py # WHOIS parsing
│   ├── archive.py              # Wayback Machine archive
│   ├── carbon.py               # Sustainable web carbon footprint
│   ├── page_rank.py            # Open PageRank
│   ├── screenshot.py           # Playwright screenshot & logo
│   ├── Machine_Learning.py     # Phishing detection
│   └── Artificial_Intelligence.py # AI description & fallback
├── src/
│   ├── components/             # 13 modular result formatters & cards
│   ├── pages/Dashboard/        # Dashboard layout, state, score gauge
│   └── context/                # Toast notifications
├── scripts/
│   └── dev.js                  # Unified startup & backend check orchestrator
├── public/                     # Static assets & SVG favicon
├── requirements.txt
├── package.json
└── vite.config.ts
```

---

## Environment Variables (Optional)

Create a `.env` file in the project root:

```env
OPENROUTER_API_KEY=your_key_here   # Optional — for AI domain descriptions
```

*(If not provided, the AI module automatically falls back to meta description analysis).*

---

## API Endpoints

| Method | Endpoint | Param | Purpose |
|--------|----------|-------|---------|
| GET | `/api/health` | None | Instant backend availability check (<5ms) |
| GET | `/api/status` | `url` | Website online status & response latency |
| GET | `/api/ssl` | `url` | SSL/TLS certificate details & validity |
| GET | `/api/http_security` | `url` | Security headers audit |
| GET | `/api/hsts` | `url` | HSTS enforcement check |
| GET | `/api/phishing` | `url` | ML phishing vulnerability assessment |
| GET | `/api/dns` | `domain` | DNS records (A, AAAA, MX, NS, TXT) |
| GET | `/api/whois` | `domain` | WHOIS domain registration info |
| GET | `/api/ip` | `domain` | IP address resolution |
| GET | `/api/open_ports` | `domain` | Port scan check (80, 443, 22, 21, 25, 3306) |
| GET | `/api/server_info` | `domain` | Geolocation and ASN details |
| GET | `/api/traceroute` | `domain` | Network traceroute |
| GET | `/api/associated_hosts` | `domain` | Subdomain enumeration |
| GET | `/api/wayback` | `url` | Wayback Machine archive count & timeline |
| GET | `/api/carbon` | `url` | Web carbon footprint & eco rating |
| GET | `/api/page_rank` | `domain` | PageRank and traffic stats |
| GET | `/api/screenshot` | `url` | Site screenshot & logo capture |
| GET | `/api/domain_details` | `domain` | AI-generated domain analysis |

---

## Author

**Likethan K J**
- AI & Data Science Student
- Full Stack Developer
- Cybersecurity Enthusiast

If you find this project useful, consider giving it a ⭐ on GitHub!

---

## License

MIT License
