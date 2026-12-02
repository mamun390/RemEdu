# Software Design Specification (SDS) — RemEdu

**Version:** 1.1  
**Date:** 2026-12-02  
**Product:** RemEdu  

---

## 1. System Architecture

RemEdu uses a **lean, full-stack Next.js App Router + PostgreSQL** architecture designed for high reliability on Bangladeshi mobile networks and low operational cost:
- **Zero Video/PDF Storage**: Unlisted YouTube links and Google Drive links are stored as metadata URLs in PostgreSQL.
- **Exam-Centric Backend**: Server-authoritative exam timers, Excel (`.xlsx`) parser/exporter, grading engine, and single-device session checks run securely on Next.js Route Handlers backed by PostgreSQL (and optional Redis for burst live-exam caching).

```mermaid
flowchart TB
    Student["Student Mobile / Desktop Browser (Next.js + Tailwind + Hind Siliguri)"]
    Admin["Admin / Teacher Browser (Mobile-Ready CMS)"]
    CDN["Cloudflare SSL & CDN"]
    App["Next.js App Router (SSR + API Route Handlers + Auth)"]
    DB[("PostgreSQL (Units, Courses, Classes, Exams, Attempts, Enrollments)")]
    Cache[("Optional Redis (Live Exam Timer Cache & Session Locks)")]
    ExtMedia["External Links: YouTube (Videos) & Google Drive (PDF Notes)"]
    WA["WhatsApp Deep Link (wa.me/8801645545446) — Phase 1"]
    Bkash["bKash Gateway — Phase 2 Hook"]

    Student --> CDN --> App
    Admin --> CDN --> App
    App --> DB
    App -.-> Cache
    Student -.->|"New Tab"| ExtMedia
    Student -.->|"Buy Course"| WA
    App -.->|"Phase 2"| Bkash
```

---

## 2. Recommended Tech Stack

| Layer | Selection | Why It Fits RemEdu |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router, TypeScript)** | Fast SSR/ISR for mobile 3G/4G loads, built-in SEO/OpenGraph tags, unified frontend + API backend. |
| **Styling & UI** | **Tailwind CSS + Lucide Icons + `dnd-kit`** | Rapid sky-blue (`#38B6FF`) clean white UI, touch-friendly bottom nav, drag-to-reorder subjects/chapters in Admin. |
| **Font** | **`Hind Siliguri`** (`next/font/google`) | Self-hosted zero-FOUT Bengali & English rendering as specified in the RemEdu brief. |
| **Excel Parser / Exporter** | **`exceljs` or `xlsx` (SheetJS)** | Reliable `.xlsx` Bengali Unicode reading (with row-by-row validation preview) and Merit List `.xlsx` export. |
| **Database & ORM** | **PostgreSQL + Prisma ORM** | Relational integrity across Units → Courses → Subjects → Chapters → Classes, Questions, Attempts, and Enrollments. |
| **Auth & Sessions** | **Auth.js / JWT + Server Session Table** | Phone + Password auth, optional `active_session_token` check for single-device login enforcement, and RBAC (`ADMIN`, `INSTRUCTOR`, `STUDENT`). |
| **Hosting** | **Vercel + Neon/Supabase PostgreSQL** (or VPS with Docker + Cloudflare) | Handles concurrent live exam traffic spikes smoothly with automatic SSL (`https`). |

---

## 3. Project Directory Structure

```text
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                  # Homepage (Hero, Notice banner, Courses, Free Exams, Footer)
│   │   ├── courses/
│   │   │   ├── page.tsx              # Courses by Unit/Category
│   │   │   └── [slug]/page.tsx       # Subject tabs -> Chapters -> Class cards (YouTube/Drive/Exam)
│   │   ├── free-exams/page.tsx       # Free Exam hub & leaderboards
│   │   └── login/ | register/        # Phone + Password auth
│   ├── (student)/
│   │   ├── dashboard/page.tsx        # My Courses, Next Live Exam countdown, Latest Classes, Recent Results
│   │   ├── results/page.tsx          # All exam scores, merit ranks & solution links
│   │   ├── exam/[examId]/page.tsx    # Pre-exam screen -> Live/Practice Runner -> Result & Solutions
│   │   └── profile/page.tsx          # Student info & device session status
│   ├── (admin)/admin/
│   │   ├── page.tsx                  # Overview metrics
│   │   ├── units/                    # University & Unit management (JU D, A, B, C...)
│   │   ├── courses/                  # Courses, drag-reorder Subjects/Chapters, Class links
│   │   ├── exams/                    # Excel upload preview, exam settings, duplicate, question editor
│   │   ├── results/[examId]/         # Merit list, hard-question analytics, .xlsx export
│   │   ├── students/                 # Phone search, manual Enroll/Revoke, Block toggle
│   │   ├── notices/                  # Homepage banner & notices
│   │   └── settings/                 # WhatsApp numbers, Telegram/FB links, logo, device-limit toggle
│   └── api/                          # Route Handlers
├── components/
│   ├── layout/                       # Header, MobileBottomNav, Footer, FloatingWhatsApp
│   ├── courses/                      # SubjectAccordion, ClassCard, LockOverlay, BuyWhatsAppButton
│   ├── exam/                         # ExamRunner (Single & All-in-one modes), QuestionPalette, Timer
│   └── admin/                        # ExcelUploaderPreview, SortableTree, ResultAnalytics
└── lib/
    ├── auth.ts                       # Phone normalization, bcrypt, RBAC & single-device check
    ├── excel-exam-parser.ts          # Bengali Unicode .xlsx parser + validator + template generator
    ├── exam-engine.ts                # Shuffle (deterministic per attempt or random), server grading
    └── whatsapp.ts                   # Dynamic wa.me/<number>?text=<course> builder
```

