# Software Design Specification (SDS) — RemEdu (Finalized)

**Version:** 2.0 (Finalized)  
**Date:** 2026-12-02  
**Live Stack:** Next.js App Router (Vercel) + Supabase PostgreSQL (`dqmxlsospqyajneeaphd`, `ap-southeast-1`) + GitHub (`mamun390/RemEdu`)  

---

## 1. System Architecture

RemEdu runs as a **full-stack Next.js App Router application deployed on Vercel**, using **Supabase PostgreSQL** (via Prisma ORM + PgBouncer connection pooling) as the authoritative database for users, course/link metadata, exams, questions, attempts, and enrollments.

```mermaid
flowchart TB
    Student["Student Mobile / Desktop Browser (Next.js + Tailwind + Hind Siliguri)"]
    Admin["Admin / Instructor Browser (Mobile-Friendly CMS)"]
    Vercel["Vercel Edge & Serverless Functions (remedu.vercel.app)"]
    SupaDB[("Supabase PostgreSQL — ap-southeast-1 (dqmxlsospqyajneeaphd)")]
    ExtYT["YouTube (Unlisted Class Videos — New Tab)"]
    ExtGD["Google Drive (PDF Notes — New Tab)"]
    WA["WhatsApp Checkout (wa.me/8801645545446) — Phase 1"]
    Bkash["bKash Tokenized Checkout — Phase 2 Hook"]

    Student --> Vercel
    Admin --> Vercel
    Vercel -->|"Prisma / Pooled SSL"| SupaDB
    Student -.->|"Unlocked Link"| ExtYT
    Student -.->|"Unlocked Link"| ExtGD
    Student -.->|"Pre-filled Course Msg"| WA
    Vercel -.->|"Phase 2"| Bkash
```

---

## 2. Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend & API** | **Next.js 15+ (App Router, TypeScript)** | Fast SSR/ISR for 3G/4G mobile speed, built-in SEO/OpenGraph for Facebook previews, unified API Route Handlers. |
| **Styling & UI** | **Tailwind CSS + Lucide Icons + `@dnd-kit/core`** | Clean `#38B6FF` Sky-Blue & White UI, mobile bottom bar, drag-to-reorder Subjects/Chapters in Admin. |
| **Typography** | **`Hind Siliguri`** (`next/font/google`) | Self-hosted zero-layout-shift Bengali & English typography across headings and body copy. |
| **Database** | **Supabase PostgreSQL (`ap-southeast-1`) + Prisma ORM** | Low-latency Singapore cluster for Bangladesh, pooled connections (`DATABASE_URL`) for live exam bursts + direct URL (`DIRECT_URL`) for migrations. |
| **Excel Engine** | **`exceljs`** (or `xlsx`) | Native UTF-8 Bengali Unicode `.xlsx` parsing with row-level error preview, downloadable sample template, and Merit List `.xlsx` export. |
| **Auth & Sessions** | **HTTP-only Signed Session Cookies (`jose` JWT) + `bcryptjs`** | Fast phone-based login (`01XXXXXXXXX`), zero third-party auth friction, and instant single-device `active_session_id` validation. |
| **Notifications / Toasts** | **`sonner`** | Clean Bengali toast alerts for exam saves, enrollment updates, and validation feedback. |

---

## 3. Application Directory Layout

```text
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                  # Homepage (Sky-Blue Hero, Interactive Demo MCQ, Notice Banner, Courses, Free Exams, Footer)
│   │   ├── courses/
│   │   │   ├── page.tsx              # Unit-filterable Courses
│   │   │   └── [slug]/page.tsx       # Subject Tabs -> Chapters -> Class Cards (YouTube/Drive/Exam + Watched + Lock)
│   │   ├── free-exams/page.tsx       # Public Free Exam hub + Merit Leaderboard
│   │   ├── login/page.tsx            # Phone + Password login
│   │   └── register/page.tsx         # Name + Phone + Password (+ optional College & HSC Year)
│   ├── (student)/
│   │   ├── dashboard/page.tsx        # My Courses, Next Live Exam Countdown, Latest Classes, Recent Results
│   │   ├── results/page.tsx          # My Results list + merit ranks + solution links
│   │   ├── exam/[examId]/page.tsx    # Pre-exam Briefing -> Live/Practice Runner -> Merit Result & Solutions
│   │   └── profile/page.tsx          # Profile & sign-out
│   ├── (admin)/admin/
│   │   ├── page.tsx                  # Admin Overview
│   │   ├── units/page.tsx            # Universities & Admission Units (codeless expansion)
│   │   ├── courses/                  # Courses, Drag-Reorder Subjects/Chapters, Class link editor
│   │   ├── exams/                    # Excel .xlsx Upload Preview, Exam Settings, Duplicate, Question Editor
│   │   ├── results/[examId]/page.tsx # Merit List, Average Score, Most-Missed Questions, .xlsx Export
│   │   ├── students/page.tsx         # Search Name/Phone, Instant Enroll/Revoke, Block toggle
│   │   ├── notices/page.tsx          # Banner & Notice management
│   │   └── settings/page.tsx         # WhatsApp primary/backup, Telegram/FB links, Logo, Single-Device toggle
│   └── api/                          # Next.js Route Handlers
├── components/
│   ├── layout/                       # TopHeader, MobileBottomNav, Footer, FloatingWhatsApp, NoticeBanner
│   ├── courses/                      # CourseCard, SubjectAccordion, ClassCard, BuyWhatsAppButton
│   ├── exam/                         # ExamRunner (All-at-once & One-by-one), QuestionGrid, CountdownTimer, HeroDemoQuiz
│   └── admin/                        # ExcelDropzonePreview, SortableSubjectTree, MeritExportButton
└── lib/
    ├── auth.ts                       # Phone normalizer, password verify, JWT session + single-device check, RBAC
    ├── prisma.ts                     # Prisma singleton
    ├── excel-exam.ts                 # Bengali Unicode .xlsx parser, A-D/ক-ঘ/1-4 normalizer, template & merit exporter
    ├── exam-lifecycle.ts             # UPCOMING / LIVE / RESULT / PRACTICE state machine + server grader
    └── whatsapp.ts                   # Dynamic wa.me deep-link builder
```

