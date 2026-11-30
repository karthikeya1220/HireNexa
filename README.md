# HireNexa - Intelligent Application Tracking System (ATS)

<div align="center">

![HireNexa Logo](https://img.shields.io/badge/HireNexa-ATS-6366f1?style=for-the-badge)
[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3fcf8e?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Gemini AI](https://img.shields.io/badge/Google-Gemini_AI-orange?style=for-the-badge&logo=google)](https://deepmind.google/technologies/gemini/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

**An AI-native, high-velocity Applicant Tracking System designed for modern hiring teams, fast-growing scaleups, and recruiters.**

[Live Demo](#) • [Documentation](#) • [Report Bug](https://github.com/karthikeya1220/HireNexa/issues) • [Request Feature](https://github.com/karthikeya1220/HireNexa/issues)

</div>

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Key Features](#-key-features)
- [Screenshots Showcase](#-screenshots-showcase)
- [Tech Stack](#-tech-stack)
- [Architecture & Data Flow](#-architecture--data-flow)
- [Indian Hiring Ecosystem Pre-Configuration](#-indian-hiring-ecosystem-pre-configuration)
- [Getting Started](#-getting-started)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Problem Statement

Recruitment in fast-scaling tech companies faces critical velocity and quality bottlenecks:

### The Challenge
- **Manual Resume Screening**: Recruiters spend hours scanning PDFs, creating hiring lag and losing top candidates to competing offers.
- **Scattered Evaluation & Unconscious Bias**: Inconsistent interviews and fragmented feedback lead to misaligned hires and slow consensus.
- **Scheduling Backlog**: Manual back-and-forth emails for interview booking consume up to 40% of recruiting bandwidth.
- **Offer Bottlenecks**: Informal approval emails and slow document drafting result in candidate drop-off before signature.
- **Disconnected Talent History**: Silver medalists (strong runners-up) are lost in static databases instead of being re-engaged for future roles.

### The HireNexa Solution
HireNexa reimagines recruitment as an integrated, AI-accelerated operating system:
- **Sub-Second Triage**: Review 100+ candidates in minutes using full-screen split previews and keyboard shortcuts (`1` Accept, `2` Reject, `3` Star).
- **AI Skill & Rubric Extraction**: Powered by Google Gemini to parse work history, tech stacks, and match scorecards automatically.
- **Panel Scorecards & Debrief Synthesis**: Structured 1–5 rubric scoring with automatic consensus generation across interviewers.
- **Integrated Scheduling**: Self-serve calendar booking links (Cal.com, Calendly, Google Meet) embedded directly into candidate emails.
- **Closing & Offer Hub**: Multi-tier approvals (Hiring Manager + Finance) with formatted legal letters and digital e-signatures.
- **Multi-Tenant SaaS Foundation**: Granular RBAC (Admin, Recruiter, Hiring Manager, Interviewer) and real-time subscription quota tracking.

---

## ✨ Key Features

### 📊 Recruiter Command Center (`/dashboard`)
- **Live Recruitment KPIs**: Track active job requisitions, total candidate volume across stages, and talent CRM growth.
- **Screening Velocity Meter**: Instant notification of positions with unreviewed applicants ready for high-velocity screening.
- **Quick Actions**: One-click jump to resume parsing, job creation, and candidate rediscovery.
- **Recent Ingestion Stream**: Real-time view of recently parsed resumes with skill tags, experience badges, and profile links.

### ⚡ High-Velocity Triage Mode (`/jobs/[jobId]/triage`)
- **Keyboard-Driven Screening**: Rapid screening deck using hotkeys:
  - <kbd>1</kbd> — Accept / Move to Next Stage
  - <kbd>2</kbd> — Reject candidate
  - <kbd>3</kbd> — Star / Shortlist candidate
- **Split-Screen PDF Preview**: Review the extracted AI analysis alongside the raw resume document without context switching.

### 💼 Jobs & Kanban Pipeline (`/job` & `/jobs/[jobId]/candidates`)
- **Interactive Multi-Stage Kanban Board**: Drag-and-drop candidates across custom stages (`Applied` → `Screening` → `Interview` → `Offer` → `Hired`).
- **AI Match Analysis**: Match percentages calculated against required technical skills, experience levels, and role rubrics.
- **Silver Medalist Banner**: Surfaces top-tier runners-up from past requisitions who are great matches for newly opened roles.

### 📅 Interview Hub & Self-Serve Scheduling (`/interviews`)
- **Scheduled Panel Sessions**: Unified view of upcoming and completed technical, behavioral, and system architecture rounds.
- **Interviewer Mode (Blind Screening)**: 1-click toggle that masks candidate compensation and internal recruiter notes, allowing panelists to evaluate technical competency without bias.
- **Self-Serve Booking Link Manager**: Team members set their Cal.com or Google Calendar link to auto-embed into invitation templates.
- **In-App Scorecard Evaluation**: Instant panelist rubric submission with criterion ratings (1–5) and qualitative notes.

### 📜 Offer Management & Digital Signatures (`/offers`)
- **End-to-End Approval Workflow**: `Draft` → `Hiring Manager Review` → `Finance / CFO Approved` → `Sent` → `Signed & Hired`.
- **Compensation Breakdown**: Track Base Salary, Signing Bonus, Equity grants (ISOs/RSUs), and Target Start Dates.
- **Official Letterhead Preview**: Formatted legal employment offer document with digital acceptance simulation and PDF export.

### 👥 Talent Pool & Semantic Matcher (`/profiles` & `/keyword-matcher`)
- **Centralized Talent Database**: Searchable applicant repository across past and present requisitions.
- **Criterion-Based Filtering**: Filter candidates by exact skills, years of experience, education degrees, and locations.
- **Automated Outreach Cadences**: Trigger 3-step recruiter drip email sequences (Day 1 Pitch, Day 4 Value Prop, Day 8 Re-engagement).

### 🏢 Workspace Multi-Tenancy & SaaS Quotas (`/settings`)
- **Organization Identity**: Custom workspace subdomain slug, branding, and compliance retention windows (GDPR 24-month standard).
- **Role-Based Access Control (RBAC)**: Distinct permissions for **Admin**, **Recruiter**, **Hiring Manager**, and **Interviewer**.
- **Subscription Quotas**: Tier comparison (Starter, Growth, Enterprise) with real-time meters for active jobs, AI resume parses, and seats.

---

## 📸 Screenshots Showcase

### 1. Recruiter Command Center
![Dashboard Overview](./screenshots/dashboard.png)
*High-level recruitment overview displaying live KPIs, requisitions needing screening, and recently parsed talent.*

---

### 2. High-Velocity Candidate Triage Mode
![High-Velocity Triage](./screenshots/triage.png)
*Rapid-fire screening deck with split-screen PDF preview and keyboard shortcuts (`1` Accept, `2` Reject, `3` Star).*

---

### 3. Job Openings & Pipeline Management
![Job Management](./screenshots/jobs-management.png)
*Centralized requisition manager with active application counts, compensation ranges, and direct links to candidate boards.*

---

### 4. Interview Hub & Self-Serve Scheduling
![Interview Hub](./screenshots/interviews.png)
*Panel interview agenda, self-serve booking link configuration, and interviewer mode blind screening controls.*

---

### 5. Offer Management & Approvals
![Offer Management](./screenshots/offers.png)
*Complete compensation lifecycle tracking with multi-tier approval chains and digital offer letter generation.*

---

### 6. Workspace Multi-Tenancy & SaaS Quotas
![Workspace Settings](./screenshots/settings.png)
*Organization profile setup, granular team RBAC permissions, and real-time subscription quota consumption meters.*

---

### 7. AI Resume Ingestion & Parsing
![Resume Upload](./screenshots/resume-upload.png)
*Multi-file drag-and-drop resume ingestion powered by Google Gemini AI with automatic duplicate detection.*

---

### 8. Enriched Candidate Profile & Scoring
![Candidate Profile](./screenshots/candidate-profile.png)
*Detailed profile view showing AI match score breakdown, verified skills, and work history.*

---

## 🛠 Tech Stack

### Frontend Architecture
| Technology | Purpose | Version |
| :--- | :--- | :--- |
| **Next.js** | React App Router framework with Turbopack | `16.3.8` |
| **React** | Core component UI library | `19.2.0` |
| **TypeScript** | Strict type-safety across client and server | `5.x` |
| **Tailwind CSS** | Utility-first styling with custom design tokens | `3.4.1` |
| **Shadcn / Radix UI** | Accessible, unstyled UI primitives | Latest |
| **Framer Motion** | Fluid layout transitions and animations | `12.5.0` |
| **Lucide Icons** | Clean vector iconography | `0.482.0` |
| **Sonner** | Modern toast notification stack | Latest |

### Backend API & Infrastructure
| Technology | Purpose | Version |
| :--- | :--- | :--- |
| **Express.js** | REST API service layer | `4.19.2` |
| **TypeScript** | Type-safe server endpoints & controllers | `5.x` |
| **Supabase Postgres** | Primary relational database with deny-by-default RLS | `2.117.2` |
| **jose** | High-performance JWT verification for Supabase Auth | `6.2.12` |
| **Google Gemini AI** | Deep semantic resume parsing and scoring | `0.24.0` |
| **Helmet & CORS** | HTTP security headers and origin enforcement | `8.1.0` |
| **Express Rate Limit** | Tiered API endpoint protection | `7.5.0` |

---

## 🏗 Architecture & Data Flow

### Architecture Diagram
![Architecture Diagram](./screenshots/architecture.png)

### Three-Tier Architecture
```
┌─────────────────────────────────────────────────────────────────────────┐
│                       Client Presentation Tier                          │
│     Next.js 16 App Router • React 19 • Tailwind CSS • Shadcn UI         │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / Bearer JWT
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         Application API Tier                            │
│     Express.js • JWT Verification (jose) • Rate Limiting • Helmet       │
└──────────────┬─────────────────────┬────────────────────┬───────────────┘
               │                     │                    │
               ▼                     ▼                    ▼
┌─────────────────────────┐ ┌──────────────────┐ ┌────────────────────────┐
│    Supabase Postgres    │ │ Supabase Storage │ │    Google Gemini AI    │
│  Relational DB with RLS │ │ Signed File URLs │ │ Resume Extraction & NLP│
└─────────────────────────┘ └──────────────────┘ └────────────────────────┘
```

1. **Authentication**: Users sign in via passwordless email magic links through Supabase Auth. The client attaches the JWT as a `Bearer` token verified server-side with `jose`.
2. **Resume Parsing**: Resumes are converted and processed server-side via Google Gemini AI; file hashes detect duplicate submissions before persistence.
3. **Storage Security**: Resumes are held in private Supabase Storage buckets, accessed only via short-lived signed URLs generated on demand.

---

## 🇮🇳 Indian Hiring Ecosystem Pre-Configuration

HireNexa includes pre-configured datasets and workflows tailored to the high-velocity Indian tech ecosystem:

* **Top Hubs & Companies**: Pre-wired for roles across Bengaluru (HSR Layout, Koramangala, Bellandur), Hyderabad, Gurgaon, and Pune (Zepto, Razorpay, Swiggy, CRED, Flipkart).
* **Currency & CTC Formatting**: Native support for Indian compensation structures (`₹ Lakhs / Crores CTC`, Joining Bonuses, and ESOPs).
* **Notice Period Dynamics**: Automatic tagging for `Immediate Joiner`, `Serving Notice (LWD in 15 days)`, `30 Days`, and `60 Days`.
* **Tier-1 / Tier-2 Institutes**: Automatic parsing and recognition for IITs, BITS Pilani, NITs, IIITs, and DTU.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `20.x` or higher ([Download](https://nodejs.org/))
- **npm** or **yarn**
- **Git**
- A [Supabase](https://supabase.com/) account
- A [Google AI Studio](https://makersuite.google.com/) Gemini API key

### 1. Clone & Install
```bash
git clone https://github.com/karthikeya1220/HireNexa.git
cd HireNexa
npm install
```

### 2. Configure Environment Variables
Create `.env` in the root directory for server configuration:
```env
# Supabase Backend
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_STORAGE_BUCKET=resumes

# Google Gemini AI
GEMINI_API_KEY=your-gemini-api-key

# Server
PORT=5001
NODE_ENV=development
```

Create `.env.local` for the Next.js frontend:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

### 3. Database Setup
1. In your [Supabase Dashboard](https://supabase.com/), navigate to the **SQL Editor**.
2. Run the script found in `supabase/schema.sql` to generate all tables, foreign keys, and RLS policies.
3. Under **Authentication → URL Configuration**, add `http://localhost:3000/login` to Redirect URLs.

### 4. Run Development Servers
```bash
npm run dev
```
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5001/api`

---

## 🌐 Production Build & Deployment

### Build Verification
```bash
# Verify both Next.js frontend and Express TypeScript server
npm run build
```

### Deployment Options
- **Frontend**: Deploy directly to [Vercel](https://vercel.com/) with zero configuration.
- **Backend**: Deploy using the included `render.yaml` blueprint on [Render](https://render.com/) or Railway.
- **Database & Storage**: Managed on [Supabase](https://supabase.com/).

---

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'feat: add AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Author

**Darshan Karthikeya**
- GitHub: [@karthikeya1220](https://github.com/karthikeya1220)

<div align="center">

**Made with ❤️ for modern recruitment teams**

⭐ Star this repository if you find it helpful!

</div>
