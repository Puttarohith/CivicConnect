# CivicAI — Intelligent Civic Issue Reporting & Routing System

> **Problem Statement (PS-GOV-01):** Civic Issue Reporting & Routing
> **Tagline:** Report. Route. Resolve.

CivicAI is an AI-powered municipal management system designed to streamline citizen complaint reporting, automate department routing using Google Gemini multimodal AI, detect geographic issue hotspots, and accelerate municipal resolution workflows.

---

## 🏛️ Deployment Architecture (Vercel + Supabase)

CivicAI is engineered specifically for single-domain **Vercel** serverless deployment and **Supabase PostgreSQL & Storage**:

```
[ Browser ] ───> [ Vercel Edge Server ]
                       │
          ┌────────────┴────────────┐
          ▼                         ▼
   [ React Frontend ]       [ FastAPI Python API ]
   https://civicai.vercel.app/   /api/* (api/index.py)
                                    │
                       ┌────────────┼────────────┐
                       ▼            ▼            ▼
               [ Supabase DB ] [ Storage ]  [ Gemini AI ]
```

---

## 🔑 Key Features

1. **Multimodal AI Analysis (Gemini 2.5 Flash):** Evaluates uploaded incident photos and description text to determine category, severity rating (Low, Medium, High, Critical), priority score (1-100), safety risk hazards, and estimated resolution SLA.
2. **Demo Fallback Engine:** If `GEMINI_API_KEY` is absent or encounters network limits, the system seamlessly uses a deterministic keyword rule engine without breaking user experience.
3. **Smart Department Routing:** Automatically routes complaints to target municipal departments (*Roads & Infrastructure, Sanitation, Water Supply, Electricity, Traffic Management, Public Works, Drainage & Sewage, General Civic Services*).
4. **Duplicate Detection:** Calculates Haversine spatial proximity and text similarity to flag potential duplicate issues nearby without deleting records.
5. **Geographic Hotspot Detection:** Clusters active complaints within a 500m radius to highlight recurring infrastructural failures.
6. **Role-Based Workflows (Citizen, Official, Admin):** Role-protected routes with JWT authentication and dedicated dashboards.
7. **Interactive Leaflet & OpenStreetMap:** Location pin picker, current GPS locator, and color-coded issue markers.

---

## 👥 Demo Credentials

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Citizen** | `citizen@civicai.demo` | `CivicAI@123` | Submit issues, track reports, comment, notifications |
| **Official** | `official@civicai.demo` | `CivicAI@123` | Assigned work queue, status updates, internal notes |
| **Admin** | `admin@civicai.demo` | `CivicAI@123` | Executive console, user directory, department rules, analytics |

*Note: You can also use the **Demo Switcher** dropdown in the top navigation bar for one-click role switching.*

---

## ⚙️ Environment Variables Setup

Create a `.env` file or set environment variables in Vercel settings:

```env
# Supabase Database (PostgreSQL)
DATABASE_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres"

# Supabase Storage Credentials (for image hosting)
SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGci..."

# Google Gemini API Key
GEMINI_API_KEY="AIzaSy..."

# Authentication
JWT_SECRET="civicai-super-secret-jwt-key-2026"

# Frontend Variables
VITE_APP_NAME="CivicAI"
VITE_API_BASE_URL="/api"
```

---

## 🚀 Local Development

1. **Install Node Dependencies:**
   ```bash
   npm install
   ```

2. **Run Express + Vite Development Server:**
   ```bash
   npm run dev
   ```
   The application will start on `http://localhost:3000`.

3. **(Optional) Run Python Backend Locally:**
   ```bash
   pip install -r requirements.txt
   python backend/app/seed.py
   uvicorn api.index:app --reload --port 8000
   ```

---

## 📦 Vercel Deployment Instructions

1. **Push Repository to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial CivicAI commit"
   git remote add origin https://github.com/your-username/civicai.git
   git push -u origin main
   ```

2. **Import into Vercel:**
   - Go to [Vercel Dashboard](https://vercel.com/new) and import your `civicai` GitHub repository.
   - Vercel automatically detects `vercel.json`, `package.json`, and `api/index.py`.

3. **Configure Environment Variables in Vercel:**
   - Add `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `JWT_SECRET`, and `VITE_API_BASE_URL=/api`.

4. **Deploy!**
   - Click **Deploy**. Your full-stack application will be live under a single domain (e.g. `https://civicai.vercel.app`).

---

## 📡 API Endpoints Reference

All endpoints begin with `/api/`:

- **Health:** `GET /api/health`
- **Auth:**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/me`
- **Issues:**
  - `POST /api/issues` (Multipart with image upload & AI analysis)
  - `GET /api/issues`
  - `GET /api/issues/map`
  - `GET /api/issues/{id}`
  - `POST /api/issues/{id}/status`
  - `POST /api/issues/{id}/assign`
  - `POST /api/issues/{id}/comments`
- **Analytics:**
  - `GET /api/analytics/overview`
  - `GET /api/analytics/categories`
  - `GET /api/analytics/departments`
  - `GET /api/analytics/trends`
  - `GET /api/analytics/hotspots`
- **Notifications & Admin:**
  - `GET /api/notifications`
  - `PUT /api/notifications/{id}/read`
  - `GET /api/admin/users`
  - `GET /api/admin/departments`

---

## 🎯 Hackathon Demo Flow

1. **Login as Citizen:** Use `citizen@civicai.demo`.
2. **Report Issue (`/report`):** Upload a pothole or water leak image, enter description, drop map pin, submit.
3. **View AI Assessment:** Instant multimodal classification (Priority 92/100, Critical Severity, auto-routed to *Roads & Infrastructure*).
4. **Switch to Official Portal (`/official`):** Use demo switcher to log in as Officer David Chen, locate report, change status to `IN_PROGRESS`, add dispatch notes.
5. **Check Timeline & Notifications:** Switch back to Citizen to observe updated progress timeline and notification feed.
6. **Executive Console (`/admin`):** Review system-wide KPIs, category charts, department allocation, and geographic hotspots map.
