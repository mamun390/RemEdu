# RemEdu — Software Documentation Index

**RemEdu** (*"RemEdu - Dreamers of JU"*) is a mobile-first Bangladeshi university admission preparation platform, launching with **Jahangirnagar University (JU) D Unit** and architected to scale effortlessly across additional units (`A, B, C...`) and universities without code changes.

Its architecture combines the proven strengths of leading local EdTech platforms while staying lean and practical:
- **Zero Video/PDF Hosting Overhead**: Class videos stay on **YouTube (Unlisted)** and notes stay on **Google Drive** as structured, access-controlled links (inspired by *Admission Warriors*).
- **Native In-Site MCQ Exam Engine**: Full exam lifecycle (Upcoming → Live → Merit Result → Practice Mode) powered by **Excel (`.xlsx`) Bengali Unicode import** and anti-cheat server-side grading (inspired by *Prostuty*).
- **Trust & WhatsApp-First Enrollment (Phase 1)**: Notice banners, clean course/chapter hierarchy, instant WhatsApp purchase links (`wa.me/8801645545446`), and phone-number-based admin enrollment—architected cleanly for **bKash Auto-Enroll** and **OTP** in Phase 2 (inspired by *Brothers Suggestion*).

---

## Documentation Suite

| Document | File | Description |
| :--- | :--- | :--- |
| **1. Software Requirements Specification (SRS)** | [docs/01-SRS.md](./docs/01-SRS.md) | Complete functional & non-functional requirements aligned with the RemEdu Brief (`FR-01`–`FR-10`), Phase 1–3 scope, Excel `.xlsx` spec, and exam lifecycle |
| **2. Software Design Specification (SDS)** | [docs/02-SDS.md](./docs/02-SDS.md) | System architecture, tech stack, directory structure, Excel parser & exam security flows, single-device session design, and Phase 2 bKash hooks |
| **3. Database Schema & ERD** | [docs/03-DATABASE-SCHEMA.md](./docs/03-DATABASE-SCHEMA.md) | Mermaid ERD, PostgreSQL/Prisma tables (`units`, `courses`, `subjects`, `chapters`, `classes`, `exams`, `questions`, `enrollments`, `site_settings`), and indexes |
| **4. API & Route Specification** | [docs/04-API-SPECIFICATION.md](./docs/04-API-SPECIFICATION.md) | App Router sitemap (6 core pages + mobile bottom nav + admin), REST API endpoints, `.xlsx` import/export contracts, and RBAC rules |
| **5. UI/UX Design System** | [docs/05-UI-UX-DESIGN-SYSTEM.md](./docs/05-UI-UX-DESIGN-SYSTEM.md) | RemEdu Sky-Blue (`#38B6FF`) & Clean White design tokens, Hind Siliguri typography, Mobile Bottom Nav, Class/Exam cards, and Exam Runner UX |
| **6. Implementation Roadmap** | [docs/06-IMPLEMENTATION-ROADMAP.md](./docs/06-IMPLEMENTATION-ROADMAP.md) | Phased build plan (Phase 1 MVP, Phase 2 bKash/OTP, Phase 3 Analytics), deliverables checklist, and hosting/deployment guide |
