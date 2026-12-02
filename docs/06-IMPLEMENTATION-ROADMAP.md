# Implementation Roadmap & Deliverables — RemEdu (Finalized)

**Version:** 2.0 (Finalized)  
**Infrastructure:** GitHub (`mamun390/RemEdu`) · Vercel (`remedu.vercel.app`) · Supabase (`dqmxlsospqyajneeaphd`, `ap-southeast-1`)

---

## Phase 1: MVP Launch (Immediate Build Scope)

### Step 1 — Project Setup, Database & Design Shell
- [ ] Initialize Next.js (App Router, TypeScript) + Tailwind CSS + `Hind Siliguri` font + `sonner` + `lucide-react` + `exceljs` + `@dnd-kit/core`.
- [ ] Configure Prisma ORM against Supabase PostgreSQL (`DATABASE_URL` + `DIRECT_URL`), push schema, enable RLS on all `public` tables, and seed initial **JU D Unit** data + `site_settings` (`01645545446`, `01300508384`, `t.me/juaandd`).
- [ ] Set Supabase & auth env vars in `.env.local` and Vercel Project Settings (`remedu`).
- [ ] Build shared Sky-Blue (`#38B6FF`) + Clean White layout: Desktop Header, Mobile Bottom Navigation Bar (`হোম`, `কোর্স`, `এক্সাম`, `প্রোফাইল`), Footer (`"RemEdu - Dreamers of JU"`), Notice Banner, and Floating WhatsApp button.

### Step 2 — Auth, Courses & WhatsApp Purchase Flow
- [ ] Implement Phone (`01XXXXXXXXX`) + Password auth (`/register`, `/login`), Student `/dashboard`, and Admin-toggleable Single-Device Session Guard.
- [ ] Build Homepage (`/`) with Sky-Blue Hero + Interactive Demo MCQ Widget, Active Notice Banner, Featured Courses, Free Exam Preview, and Trust section.
- [ ] Build `/courses` and `/courses/[slug]` with Subject Tabs/Accordion → Chapters → Class Cards (`▶ ক্লাস দেখুন` YouTube, `নোট দেখুন` Drive, `এক্সাম দিন`, `"দেখা হয়েছে"` toggle, `"শিগগির আসছে"` empty state, Lock + WhatsApp `"কোর্স কিনুন"`).

### Step 3 — Native In-Site MCQ Exam Engine & Excel (`.xlsx`) Import
- [ ] Build Bengali Unicode `.xlsx` parser (`A–H` columns, `A-D / ক-ঘ / 1-4` normalization, safe handling of extra columns) + Pre-save Preview & Row Error Validator + Downloadable `.xlsx` Sample Template.
- [ ] Build Exam Lifecycle (`Upcoming` countdown → `Live` 1-attempt server-timed → `Result & Merit List` → `Practice Mode` unlimited retakes).
- [ ] Build `/free-exams` section (Name + Phone signup required to save scores & enter Merit List).
- [ ] Build Exam Runner (`একসাথে সব` + `একটি করে প্রশ্ন`, Question Grid, `"পরে দেখব"`, `localStorage` offline answer persistence, pre-submit unanswered warning modal).
- [ ] Build `/results` (`আমার রেজাল্ট`) + Top-3 Merit Podium + per-question solution & explanation view.

### Step 4 — Mobile-Usable Admin Panel & Production Verification
- [ ] Build `/admin`:
  - Units & Universities CRUD (codeless expansion)
  - Courses, Drag-to-Reorder Subjects/Chapters & Class Links (Publish/Hide)
  - Excel Exam Upload → Preview → Settings → Publish + Question Editor + Duplicate Exam
  - Exam Analytics (Merit List, Average Score, Most-Missed Questions, `.xlsx` Export)
  - Students (Search Name/Phone, Instant Phone Enroll/Revoke, Block toggle)
  - Notices & Homepage Banner + Site Settings (WhatsApp numbers, Telegram/FB links, Logo, Single-device toggle)
  - Scoped `INSTRUCTOR` vs `ADMIN` role separation.
- [ ] Verify SEO/OpenGraph preview tags, mobile 3G/4G responsiveness, build/typecheck, push to `main`, and verify live deployment on `https://remedu.vercel.app`.

---

## Phase 2: Payment & Auth Automation
- [ ] Integrate **bKash Payment Gateway** using the existing `payments` table & `enrollStudent` service for automatic enrollment.
- [ ] Add **SMS OTP** login, registration verification, and password reset.
- [ ] Add live exam & result notifications.

---

## Phase 3: Multi-University Expansion & Student Tools
- [ ] Add more units (`JU A, B, C`) and universities (`DU, RU, CU, Medical, GST`) via Admin.
- [ ] Subject-wise & chapter-wise weakness analytics dashboard.
- [ ] Optional **Admission Exam Calendar** & **GPA Eligibility Calculator** modules.

---

## Deliverables Summary
1. Live responsive **RemEdu** Web App & mobile-friendly Admin Panel on Vercel + Supabase.
2. Downloadable **Sample Excel Template (`.xlsx`)** for Bengali MCQ exam uploads.
3. Brief Admin Usage Guide covering Excel uploads, phone-based enrollment, and course management.
