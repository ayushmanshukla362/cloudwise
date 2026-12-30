# CloudWise — Cloud Hackathon 2026 (Problem 2)

## 1. Project Overview

- **Project Name:** CloudWise
- **Student Name:** Ayushman Shukla
- **Roll Number:** 2500320100388
- **Problem Statement:** Problem 2 — Cloud Workload Advisor, Cost Estimator & Elasticity Simulator
- **Summary:** CloudWise is a simple, beginner-friendly web application that helps teams choose the right cloud service model (`IaaS`, `PaaS`, `SaaS`) and deployment model (`Public`, `Private`, `Hybrid`, `Community`), compares monthly hosting costs across five options using the ABES Cloud rate card, simulates 24-hour auto-scaling with a 1-hour scale-up delay and SLA breach detection, and persists shareable scenarios in Neon PostgreSQL.

---

## 2. System Parameters

All pricing and simulation constants are stored in a single configuration file: [`src/config/cloudwise.ts`](src/config/cloudwise.ts).

| Parameter | Value |
|---|---|
| Target Utilisation | 70% (`0.70`) |
| Minimum Instances | 1 |
| Scale-Up Delay | 1 hour |
| Monthly Duration | 720 hours (30 days × 24 hours) |

### ABES Cloud Rate Card

| Option | Price | Capacity |
|---|---|---|
| IaaS Small | ₹4/hour | 100 req/s |
| IaaS Medium | ₹8/hour | 200 req/s |
| IaaS Large | ₹16/hour | 400 req/s |
| Reserved IaaS | 40% discount (charged for all 720 hours) | Same as IaaS |
| PaaS | ₹6/hour | 150 req/s |
| SaaS | ₹150/user/month | Unlimited |
| On-premise | ₹2,40,000/server over 36 months + ₹3,000/month upkeep | 400 req/s |
| Storage | ₹2/GB-month | — |
| Data transfer | ₹5/GB | — |

---

## 3. Technical Architecture

![CloudWise Architecture Diagram](./architecture-diagram.png)

- **Frontend:** Next.js (App Router) with TypeScript, Tailwind CSS, and Recharts for cost and elasticity charts.
- **Calculation & Recommendation Engine (`src/lib/`):** Separated from UI components:
  - `recommendations.ts`: Rule-based service model and deployment model recommendations.
  - `costs.ts`: Monthly compute, storage, transfer, and total cost calculation across all 5 options.
  - `elasticity.ts`: 24-hour scaling simulation using `max(1, ceil(rps / (capacity × 0.70)))`, 1-hour scale-up delay, waste percentage, monthly savings, and SLA breach detection.
- **API Layer (`src/app/`):**
  - `POST /api/estimate`
  - `GET /health`
  - `GET /api/scenarios`, `POST /api/scenarios`, `GET /api/scenarios/[id]`
- **Database:** Neon PostgreSQL (`@neondatabase/serverless`) storing saved scenarios in the `scenarios` table with shareable `/scenario/{id}` routes.
- **Hosting:** Vercel Hobby (free tier).

---

## 4. Proof of Zero Cost

CloudWise uses strictly free-tier services with no paid plans or payment details required:

- **Next.js / TypeScript / Tailwind CSS / Recharts:** Open-source libraries (₹0).
- **Neon PostgreSQL Free Tier:** 0.5 GB storage, serverless compute, no credit card required (₹0).
- **Vercel Hobby Tier:** Free hosting for personal/hackathon Next.js apps and serverless API routes (₹0).
- **GitHub:** Free public repository hosting (₹0).

---

## 5. Scaling to 800 Users

To support **800 concurrent/active users** cleanly:

1. **Application Tier (Vercel Serverless):** Next.js stateless API routes (`POST /api/estimate`, `GET /api/scenarios`) scale horizontally per request with zero server management.
2. **Database Tier (Neon PostgreSQL):** Using `@neondatabase/serverless` over HTTP/WebSockets avoids connection-pool exhaustion under 800-user bursts.
3. **Workload Sizing Example (800 users):**
   - Assuming ~0.5 req/s per active user at peak = **400 req/s** peak traffic.
   - Using **IaaS Medium** (200 req/s raw, 140 req/s at 70% target): `ceil(400 / 140) = 3 instances` at peak.
   - Using **IaaS Large** (400 req/s raw, 280 req/s at 70% target): `ceil(400 / 280) = 2 instances` at peak.
   - For **SaaS**, cost scales linearly at `800 × ₹150 = ₹1,20,000/month` compute, making **PaaS** or **Elastic IaaS** significantly cheaper at 800 users.

---

## 6. Setup Instructions and API Endpoints

### Local Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Neon PostgreSQL `DATABASE_URL` and `STUDENT_ROLL_NO`:
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

### API Endpoints

- **`POST /api/estimate`**
  Accepts workload JSON (`users`, `workloadType`, `trafficCurve` [24 numbers], `storageGb`, `dataTransferGb`, `osControlRequired`, `campusOnly`, optional `iaasTier`) and returns `recommendations`, `costs`, `elasticity`, and `slaBreach`.
- **`GET /health`**
  Returns:
  ```json
  {
    "roll_no": "YOUR_ROLL_NUMBER",
    "problem": 2,
    "commit": "YOUR_GIT_COMMIT_HASH"
  }
  ```
- **`GET /api/scenarios`** & **`POST /api/scenarios`**
  Lists saved scenarios or saves a new scenario to Neon PostgreSQL.
- **`GET /api/scenarios/{id}`**
  Fetches a single saved scenario by ID.

---

## 7. Important Links

- **GitHub Repository URL:** https://github.com/ayushmanshukla362/cloudwise
- **Live Deployment URL:** https://cloudwise-topaz-eight.vercel.app
- **Demo Video URL:** https://drive.google.com/file/d/1UaT9U-1qdYRl_OVdCKsKBW7buN35o7vr/view?usp=sharing

---

## 8. Declaration of Individual Work and AI Tools Used

I, **Ayushman Shukla** (Roll Number: **2500320100388**), declare that this project was built for Cloud Hackathon 2026 (Problem 2) and that I understand all calculation logic, API routes, database persistence, and UI components so I can explain them during the viva.

- **AI Tools Used:** Antigravity AI coding assistant was used to scaffold the Next.js TypeScript project, generate UI components, and verify calculations.
