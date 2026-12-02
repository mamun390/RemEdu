# Software Requirements Specification (SRS) — RemEdu (Finalized)

**Version:** 2.0 (Finalized)  
**Date:** 2026-12-02  
**Product Name:** RemEdu (*"RemEdu - Dreamers of JU"*)  
**Primary Market:** Bangladesh University Admission & Competitive Exam Preparation  

---

## 1. Introduction & Product Scope

### 1.1 Purpose
This finalized SRS defines every mandatory requirement for **RemEdu**, merging the **RemEdu Design & Feature Brief** with benchmarked best practices from `admissionwarrior.com`, `brotherssuggestions.com`, and `prostuty.online`.

### 1.2 Core Platform Pillars (Phase 1)
RemEdu launches focused on **Jahangirnagar University (JU) D Unit**, while keeping Units and Universities 100% database-driven so additional units (`A, B, C...`) and universities (`DU, RU, CU, Medical, GST`) can be added from the Admin Panel without code changes.

The platform executes **3 core jobs**:
1. **Structured Course, Class & Note Links**: Organize courses into `Subject → Chapter → Class` cards linking out to **Unlisted YouTube** videos and **Google Drive** PDF notes (no self-hosted video or PDF files).
2. **Native In-Site MCQ Exam Engine**: Host the full exam lifecycle, Excel (`.xlsx`) Bengali Unicode import, live merit rankings, and practice retakes directly inside RemEdu.
3. **WhatsApp-Guided Course Enrollment**: Route `"কোর্স কিনুন"` to pre-filled WhatsApp chats (`01645545446` / `01300508384`), followed by instant phone-number enrollment in Admin (with Phase 2 bKash auto-enrollment ready).

---

## 2. User Classes & Role Boundaries

| Role | Access & Capabilities |
| :--- | :--- |
| **Guest** | Browse Homepage, Notice Banner/Notices, Course Catalog, locked syllabus previews, Free Exam list, and public Merit Leaderboards. |
| **Registered Student (`STUDENT`)** | Phone + Password account; access Student Dashboard, take Free Exams, save Merit Results & review solutions, mark watched classes, and purchase courses via WhatsApp. |
| **Enrolled Student** | Unlocks paid Course YouTube class links, Google Drive note links, and course-exclusive Live & Practice exams. |
| **Instructor (`INSTRUCTOR`)** | Scoped CMS access: create/edit **Classes** (YouTube/Drive links) and **Exams** (`.xlsx` upload, question editing). Cannot access Student lists, Enrollments, or Site Settings. |
| **Administrator (`ADMIN`)** | Full CMS control: Units/Universities, Courses, Subjects/Chapters, Classes, Exams, Results Analytics & `.xlsx` Export, Student Search/Enroll/Block, Notices, Site Settings, and Instructor accounts. |

---

## 3. Functional Requirements (Mandatory Phase 1 + Roadmap)

### FR-01: Student Auth, Phone Identity & Single-Device Guard
- **FR-01.1**: Sign up and log in using **Name, Bangladeshi Mobile Phone Number (`01XXXXXXXXX`), and Password** (optional signup fields: `College Name`, `HSC Year`). Phone number is normalized (`01XXXXXXXXX`) so Admin can enroll students directly by phone.
- **FR-01.2**: Support an **Admin-toggleable Single-Device Login Limit** (`enforce_single_device`) so logging in from a second device invalidates the previous session to prevent paid account sharing.
- **FR-01.3 (Phase 2)**: SMS OTP registration/login and password reset.

### FR-02: Course Catalog, Hierarchy & Class Cards
- **FR-02.1**: Course catalog cards display cover image, Unit badge, title, fee (`৳`) + optional strikethrough original fee / `Free` badge, enrolled count, and `"বিস্তারিত"` CTA.
- **FR-02.2**: Inside `/courses/[slug]`, display **Subject Tabs/Accordion** (e.g., `জীববিজ্ঞান → রসায়ন → পদার্থবিজ্ঞান`, expandable to `ইংরেজি`, `সাধারণ জ্ঞান`) → **Chapters** → **Sequential Class Cards** (`ক্লাস ১, ক্লাস ২...`).
- **FR-02.3**: Every **Class Card** includes:
  - Class Title, Teacher Name, Date
  - `"▶ ক্লাস দেখুন"` button → opens Unlisted YouTube link in a new tab
  - `"নোট দেখুন"` button → opens Google Drive link in a new tab
  - `"এক্সাম দিন"` button → opens linked in-site MCQ exam (when attached)
  - `"দেখা হয়েছে"` checkbox → saves/displays personal watch progress for enrolled students.
- **FR-02.4**: Missing & Locked States:
  - Missing YouTube/Drive links render a disabled gray button labeled `"শিগগির আসছে"`.
  - Un-enrolled visitors on paid courses see a Lock icon (`🔒`) and `"কোর্স কিনুন"` WhatsApp CTA instead of class/note URLs.