---

## 4. Core Technical Workflows

### 4.1 Excel (`.xlsx`) Exam Import Pipeline
```mermaid
sequenceDiagram
    actor Admin
    participant UI as /admin/exams/new
    participant API as POST /api/admin/exams/parse-excel
    participant Save as POST /api/admin/exams

    Admin->>UI: Upload .xlsx file
    UI->>API: Send multipart/form-data (.xlsx)
    API->>API: Parse Rows 2..N (UTF-8 Bengali), normalize F (A-D / ক-ঘ / 1-4)
    API-->>UI: Return { validCount, errors: [{ row, reason }], previewRows }
    Note over Admin,UI: Admin reviews preview & fixes/confirms
    Admin->>UI: Configure Live window, duration, negative mark & click Confirm
    UI->>Save: Save Exam + Questions + ExamQuestions in single DB Transaction
    Save-->>UI: 201 Created (Exam published/scheduled)
```

### 4.2 Live vs. Practice Exam Lifecycle & Anti-Cheat Flow
```mermaid
sequenceDiagram
    actor Student
    participant UI as /exam/[examId]
    participant API as /api/exams/[examId]
    participant DB as PostgreSQL

    Student->>UI: Open Exam
    UI->>API: GET /api/exams/[examId]/meta (Server clock, status: UPCOMING/LIVE/PRACTICE)
    Student->>UI: Click "পরীক্ষা শুরু করো"
    API->>DB: Check Enrollment (if paid) & check if LIVE attempt already exists
    alt LIVE attempt already submitted
        API-->>UI: 409 Already Attempted Live (offer Practice Mode if window ended)
    else Start Allowed
        API->>DB: Create ExamAttempt (is_official_live, started_at, expires_at)
        API-->>UI: Return questions/options (NO is_correct, NO explanation) + serverTime
    end
    loop During Exam
        Student->>UI: Select answers / Flag ("পরে দেখব")
        UI->>UI: Save immediately to localStorage (offline safe)
        UI->>API: Periodic PATCH /api/exams/attempts/[id]/draft
    end
    Student->>UI: Submit (or timer hits 00:00 -> auto-submit)
    API->>DB: Verify deadline (expires_at + 15s grace), grade on server
    API->>DB: Persist AttemptAnswers & final_score; compute Merit Rank if is_official_live
    API-->>UI: Return Score, Rank, and Solutions (if release policy allows)
```

### 4.3 WhatsApp Purchase & Phase 2 bKash Abstraction
- **Phase 1**: `CoursePurchaseButton` generates `https://wa.me/${settings.whatsappPrimary}?text=${encodeURIComponent(\`আমি ${course.title} কোর্সটি কিনতে চাই।\`) }`. Admin enters the student's phone number in `/admin/students` or `/admin/courses/[id]` to create an `Enrollment` (`status = ACTIVE`).
- **Phase 2 Hook**: Every enrollment links optionally to a `payment_id` in `payments`. Adding bKash simply inserts a `PENDING` payment, redirects to bKash tokenized checkout, and on callback executes the exact same `activateEnrollment(userId, courseId, paymentId)` domain service.

### 4.4 Optional Single-Device Login Enforcement
- When `SiteSettings.enforceSingleDevice === true`:
  1. On login, server generates a random `sessionVersionId`, saves it on `users.active_session_id`, and embeds it inside the user's HTTP-only JWT cookie.
  2. Protected middleware/API helpers compare `token.sessionVersionId === user.active_session_id`.
  3. Logging in from a second phone overwrites `active_session_id`, automatically signing out the previous device with a friendly Bengali notice (`"অন্য ডিভাইস থেকে লগইন করা হয়েছে"`).

---

## 5. Security & Reliability Checklist
- **Phone Normalization**: All Bangladeshi numbers (`+8801...`, `8801...`, `01...`) normalize to `01XXXXXXXXX` on signup, login, and admin enrollment lookup so mismatches never occur.
- **Role Isolation**: `INSTRUCTOR` middleware permits access strictly to `/admin/courses`, `/admin/classes`, and `/admin/exams`; `/admin/students`, `/admin/enrollments`, and `/admin/settings` require `ADMIN`.
- **Resilient Live Submissions**: If a student's mobile 3G drops at 9:20 PM, answers remain safe in `localStorage` keyed by `attemptId` and auto-sync when connectivity returns.
