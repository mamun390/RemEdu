# Implementation Roadmap & Deliverables — RemEdu

**Version:** 1.1  
**Date:** 2026-12-02  
**Domain Target:** `remedu.com` / `remedu.com.bd` / `remedu.xyz`

---

## Phase 1: MVP Launch (Immediate Priority)

### Milestone 1.1 — Foundation & Design System
- [ ] Scaffold Next.js (App Router, TypeScript) + Tailwind CSS + `Hind Siliguri` font.
- [ ] Apply RemEdu Sky-Blue (`#38B6FF`) + Dark Navy + Clean White theme tokens.
- [ ] Build shared layout: Responsive Header, **Mobile Bottom Navigation Bar**, Footer (`"RemEdu - Dreamers of JU"` + `wa.me/8801645545446` + `t.me/juaandd`), and Floating WhatsApp button.
- [ ] Set up PostgreSQL + Prisma schema (`universities`, `admission_units`, `courses`, `subjects`, `chapters`, `classes`, `exams`, `questions`, `exam_attempts`, `enrollments`, `notices`, `site_settings`) and seed initial JU D Unit data.

### Milestone 1.2 — Auth, Course Links & WhatsApp Enrollment
- [ ] Implement Phone (`01XXXXXXXXX`) + Password auth (`/register`, `/login`), Student `/dashboard`, and optional single-device session guard.
- [ ] Build `/courses` and `/courses/[slug]`: Subject tabs/accordions → Chapters → Class cards (`▶ ক্লাস দেখুন` YouTube, `📄 নোট দেখুন` Drive, `📝 এক্সাম দিন`, `"দেখা হয়েছে"` toggle, `"শিগগির আসছে"` empty state, and Lock overlay for unpaid visitors).
- [ ] Build WhatsApp `"কোর্স কিনুন"` deep-link generator with pre-filled course name message.

### Milestone 1.3 — Native MCQ Exam Engine & Excel Import
- [ ] Build Bengali Unicode `.xlsx` parser (`A–H` columns, flexible `A-D / ক-ঘ / 1-4` answer normalization) + pre-save row validation preview + downloadable `.xlsx` sample template.
- [ ] Build Exam Lifecycle (`Upcoming` countdown → `Live` 1-attempt server-timed → `Result & Merit List` → `Practice Mode` unlimited retakes).
- [ ] Build `/free-exams` section (requires free Name + Phone signup to save results/merit).
- [ ] Build mobile-first Exam Runner (All-on-one-page + One-by-one toggle, Question grid, `"পরে দেখব"` flag, `localStorage` offline answer safety, pre-submit unanswered warning).
- [ ] Build `/results` (`আমার রেজাল্ট`) + per-question solutions & Merit List leaderboard.

### Milestone 1.4 — Mobile-Usable Admin Panel & Go-Live
- [ ] Build `/admin`:
  - Units & Courses CRUD (modular so new units/universities need zero code edits)
  - Drag-to-reorder Subjects & Chapters + Class link manager
  - Excel Exam Upload → Preview → Settings → Publish + Question editor + Duplicate Exam
  - Exam Analytics (Merit List, Average Score, Most-Missed Question report, `.xlsx` Export)
  - Students Search (Name/Phone), Manual Phone Enroll/Revoke, Account Block
  - Notices & Homepage Banner + Site Settings (WhatsApp numbers, Telegram/FB, Logo, Single-device toggle)
  - Role separation (`ADMIN` vs `INSTRUCTOR`).
- [ ] Verify SEO/OpenGraph tags for Facebook link previews, SSL (`https`), daily DB backups, and 3G/4G mobile load performance.

---

## Phase 2: Automation & Scale
- [ ] Integrate **bKash Payment Gateway** using the existing `payments` table & `activateEnrollment` service for instant automated enrollment.
- [ ] Add **SMS OTP** registration & password reset.
- [ ] Add in-app/SMS notifications for upcoming live exams and published results.

---

## Phase 3: Multi-Unit Expansion & Analytics
- [ ] Launch additional units (`JU A, B, C`) and universities (`DU, RU, CU, GST`) purely via Admin configuration.
- [ ] Subject-wise & chapter-wise student performance analytics dashboard.

---

## Deliverables Checklist (Matching Project Brief)
1. **Responsive Web App & Admin Panel** deployed on live domain with SSL (`https`).
2. **Downloadable Sample Excel Template (`.xlsx`)** for uploading Bengali Unicode MCQ exams.
3. **Admin Quick-Start Guide / Walkthrough** covering Excel exam uploads, phone-based student enrollment, and course management.
4. **Domain, Hosting & Maintenance Breakdown** (annual domain + managed PostgreSQL + Next.js hosting costs).
