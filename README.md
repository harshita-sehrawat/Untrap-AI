# UnTrap AI · Automated Terms-of-Service Risk & Loophole Auditor

> **Mid-Term Applied AI & Prompt Engineering Project (CSL120)**  
> **Student:** Harshita Sehrawat (26CSU233 · Section F)  
> **Institution:** The NorthCap University (2026–27)  
> **Supervisor:** Ms. Aarti Yadav  

[![Live Demo](https://img.shields.io/badge/Live_Demo-Access_Web_App-amber?style=for-the-badge&logo=googlechrome&logoColor=white)](https://ais-pre-uq57otmvovkzcwek3rx6xj-162189590158.asia-northeast1.run.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)

🔗 **Live Web Application:** [https://ais-pre-uq57otmvovkzcwek3rx6xj-162189590158.asia-northeast1.run.app](https://ais-pre-uq57otmvovkzcwek3rx6xj-162189590158.asia-northeast1.run.app)  
📦 **GitHub Repository:** [https://github.com/harshita-sehrawat/Untrap-AI](https://github.com/harshita-sehrawat/Untrap-AI)

---

## 📌 Project Overview

Over 97% of everyday consumers accept online Terms of Service (ToS) and privacy policies without reading them, exposing themselves to hidden risks like third-party data reselling, mandatory binding arbitration, class-action waivers, and covert auto-renewals. **UnTrap AI** is an automated policy auditing web application that evaluates legal fine print on demand, translating dense 10,000-word legalese into structured, evidence-grounded risk scorecards.

### Core Highlights
* **On-Demand Dual Ingestion:** Paste raw legal text (up to 100,000 characters) or submit a website URL with automated HTML scraping, boilerplate/cookie-banner stripping, and `/terms` or `/privacy` link auto-discovery.
* **Standardized Safety Grading:** Deterministic severity-weighted scoring converts identified risks into a **0–100 numerical score** and an **A–F letter grade** (`Base 100 − 22×Critical − 12×High − 6×Medium − 2×Low + up to 10 bonus points`, clamped `5–98`).
* **Verbatim Text Grounding:** Constrained JSON `responseSchema` forces the AI model to return exact clause quotes (`verbatim_quote`) alongside plain-language explanations, consumer impact, and actionable counteractions—backed by a regex heuristic fallback.
* **User Authentication & Multi-Tenant History:** Salted `scrypt` password hashing with timing-safe verification and 7-day token sessions isolate each user's audit records in SQLite (`users`, `sessions`, `audits`, `red_flags`).
* **Side-by-Side Comparison & Analytics:** Compare any two audited agreements clause-by-clause, view aggregate risk analytics (average safety score, estimated reading hours saved, top risk categories), and export reports as JSON or printable views.

---

## 🛠️ System Architecture & Technology Stack

The project follows a modular 4-layer full-stack architecture:

```
┌───────────────────────────────────────────────────────────────┐
│                    Layer 1: Frontend UI                       │
│  React 19 • TypeScript • Tailwind CSS v4 • Lucide • Motion    │
│  (Hero Intro, Audit Studio, Scorecards, Comparison Matrix,    │
│   Traceable Records, Risk Analytics, Academic Framework)      │
└───────────────────────────────┬───────────────────────────────┘
                                │ REST JSON API (Bearer Auth)
┌───────────────────────────────▼───────────────────────────────┐
│             Layer 2: REST API, Auth & Web Scraper             │
│  Node.js 22 • Express 4 (server.ts) • Cheerio • node:crypto   │
│  (scrypt auth, URL link auto-discovery, HTML sanitization,    │
│   user-scoped access control, deterministic scoring)          │
└───────────────┬───────────────────────────────┬───────────────┘
                │ Strict JSON responseSchema    │ Parameterized SQL
┌───────────────▼───────────────┐ ┌─────────────▼───────────────┐
│     Layer 3: AI Engine        │ │ Layer 4: Relational SQLite  │
│  Google Gemini 3.8 Flash      │ │ node:sqlite (DatabaseSync)  │
│  (@google/genai SDK)          │ │ (users, sessions, audits,   │
│  + Regex Heuristic Fallback   │ │  red_flags + CASCADE FKs)   │
└───────────────────────────────┘ └─────────────────────────────┘
```

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Vite 8, Lucide Icons, Motion |
| **Backend & Scraper** | Node.js 22, Express 4 (`server.ts` via `tsx`), Cheerio (`^1.2.0`) |
| **AI Reasoning** | Google Gemini 3.8 Flash (`@google/genai`) with strict `responseSchema` + heuristic fallback |
| **Database** | SQLite via built-in `node:sqlite` (`DatabaseSync`, `PRAGMA foreign_keys = ON`) |
| **Authentication** | Salted `scrypt` hashing (`node:crypto`), `timingSafeEqual`, 7-day SQLite sessions |

---

## 📊 Grading Scale & Risk Categories

| Grade | Score Range | Verdict |
| :---: | :---: | :--- |
| **A** | `90–100` | Fair & Transparent |
| **B** | `80–89` | Standard Consumer Terms |
| **C** | `70–79` | Moderate Risk / Caution Advised |
| **D** | `60–69` | High Risk / Invasive Clauses |
| **F** | `< 60` | Hostile / Unacceptable Terms |

**Risk Categories Audited:** Forced Binding Arbitration · Class-Action Waiver · Data Reselling & Commercial Sharing · Automatic Renewal & Covert Billing · Unilateral Terms Modification · Excessive Tracking & Biometrics · Broad IP Surrender · Total Liability Waiver · Government & Third-Party Disclosure.

---

## 🔍 Key Gaps Addressed

| Legacy Tool Limitation | UnTrap AI Solution |
| :--- | :--- |
| Manual curation misses newer or small sites | On-demand dynamic parsing for any pasted policy or scraped URL |
| Unstructured LLM output & hallucinations | Strict JSON `responseSchema` enforcing exact `verbatim_quote` extraction |
| Subjective, non-comparable summaries | Deterministic 0–100 safety index mapped to A–F grades + Comparison Matrix |
| Static, one-off reports without history | Multi-tenant SQLite database (`audits` & `red_flags`) with per-user isolation |
| Passive legal warnings | Actionable plain-English summaries, rights surrendered, and opt-out steps |

---

## 🗄️ Relational Database Schema (SQLite)

* **`users`**: `id`, `name`, `email` (UNIQUE), `password_hash`, `salt`, `created_at`
* **`sessions`**: `token` (PK), `user_id` (FK → `users.id` ON DELETE CASCADE), `expires_at`
* **`audits`**: `id`, `user_id` (FK → `users.id` ON DELETE CASCADE), `service_name`, `document_type`, `source_url`, `source_type`, `raw_text`, `word_count`, `reading_time_minutes`, `safety_score`, `letter_grade`, `summary`, `verdict`, `positives_json`, `critical_count`, `high_count`, `medium_count`, `low_count`, `created_at`
* **`red_flags`**: `id`, `audit_id` (FK → `audits.id` ON DELETE CASCADE), `title`, `category`, `severity`, `verbatim_quote`, `plain_english_summary`, `consumer_impact`, `suggested_counteraction`, `section_reference`

---

## 🔌 REST API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user with salted `scrypt` password hashing |
| `POST` | `/api/auth/login` | Authenticate user and return a 7-day session token |
| `GET` | `/api/auth/me` | Retrieve the currently authenticated user profile |
| `POST` | `/api/auth/logout` | Revoke the active session token |
| `POST` | `/api/audit` | Scrape URL or ingest pasted text, run AI audit, persist results |
| `GET` | `/api/audits` | List audits scoped to the authenticated user |
| `GET` | `/api/audits/:id` | Retrieve a single audit and its sorted `red_flags` |
| `DELETE` | `/api/audits/:id` | Delete a user-owned audit (`403` if owned by another user) |
| `POST` | `/api/compare` | Compare two audits side-by-side by risk category and score diff |
| `GET` | `/api/samples` | Return the 4 built-in benchmark test policies |
| `GET` | `/api/stats` | Return aggregate safety score, grade distribution, and top traps |

---

## 📋 Sample Output Scorecard

When evaluating the pre-loaded **ApexStream Entertainment** Terms of Service sample:

* **Safety Score:** `F (38/100)` — *Hostile / Unacceptable Terms*
* **Critical Flag:** Mandatory Binding Individual Arbitration (*"YOU AGREE THAT ALL DISPUTES BETWEEN YOU AND APEXSTREAM MUST BE RESOLVED BY BINDING, INDIVIDUAL ARBITRATION. YOU WAIVE YOUR RIGHT TO A JURY TRIAL."*)
* **Critical Flag:** Class-Action Lawsuit Waiver (*"EACH MAY BRING CLAIMS AGAINST THE OTHER ONLY IN YOUR OR ITS INDIVIDUAL CAPACITY AND NOT AS A PLAINTIFF OR CLASS MEMBER..."*)
* **High Flag:** Perpetual Commercial Sublicensing of User Content & Stealth Auto-Renewal Without Notice
* **Medium Flag:** Unilateral Policy Modifications Without Prior Notice

### Built-In Quick-Test Benchmark Policies
1. **ApexStream Unlimited** (`Grade F`) — Binding arbitration, class waiver, covert auto-renewal, IP surrender
2. **PulseNet Social** (`Grade D`) — Biometric facial scanning, AI training license, ad retargeting
3. **AuraPulse Smart Health** (`Grade C`) — Health telemetry aggregation with 30-day arbitration opt-out
4. **OpenTrust Cloud** (`Grade A`) — Zero data selling, full user ownership, no forced arbitration

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** `v22+` (uses native `node:sqlite`)
* **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

### Run Locally
```bash
git clone https://github.com/harshita-sehrawat/Untrap-AI.git
cd Untrap-AI
npm install
```

Create a `.env` file based on `.env.example`:
```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

Start the full-stack server (Express API + Vite frontend on port `3000`):
```bash
npm run dev
```

### Demo Credentials
* **Email:** `researcher@untrap.ai`
* **Password:** `Password123!`  
*(Or click **1-Click Supervisor / Demo Sign In** inside the Sign In modal.)*

---

## 🧪 Testing & Validation

Verified functional checks on the running application:
* `400 Bad Request` handling for empty/short policy payloads (`< 60` chars) and malformed or blocked URLs.
* `403 Forbidden` access-control check confirming a registered user cannot delete another user's audit record.
* `404 Not Found` handling for missing or restricted audit IDs.
* SQL injection prevention via parameterized `node:sqlite` prepared statements.
* Fixed SQLite strict double-quote literal bug (`'Critical'`/`'High'`/`'Medium'`) in `/api/compare` sorting and passed `tsc --noEmit` + `vite build`.
* Live web scraping validation against `https://en.wikipedia.org/wiki/Wikipedia:Privacy_policy` and full-stack `/api/audit` persistence check.

---

## ⚠️ Scope & Disclaimer

* **Prototype Boundaries:** Sites behind aggressive bot protection (Cloudflare Turnstile, CAPTCHAs, or logins) return a clear fallback error advising manual copy-paste. Payments, SMS/OTP, and external SSO are out of scope.
* **Legal Disclaimer:** UnTrap AI provides automated risk heuristics and plain-language summaries for educational and research purposes; it does not constitute formal legal representation or advice.

---

## 📚 References
* **ToS;DR (Terms of Service; Didn't Read):** [tosdr.org](https://tosdr.org)
* **Polisis Research:** Harkous et al. (2018), *USENIX Security Symposium*
* **Google Gemini API Structured Outputs:** [ai.google.dev](https://ai.google.dev)
* **Node.js SQLite (`node:sqlite`):** [nodejs.org/api/sqlite.html](https://nodejs.org/api/sqlite.html)
* **Express Documentation:** [expressjs.com](https://expressjs.com)

---

## 📄 License

This project is licensed under the [Apache 2.0 License](https://opensource.org/licenses/Apache-2.0).