### FR-03: Excel (`.xlsx`) Exam Import & Validation
- **FR-03.1**: Admin/Instructor uploads an `.xlsx` file (full **Bengali Unicode** UTF-8 support), Row 1 header, Row 2+ questions:
  - `A`: প্রশ্ন *(Required)*
  - `B`: অপশন ক (A) *(Required)*
  - `C`: অপশন খ (B) *(Required)*
  - `D`: অপশন গ (C) *(Required)*
  - `E`: অপশন ঘ (D) *(Required)*
  - `F`: সঠিক উত্তর *(Required — accepts `A/B/C/D`, `ক/খ/গ/ঘ`, or `1–4`)*
  - `G`: ব্যাখ্যা *(Optional — hidden in UI if empty)*
  - `H`: গুরুত্ব / ট্যাগ *(Optional — e.g. `★`, `"JU D ইউনিট"`, `"বিগত সাল"` — never blocks upload if blank)*
- **FR-03.2**: Extra columns (`বিষয়`, `অধ্যায়`) never break uploads (safely ignored or stored as tags). Schema includes an optional `image_url` field for future diagram support.
- **FR-03.3**: **Upload Preview**: Displays parsed question count and exact row-level errors (blank answer, missing options) before clicking `"কনফার্ম"` to save. Includes a downloadable `.xlsx` sample template in Admin.

### FR-04: Exam Settings & 4-Stage Lifecycle
- **FR-04.1**: Admin configures per exam: Title, Course or Free Section assignment, Pre-exam Instructions & Syllabus, Live Start & End datetime (`১০ ডিসেম্বর রাত ৯:০০ – ৯:৩০`), Duration (minutes), Marks per question (`1`), Negative Marking toggle + penalty (`0.25`), Shuffle Questions toggle, Shuffle Options toggle, and Result/Solution release rule (`Immediate after live ends` or `Scheduled time`).
- **FR-04.2**: **Lifecycle Stages**:
  1. **Upcoming**: Shows date, time, syllabus, marks distribution, and live countdown.
  2. **Live**: Strict **1 attempt** per student within the live window; server-authoritative timer; auto-submits when time ends; **counts toward Merit List**.
  3. **Ended / Result**: Shows total score, correct/wrong/skipped counts, Merit Position, Podium + Merit Leaderboard, and question-by-question solutions & explanations.
  4. **Practice Mode**: Once the live window ends, students can retake the exam unlimited times; scores are shown without modifying the official Merit List.

### FR-05: Free Exam Section & Interactive Hero Preview
- **FR-05.1**: Dedicated `/free-exams` page open to all visitors; saving scores and entering the Merit List requires free signup (`Name + Phone`), capturing prospective student leads.
- **FR-05.2**: Homepage includes an **Interactive Demo MCQ Widget** (inspired by Prostuty) letting visitors experience the sky-blue exam UI immediately.

### FR-06: Exam Runner UX & Network Resilience
- **FR-06.1**: Support switching between **All Questions on One Page** and **One Question at a Time** modes.
- **FR-06.2**: Sticky top bar displaying server-synced countdown timer and answered progress (`"উত্তর দেওয়া হয়েছে: ১২/২৫"`).
- **FR-06.3**: Numbered Question Grid Navigator to jump to any question + `"পরে দেখব"` (Flag for Review) toggle.
- **FR-06.4**: Instant `localStorage` draft persistence + automatic server sync so mobile network drops never lose answers.
- **FR-06.5**: Confirmation modal before submission showing unanswered count (`"৩টি প্রশ্ন বাকি, সাবমিট করবেন?"`).

### FR-07: Student Dashboard & My Results
- **FR-07.1**: `/dashboard` displays: My Enrolled Courses, Next Live Exam Countdown, Latest Classes, and Recent Results.
- **FR-07.2**: `/results` (`আমার রেজাল্ট`) lists all attempted exams, scores, merit positions, and links to inspect full solutions.

### FR-08: WhatsApp Enrollment (Phase 1) & Payment Extensibility
- **FR-08.1**: `"কোর্স কিনুন"` opens `https://wa.me/<primary_whatsapp>?text=<encoded_course_message>` (e.g., `"আমি JU D ইউনিট কোর্সটি কিনতে চাই।"`). Primary (`01645545446`) and backup (`01300508384`) numbers are editable in Admin Settings.
- **FR-08.2**: Admin searches student by phone number and clicks `"এনরোল"` to unlock the course immediately.
- **FR-08.3 (Phase 2)**: Clean `payments` service ready for **bKash Payment Gateway** auto-enrollment.

