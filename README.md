# UnTrap AI · Automated Terms-of-Service Risk & Loophole Auditor

> **Mid-Term Applied AI & Prompt Engineering Project (CSL120)**  
> **Student:** Harshita Sehrawat (26CSU233 · Section F)  
> **Institution:** The NorthCap University (2026–27)  
> **Supervisor:** Ms. Aarti Yadav  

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
| `GET` | `/api/samples` | Return the 4 built-in synthetic benchmark test policies |
| `GET` | `/api/stats` | Return aggregate safety score, grade distribution, and top traps |

---

## 📋 Sample Output Scorecard (Synthetic Demo Data)

*All built-in benchmark policies are original synthetic sample documents created strictly for academic testing (no third-party copyrighted contracts are redistributed in this repository).*

When evaluating the built-in **ApexStream Entertainment** synthetic Terms of Service sample:

* **Safety Score:** `F (38/100)` — *Hostile / Unacceptable Terms*
* **Critical Flag:** Mandatory Binding Individual Arbitration — requires disputes to go through private binding arbitration and waives jury trial rights (`Section 14.1`)
* **Critical Flag:** Class-Action Lawsuit Waiver — restricts consumers to individual claims and blocks joint lawsuits (`Section 14.4`)
* **High Flag:** Perpetual Commercial Sublicensing of User Content (`Section 6.2`) & Stealth Auto-Renewal Without Notice (`Section 8.3`)
* **Medium Flag:** Unilateral Policy Modifications Without Prior Notice (`Section 18`)

### Built-In Quick-Test Synthetic Benchmarks
1. **ApexStream Unlimited** (`Grade F`) — Binding arbitration, class waiver, covert auto-renewal, IP surrender
2. **PulseNet Social** (`Grade D`) — Biometric facial scanning, AI training license, ad retargeting
3. **AuraPulse Smart Health** (`Grade C`) — Health telemetry aggregation with 30-day arbitration opt-out
4. **OpenTrust Cloud** (`Grade A`) — Zero data selling, full user ownership, no forced arbitration

---

## 🧪 Real Testing & Validation Results

All tests below were executed directly against the running UnTrap AI server and codebase:

| Test Case | Endpoint / Command | Observed Result | Status |
| :--- | :--- | :--- | :---: |
| User Registration | `POST /api/auth/register` (`student_test@untrap.ai`) | Returned `{"success": true}` with newly created user (`id: 2`) and 64-char hex session token | Passed |
| Login & Session Check | `POST /api/auth/login` → `GET /api/auth/me` (Bearer token) | Login succeeded and `/api/auth/me` returned matching authenticated email `student_test@untrap.ai` | Passed |
| Audit Creation & Persistence | `POST /api/audit` (`QuickVideo Test` policy text) | Returned `{"success": true}`, persisted new audit record (`id: 3`) in SQLite | Passed |
| User-Scoped Data Isolation | `POST /api/audit` (`UserTestApp`) + `GET /api/audits` as user `id: 2` | Saved audit with `user_id: 2`; `GET /api/audits` returned only user `2`'s record (`id: 4`) | Passed |
| Cross-User Delete Protection | `DELETE /api/audits/1` authenticated as user `id: 2` | Blocked with **HTTP `403`** (`Could not delete audit: Record not found or not owned by current user.`) | Passed |
| Policy Comparison Matrix | `POST /api/compare` (`auditId1: 1`, `auditId2: 2`) | Initially failed (`ERR_SQLITE_ERROR: no such column: "Critical"`); fixed SQL string literals to single quotes (`'Critical'`, `'High'`, `'Medium'`) in `src/server/db.ts`; retest returned full comparison JSON | Fixed & Passed |
| Live URL Web Scraping | `scrapeLegalPolicy('https://en.wikipedia.org/wiki/Wikipedia:Privacy_policy')` | Extracted `Service: Wikipedia`, `Document Type: Privacy Policy`, `Word Count: 189` after HTML boilerplate removal | Passed |
| TypeScript & Production Build | `tsc --noEmit` & `vite build` | Caught `PORT` type mismatch (`string \| 3000`) in `server.ts` and `SQLOutputValue[]` cast errors in `src/server/db.ts`; fixed and re-verified with zero errors | Fixed & Passed |
| Frontend & Static Asset Serving | `GET /`, logo image, and intro graphic | All returned **HTTP `200`** from the running Express + Vite server | Passed |

*Additional built-in guardrails implemented in `server.ts` and `src/server/db.ts`: `400` validation for payloads under 60 characters or malformed/blocked URLs, `404` handling for missing audit IDs, and parameterized prepared statements across all SQLite queries to prevent SQL injection.*

---

## ⚠️ Scope & Disclaimer

* **Prototype Boundaries:** Sites behind aggressive bot protection (Cloudflare Turnstile, CAPTCHAs, or logins) return a clear fallback error advising manual copy-paste. Payments, SMS/OTP, and external SSO are out of scope.
* **Legal Disclaimer:** UnTrap AI provides automated risk heuristics and plain-language summaries for educational and research purposes; it does not constitute formal legal representation or advice.

---

## 📚 References

All references below cite publicly accessible documentation and open-access research works without reproducing copyrighted material:

1. **ToS;DR (Terms of Service; Didn't Read)** — Open community project rating online terms and privacy policies. [tosdr.org](https://tosdr.org)
2. **Harkous, H., Fawaz, K., Lebret, R., Schaub, F., Shin, K. G., & Aberer, K. (2018).** *Polisis: Automated Analysis and Presentation of Privacy Policies Using Deep Learning.* 27th USENIX Security Symposium. Open-access proceeding: [usenix.org/conference/usenixsecurity18/presentation/harkous](https://www.usenix.org/conference/usenixsecurity18/presentation/harkous)
3. **Google Gemini API Documentation** — Official developer guide for structured JSON outputs and `@google/genai` SDK. [ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs)
4. **Node.js `node:sqlite` Documentation** — Official reference for native `DatabaseSync` and parameterized queries. [nodejs.org/api/sqlite.html](https://nodejs.org/api/sqlite.html)
5. **Node.js `node:crypto` Documentation** — Official reference for `scryptSync` and `timingSafeEqual`. [nodejs.org/api/crypto.html](https://nodejs.org/api/crypto.html)
6. **Express Documentation** — Official REST routing and middleware guide. [expressjs.com](https://expressjs.com)
7. **Cheerio Documentation** — Server-side HTML parsing and DOM sanitization library. [cheerio.js.org](https://cheerio.js.org)
8. **React Documentation** — Official UI component and hooks reference. [react.dev](https://react.dev)
