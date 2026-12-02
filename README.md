# RemEdu — Finalized Software Documentation (v2.0)

**Product Name:** RemEdu (*"RemEdu - Dreamers of JU"*)  
**Target Domain:** `remedu.com` / `remedu.com.bd` / `remedu.xyz`  
**Phase 1 Focus:** Jahangirnagar University (JU) D Unit (modularly extensible to `A, B, C...` and other universities without code changes)

---

## Connected Infrastructure

| Platform | Resource | Status |
| :--- | :--- | :--- |
| **GitHub** | `https://github.com/mamun390/RemEdu` (`main` branch) | Connected |
| **Vercel** | Project `remedu` (`https://remedu.vercel.app`) — auto-deploys from `main` | Connected |
| **Supabase** | Project `remedu` (`dqmxlsospqyajneeaphd`, region `ap-southeast-1`) | Provisioned (`ACTIVE_HEALTHY`) |

---

## Finalized Architecture Philosophy

RemEdu merges the **RemEdu Design & Feature Brief** with the strongest UX and architectural patterns from `admissionwarrior.com`, `brotherssuggestions.com`, and `prostuty.online`:
1. **Zero Video / PDF Hosting Overhead (Phase 1)**: Class videos stay on **YouTube (Unlisted)** and notes stay on **Google Drive** as external links unlocked by enrollment—keeping hosting fast and low-cost on 3G/4G networks.
2. **Native In-Site MCQ Exam Engine**: Only the exam system and structured platform data live in **Supabase PostgreSQL**. Exams are created from **Excel (`.xlsx`) Bengali Unicode** uploads, run with server-synchronized timers and offline `localStorage` draft protection, and support **Upcoming → Live (1-attempt Merit) → Result & Solutions → Practice Mode**.
3. **WhatsApp-First Purchase (Phase 1) → bKash Auto-Enroll (Phase 2)**: Clicking `"কোর্স কিনুন"` opens a pre-filled WhatsApp chat (`01645545446` / backup `01300508384`), and Admins enroll students instantly by phone number—with clean payment/OTP abstractions ready for Phase 2.
4. **High-Trust Bengali EdTech UI**: **Sky-Blue (`#38B6FF`) + Dark Navy + Clean White** design system, **Hind Siliguri** typography, interactive Hero MCQ preview, Top-3 Merit Podium, Mobile Bottom Navigation Bar, and persistent Floating WhatsApp button.

---

## Documentation Index

| Document | File | Scope |
| :--- | :--- | :--- |
| **1. Software Requirements Specification (SRS)** | [docs/01-SRS.md](./docs/01-SRS.md) | Finalized functional & non-functional requirements (`FR-01`–`FR-11`), Brief Traceability Matrix, Phase 1–3 scope |
| **2. Software Design Specification (SDS)** | [docs/02-SDS.md](./docs/02-SDS.md) | Next.js + Supabase + Vercel architecture, `.xlsx` parser/exporter, anti-cheat exam engine, RLS & single-device session design |
| **3. Database Schema & ERD** | [docs/03-DATABASE-SCHEMA.md](./docs/03-DATABASE-SCHEMA.md) | Mermaid ERD, PostgreSQL/Supabase tables, RLS policy model, and performance indexes |
| **4. API & Route Specification** | [docs/04-API-SPECIFICATION.md](./docs/04-API-SPECIFICATION.md) | 6-section sitemap + mobile bottom nav + admin routes, REST API endpoints, `.xlsx` & RBAC contracts |
| **5. UI/UX Design System** | [docs/05-UI-UX-DESIGN-SYSTEM.md](./docs/05-UI-UX-DESIGN-SYSTEM.md) | Sky-Blue (`#38B6FF`) & Clean White tokens, Hind Siliguri font scale, Class/Exam cards, and Exam Runner UX |
| **6. Implementation Roadmap** | [docs/06-IMPLEMENTATION-ROADMAP.md](./docs/06-IMPLEMENTATION-ROADMAP.md) | Phased build plan (Phase 1 MVP → Phase 2 bKash/OTP → Phase 3 Multi-unit & Student Tools) & deliverables |
