
# 🛡️ Website Security & Intelligence Analyzer

### An AI-Powered OSINT Platform for Comprehensive Website Security, Infrastructure, and Intelligence Analysis

> Analyze websites with AI-driven insights, Open Source Intelligence (OSINT), Machine Learning, and advanced security analysis through a unified dashboard.

---

# Overview

Website Security & Intelligence Analyzer is a full-stack cybersecurity platform built with **Python (Flask)** and **React + TypeScript** that centralizes website reconnaissance and security analysis into one application. Instead of using multiple independent tools for SSL inspection, DNS lookup, WHOIS analysis, HTTP security validation, phishing detection, server information, and historical website investigation, this platform combines them into a single dashboard.

The backend exposes modular REST APIs for every analysis module while the frontend presents the collected information through an interactive interface.

---

# Problem Statement

Website security assessment often requires switching between many different tools. This project solves that problem by integrating security analysis, networking, OSINT, AI, and Machine Learning into one centralized platform.

---

# Objectives

- Perform comprehensive website security assessment.
- Collect domain intelligence using OSINT.
- Detect phishing URLs using Machine Learning.
- Generate AI-powered domain insights.
- Visualize results in a modern dashboard.
- Provide modular REST APIs.

---

# Key Features

## Security
- Website Status
- SSL/TLS Certificate Analysis
- HTTP Security Header Analysis
- HSTS Verification
- Open Port Detection
- Phishing URL Detection

## Domain Intelligence
- DNS Lookup
- WHOIS Lookup
- Server Information
- IP Resolution
- Associated Hosts
- Traceroute

## Performance
- Wayback Machine History
- Website Carbon Footprint
- PageRank

## Visual Analysis
- Website Screenshot
- Website Logo Extraction

## Artificial Intelligence
- AI-generated Domain Insights
- Machine Learning-based Phishing Detection

---

# Technology Stack

## Frontend
- React
- TypeScript
- Tailwind CSS
- Framer Motion

## Backend
- Python
- Flask
- REST API

## AI & ML
- AI Domain Intelligence
- Machine Learning

## Networking
- DNS
- WHOIS
- SSL/TLS
- HTTP Headers
- HSTS
- Traceroute

---

# Project Workflow

User enters URL

↓

React Dashboard

↓

Flask REST APIs

↓

Security & Intelligence Modules

↓

AI / ML Analysis

↓

Unified Dashboard Results

---

# Architecture

Frontend → Flask API → Analysis Modules → External Services → Dashboard

Modules:
- SSL
- DNS
- WHOIS
- HTTP Security
- HSTS
- Open Ports
- Server Information
- IP Lookup
- Traceroute
- Associated Hosts
- Wayback
- Carbon
- PageRank
- Screenshot
- AI Domain Analysis
- Phishing Detection

---

# Project Structure

```text
Website-Security-Intelligence-Analyzer/
├── backend/
│   ├── app.py
│   ├── modules/
│   ├── screenshots/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── assets/
└── README.md
```

# Installation

## Clone

```bash
git clone https://github.com/<your-username>/<repository>.git
cd <repository>
```

## Backend

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

## Frontend

```bash
npm install
npm run dev
```

---

# Docker

```bash
docker compose build
docker compose up -d
```

(Create Docker support if not yet added.)

---

# Environment Variables

```env
GEMINI_API_KEY=
PAGE_RANK_API_KEY=
SECRET_KEY=
```

---

# API Endpoints

| Endpoint | Purpose |
|----------|---------|
| /api/status | Website availability |
| /api/ssl | SSL certificate |
| /api/http_security | Security headers |
| /api/hsts | HSTS check |
| /api/phishing | ML phishing detection |
| /api/open_ports | Port scan |
| /api/dns | DNS records |
| /api/whois | WHOIS |
| /api/server_info | Server details |
| /api/ip | IP lookup |
| /api/traceroute | Network path |
| /api/associated_hosts | Related hosts |
| /api/wayback | Archive history |
| /api/carbon | Carbon footprint |
| /api/page_rank | PageRank |
| /api/screenshot | Screenshot & logo |
| /api/domain_details | AI domain insights |

---

# Use Cases

- Cybersecurity
- Ethical Hacking
- Penetration Testing
- Website Auditing
- Security Research
- Digital Forensics
- OSINT Investigation
- Academic Learning

---

# Future Roadmap

- Vulnerability Scanner
- CVE Integration
- Malware Detection
- Threat Intelligence
- PDF Reports
- User Authentication
- Scheduled Monitoring
- Docker & Kubernetes Enhancements

---

# Contributing

1. Fork the repository.
2. Create a feature branch.
3. Commit changes.
4. Push to your fork.
5. Open a Pull Request.

---

# License

MIT License.

---

# Acknowledgements

Thanks to the open-source community and libraries including Flask, React, Tailwind CSS, Framer Motion, and Python.

---

# Author

**Likethan K J**

- AI & Data Science Student
- Full Stack Developer
- Cybersecurity Enthusiast

If you find this project useful, consider giving it a ⭐ on GitHub.