### FR-09: Admin Panel, Analytics & Content Management
- **FR-09.1**: Mobile-usable Admin CMS with:
  - **Courses & Units**: Create/edit courses, cover image, fee, paid/free, unit assignment (add new units/universities without code changes).
  - **Subjects & Chapters**: Add and drag-to-reorder subjects and chapters.
  - **Classes**: Manage title, teacher, date, YouTube link, Google Drive link, Publish/Hide.
  - **Exams**: Excel upload → preview → settings → publish; edit individual questions; **Duplicate Exam**.
  - **Results**: Merit List per exam, average score, **most-missed question analytics**, **Export Merit List to `.xlsx`**.
  - **Students**: Search by name/phone, enroll/revoke courses, block/unblock accounts.
  - **Notices**: Homepage banner & notices (e.g., `"আজ রাত ৯টায় লাইভ এক্সাম"`).
  - **Settings**: WhatsApp numbers, Telegram (`https://t.me/juaandd`), Facebook page link, Logo, Single-device toggle.

### FR-10: Mobile-First Navigation, Trust Elements & Support
- **FR-10.1**: Sticky **Mobile Bottom Navigation Bar** (`হোম`, `কোর্স`, `এক্সাম`, `প্রোফাইল`) with `>= 44px` touch targets.
- **FR-10.2**: Persistent **Floating WhatsApp Support Button** across public & dashboard pages (hidden inside active `/exam/[examId]` runner).
- **FR-10.3**: Trust & social-proof blocks on Homepage & Footer (`"RemEdu - Dreamers of JU"`, Telegram `t.me/juaandd`, WhatsApp `01645545446` & `01300508384`, Facebook page, student success/reviews highlights).

### FR-11: Phase 2 & Phase 3 Roadmap Features
- **Phase 2**: bKash Gateway auto-enroll, SMS OTP login/reset, live exam & result notifications.
- **Phase 3**: Additional universities/units, subject-wise weakness analytics, **Admission Exam Calendar**, and **GPA Eligibility Calculator** (inspired by Prostuty).

---

## 4. Brief-to-Requirement Traceability Matrix

| Brief Expectation | Requirement ID(s) | Status |
| :--- | :--- | :--- |
| JU D Unit Phase 1 + codeless multi-unit/university expansion | `FR-02`, `FR-09.1` | Mandatory Phase 1 |
| Sky-blue (`#38B6FF`) + Dark Blue + White + Hind Siliguri + `"RemEdu - Dreamers of JU"` | `05-UI-UX-DESIGN-SYSTEM.md` | Mandatory Phase 1 |
| 6 core page sections + Mobile Bottom Nav + Floating WhatsApp | `FR-10.1`, `FR-10.2`, `04-API-SPECIFICATION.md` | Mandatory Phase 1 |
| YouTube Unlisted + Google Drive external links + `"শিগগির আসছে"` + `"দেখা হয়েছে"` + Lock | `FR-02.2`–`FR-02.4` | Mandatory Phase 1 |
| Excel (`.xlsx`) A–H Bengali Unicode import + validation preview + template | `FR-03.1`–`FR-03.3` | Mandatory Phase 1 |
| Exam Settings + 4-stage Lifecycle (Upcoming, Live, Result, Practice) | `FR-04.1`, `FR-04.2` | Mandatory Phase 1 |
| Free Exam lead capture (`Name + Phone`) | `FR-05.1` | Mandatory Phase 1 |
| Dual-mode Exam UX + Palette + `"পরে দেখব"` + `localStorage` offline sync + Submit modal | `FR-06.1`–`FR-06.5` | Mandatory Phase 1 |
| WhatsApp purchase (`wa.me/8801645545446?text=...`) + Admin phone enroll | `FR-08.1`, `FR-08.2` | Mandatory Phase 1 |
| Mobile Admin Panel + Drag-reorder + Duplicate Exam + Hardest Question + `.xlsx` Export + Instructor role | `FR-09.1`, `Section 2` | Mandatory Phase 1 |
| Single-device login limit option | `FR-01.2` | Mandatory Phase 1 |
| bKash auto-enroll, OTP login, Notifications | `FR-01.3`, `FR-08.3`, `FR-11` | Phase 2 |
| Multi-university analytics, Admission Calendar, GPA Calculator | `FR-11` | Phase 3 |

---

## 5. Non-Functional Requirements

| Category | Target |
| :--- | :--- |
| **Speed on 3G/4G** | Optimized SSR/ISR pages, minimal client JS, fast Bengali font subsetting (`LCP < 2.5s`). |
| **Live Exam Concurrency** | Supports hundreds of concurrent 9:00 PM Live Exam participants via pooled Supabase Postgres connections and client-side draft resilience. |
| **Security & Anti-Cheat** | HTTPS/SSL via Vercel + Cloudflare; `correct_option` and `explanation` strictly stripped from active exam API payloads; Supabase RLS enabled on all `public` tables; bcrypt passwords. |
| **SEO & Social Sharing** | Dynamic `<title>`, meta descriptions, and OpenGraph preview tags (`og:image`, `og:title`) for Facebook sharing. |
| **Reliability & Backups** | Supabase automated database backups + downloadable Merit `.xlsx` exports. |
