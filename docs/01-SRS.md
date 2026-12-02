# Software Requirements Specification (SRS) — RemEdu

**Version:** 1.1  
**Date:** 2026-12-02  
**Product Name:** RemEdu (*"RemEdu - Dreamers of JU"*)  
**Target Domain:** `remedu.com` / `remedu.com.bd` / `remedu.xyz`  
**Source Inputs:** RemEdu Design & Feature Brief (`@Shopno`) + Competitive Analysis (`admissionwarrior.com`, `brotherssuggestions.com`, `prostuty.online`)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the complete functional and non-functional requirements for **RemEdu**, an online university admission preparation platform designed primarily for mobile students in Bangladesh.

### 1.2 Product Vision & Core Scope
Phase 1 centers on **Jahangirnagar University (JU) D Unit**, while keeping universities and admission units data-driven so new units (`A, B, C...`) and universities (`DU, RU, CU, Medical, GST`) can be added from the Admin Panel without code changes.

RemEdu focuses on **3 core jobs**:
1. **Structured Class & Note Links**: Present courses organized by Subject → Chapter → Class cards linking out to **Unlisted YouTube** videos and **Google Drive** PDF notes (no self-hosted video or PDF storage in Phase 1).
2. **Native In-Site MCQ Exam System**: Host the complete exam database and runner inside RemEdu—powered by **Excel (`.xlsx`) upload with Bengali Unicode**, supporting Live Merit Exams, Practice Mode, and Free Exams.
3. **WhatsApp-Guided Enrollment (Phase 1) → bKash Auto-Enroll (Phase 2)**: Route `"কোর্স কিনুন"` clicks directly to pre-filled WhatsApp chats (`wa.me/8801645545446`) for manual Admin phone-based enrollment, with clean payment abstractions ready for bKash in Phase 2.

---

## 2. User Roles & Personas

| Role | Description | Permissions |
| :--- | :--- | :--- |
| **Guest (Visitor)** | Prospective student on mobile/desktop | View Homepage, Notice banners, Course catalog, Course syllabus overview (locked links), and Free Exam listings (sign-up required to save results/merit). |
| **Registered Student** | Authenticated student (`STUDENT`) | Access Dashboard, take Free Exams, view saved Results & Merit Ranks, initiate WhatsApp course purchases. |
| **Enrolled Student** | Student enrolled in a specific paid/free course | Unlock YouTube class links, Google Drive note links, mark classes as watched, take paid course Live & Practice exams. |
| **Instructor / Teacher** | Subject teacher (`INSTRUCTOR`) | Add/edit Classes (YouTube/Drive links) and Exams (Excel upload/question edits) only. Cannot manage Students, Enrollments, or Site Settings. |
| **Administrator** | Platform owner (`ADMIN`) | Full CRUD over Units/Universities, Courses, Subjects, Chapters, Classes, Exams, Results export, Students, Enrollments, Notices, Settings, and Instructor accounts. |

---

## 3. Functional Requirements

### FR-01: Student Authentication & Single-Device Control
- **FR-01.1**: Sign up and log in using **Name, Bangladeshi Mobile Phone Number (`01XXXXXXXXX`), and Password** (optional fields: `College Name`, `HSC Year`). Phone number serves as the primary lookup key for Admin manual enrollment.
- **FR-01.2**: Support **optional single-device session enforcement** (configurable in Admin Settings) so logging in on a new device invalidates or blocks concurrent paid account sharing.
- **FR-01.3**: **Phase 2 Ready**: Architecture supports adding SMS OTP login/password-reset without altering user records.

### FR-02: Course Hierarchy, Classes & External Links
- **FR-02.1**: Data-driven taxonomy: `University / Unit (e.g., JU D Unit) → Course → Subject (Biology, Chemistry, Physics, English, GK) → Chapter → Class (Sequential: Class 1, Class 2...)`.
- **FR-02.2**: Each **Class Card** displays:
  - Class Title, Instructor Name, and Date
  - `"▶ ক্লাস দেখুন"` button (opens Unlisted YouTube link in a new tab)
  - `"নোট দেখুন"` button (opens Google Drive link in a new tab)
  - `"এক্সাম দিন"` button (links directly to the associated in-site MCQ exam if present)
  - `"দেখা হয়েছে"` (Mark as Watched) checkbox to track student progress.
- **FR-02.3**: Access & Missing-Link Rules:
  - Paid course links are hidden behind a **Lock Icon (`🔒`) + `"কোর্স কিনুন"`** button for un-enrolled visitors.
  - If a YouTube or Google Drive URL is empty, the button appears disabled/grayed out displaying `"শিগগির আসছে"`.

### FR-03: Excel (`.xlsx`) Question Import Pipeline
- **FR-03.1**: Admin/Instructor uploads an `.xlsx` file (full **Bengali Unicode** support) where Row 1 is the header and Row 2+ are questions:
  - **Col A (Required)**: Question text (`প্রশ্ন`)
  - **Col B (Required)**: Option ক / A
  - **Col C (Required)**: Option খ / B
  - **Col D (Required)**: Option গ / C
  - **Col E (Required)**: Option ঘ / D
  - **Col F (Required)**: Correct Answer (accepts `A/B/C/D`, `ক/খ/গ/ঘ`, or `1/2/3/4`, case-insensitive)
  - **Col G (Optional)**: Explanation (`ব্যাখ্যা` — omitted in UI if blank)
  - **Col H (Optional)**: Importance / Tag (`গুরুত্ব / ট্যাগ`, e.g., `★`, `JU D ইউনিট`, `বিগত সাল`)