---

## 4. Core Component Workflows

### 4.1 Excel (`.xlsx`) Import & Preview Flow
```mermaid
sequenceDiagram
    actor Staff as Admin / Instructor
    participant UI as /admin/exams/upload
    participant ParseAPI as POST /api/admin/exams/parse-excel
    participant SaveAPI as POST /api/admin/exams

    Staff->>UI: Select .xlsx file (Columns A..H, UTF-8 Bengali)
    UI->>ParseAPI: Upload file buffer
    ParseAPI->>ParseAPI: Parse rows 2..N, normalize Col F (A-D / ক-ঘ / 1-4), skip unknown extra columns
    ParseAPI-->>UI: Return { totalRows, validQuestions, errors: [{ row, message }] }
    Staff->>UI: Inspect preview, configure Live window / negative mark / shuffle, click Confirm
    UI->>SaveAPI: Submit validated questions + exam settings
    SaveAPI-->>UI: Save Exam & Questions atomically in PostgreSQL
```

### 4.2 Exam Lifecycle & Anti-Cheat Security Flow
```mermaid
sequenceDiagram
    actor Student
    participant Runner as /exam/[examId]
    participant API as /api/exams/[examId]
    participant DB as Supabase Postgres

    Student->>Runner: Open Exam Page
    Runner->>API: GET /api/exams/[examId] (Server time + status: UPCOMING/LIVE/ENDED)
    Student->>Runner: Click "এক্সাম শুরু করুন"
    API->>DB: Verify access (Free Exam or Enrolled) + check existing official LIVE attempt
    API->>DB: Insert ExamAttempt (is_official_live, started_at, expires_at)
    API-->>Runner: Questions + Options (NO correct_option, NO explanation) + serverNow
    loop Active Exam
        Student->>Runner: Pick option / Flag ("পরে দেখব")
        Runner->>Runner: Persist to localStorage (offline resilience)
        Runner->>API: Periodic PATCH /api/exams/attempts/[id]/draft
    end
    Student->>Runner: Confirm submit (with unanswered count warning) or Timer hits 00:00
    API->>DB: Verify server clock <= expires_at + 15s grace; grade answers server-side
    API->>DB: Save AttemptAnswers & final_score; compute Merit Rank (if is_official_live)
    API-->>Runner: Return Score, Merit Rank, and Solutions (respecting result_policy)
```

---

## 5. Supabase Security & Session Hardening

1. **Row Level Security (RLS) on All `public` Tables**:
   - Because RemEdu runs all reads/writes through **Next.js Server Components & Route Handlers** using Prisma (`DATABASE_URL` server-side), RLS is **enabled** on every table in Supabase's `public` schema with **no permissive `anon` policies** on sensitive tables (`users`, `questions`, `exam_attempts`, `enrollments`, `payments`).
   - This guarantees nobody can query `questions.correct_option` or student phone numbers through Supabase's public REST Data API using the publishable/anon key!
2. **Single-Device Session Guard**:
   - When `site_settings.enforce_single_device = true`, logging in rotates `users.active_session_id` and stores it in the signed JWT. Any request carrying an older session ID receives `401 SESSION_INVALIDATED` and redirects to `/login?reason=device_limit`.
3. **RBAC Enforcement**:
   - `INSTRUCTOR` accounts can access `/admin/courses`, `/admin/classes`, and `/admin/exams` only; attempts to hit `/admin/students`, `/admin/enrollments`, or `/admin/settings` return `403 Forbidden`.
4. **Phase 2 Payment Hook**:
   - `enrollStudent(userId, courseId, { method, paymentId, adminId })` is encapsulated in a single domain service so Phase 2 bKash webhooks reuse the exact same enrollment activation transaction.