- **FR-03.2**: Extra columns (e.g., `বিষয়`, `অধ্যায়`) must not break parsing (ignored or stored as tags). Future support for an `Image URL` column must be accommodated.
- **FR-03.3**: **Pre-Save Preview & Validation**: Display total questions parsed and row-level errors (missing option, blank/invalid answer) before confirming save. Provide a **downloadable `.xlsx` sample template** in Admin.

### FR-04: Exam Configuration & Lifecycle
- **FR-04.1**: Configurable Exam Settings:
  - Exam Name, Target Course (or Free Section), Pre-exam Instructions & Syllabus text
  - Live Start & End Datetime window (e.g., `১০ ডিসেম্বর রাত ৯:০০ – ৯:৩০`)
  - Duration in minutes (e.g., `২০ মিনিট`), Marks per question (e.g., `1`)
  - Negative Marking toggle + deduction per wrong answer (e.g., `0.25`)
  - Question Shuffle toggle & Option Shuffle toggle
  - Result & Solution visibility rule (`Immediate after live ends` or `At specific scheduled time`).
- **FR-04.2**: **4-Stage Exam Lifecycle**:
  1. **Upcoming**: Exam card shows date, time, syllabus, mark distribution, and live countdown.
  2. **Live**: Strict **1 attempt** per student within the live window; server-authoritative timer; auto-submits on timeout; **only Live attempts count toward the Merit List**.
  3. **Ended / Result**: Displays score, correct/wrong/skipped counts, merit rank, leaderboard, and full per-question solution + explanation.
  4. **Practice Mode**: Once the live window closes, students may retake the exam unlimited times; scores are shown immediately without altering the official Merit List.

### FR-05: Free Exam Section (Lead Generation)
- **FR-05.1**: Dedicated `/free-exams` section accessible from main navigation.
- **FR-05.2**: Anyone can view free exam details; saving scores and appearing on the merit leaderboard requires a free account (`Name + Phone Number`).

### FR-06: Exam Runner UX & Offline Resilience
- **FR-06.1**: Support toggling between **All Questions on One Page** and **One Question at a Time** view.
- **FR-06.2**: Sticky top bar with live countdown timer and answered progress (`উত্তর দেওয়া হয়েছে: ১২/২৫`).
- **FR-06.3**: Numbered Question Palette allowing instant jump to any question and `"পরে দেখব"` (Flag for Review) marking.
- **FR-06.4**: **Network Drop Protection**: Answers persist immediately in `localStorage` and sync to the server on reconnect.
- **FR-06.5**: Pre-submit confirmation modal warning of unanswered items (e.g., `"৩টি প্রশ্ন বাকি, সাবমিট করবেন?"`).

### FR-07: Student Dashboard & Results
- **FR-07.1**: Post-login `/dashboard` shows: My Enrolled Courses, Next Live Exam Countdown, Latest Added Classes, and Recent Exam Results.
- **FR-07.2**: `/results` (`আমার রেজাল্ট`) lists all attempted exams with score, merit position, and one-click access to full question-by-question solutions.

### FR-08: Course Purchase via WhatsApp (Phase 1) & Future Payment Hook
- **FR-08.1**: Clicking `"কোর্স কিনুন"` opens `https://wa.me/<configured_whatsapp>?text=<pre-filled message>` (e.g., `"আমি JU D ইউনিট কোর্সটি কিনতে চাই।"`), using primary `01645545446` (editable in Admin, with `01300508384` as backup).
- **FR-08.2**: Admin verifies payment offline and enrolls the student by **phone number** in the Admin Panel, immediately unlocking course content.
- **FR-08.3**: **Phase 2 Ready**: `Payment` table and checkout service layer support plugging in **bKash Payment Gateway** auto-enrollment cleanly.

### FR-09: Admin Panel & Analytics
- **FR-09.1**: Mobile-responsive Admin Panel covering:
  - **Units & Courses**: Create/edit courses, fee, cover image, paid/free toggle, unit assignment.
  - **Subjects & Chapters**: Add and drag-to-reorder subjects and chapters.
  - **Classes**: Manage title, teacher, date, YouTube link, Google Drive link, Publish/Hide toggle.
  - **Exams**: Upload `.xlsx` → preview → configure settings → publish; edit individual questions; **Duplicate Exam** button.
  - **Results & Analytics**: View merit list per exam, average score, **most-missed question report**, and **Export Merit List to `.xlsx`**.
  - **Students**: Search by name/phone, enroll/unenroll in courses, block/unblock accounts.
  - **Notices**: Publish homepage announcement banners & notice items (e.g., `"আজ রাত ৯টায় লাইভ এক্সাম"`).
  - **Settings**: Update WhatsApp numbers, Telegram/Facebook links, site logo, and device-limit toggle.

### FR-10: Mobile-First Navigation & Support
- **FR-10.1**: Sticky **Mobile Bottom Navigation Bar** (`হোম`, `কোর্স`, `এক্সাম`, `প্রোফাইল`) with large touch targets (`>= 44px`).
- **FR-10.2**: Persistent **Floating WhatsApp Support Button** in the corner of non-exam pages.

---

## 4. Non-Functional Requirements

| Category | Requirement |
| :--- | :--- |
| **Performance (3G/4G)** | Lightweight pages, optimized images, minimal JS payload on public & mobile views (`LCP < 2.5s`). |
| **Concurrency** | Live exam bursts (hundreds of concurrent students at 9:00 PM) handled reliably with server-time sync and pooled DB writes. |
| **Security & Anti-Cheat** | `is_correct` and explanations never leave the server during an active Live attempt; server validates deadline and grades answers; SSL (`https`) enforced; bcrypt password hashing. |
| **Unicode & SEO** | Full Bengali Unicode support across UI, Excel `.xlsx` import/export, and OpenGraph tags (`og:title`, `og:image` for Facebook link previews). |
| **Backups** | Automated daily database backups + downloadable Excel merit backups. |
