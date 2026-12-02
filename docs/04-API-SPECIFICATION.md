# API & Route Specification — RemEdu (Finalized)

**Version:** 2.0 (Finalized)  
**Base API Prefix:** `/api`  

---

## 1. Site Map (6 Core Sections + Mobile Bottom Nav + Admin)

| Section / Route | Access | Purpose |
| :--- | :--- | :--- |
| **1. হোম (`/`)** | Public | Sky-Blue Hero + Interactive Demo MCQ Widget, Active Notice Banner, Featured Courses, Free Exam Preview, Footer (`"RemEdu - Dreamers of JU"`) |
| **2. কোর্সসমূহ (`/courses`, `/courses/[slug]`)** | Public / Enrolled | Unit-filtered Courses; Subject Tabs/Accordion → Chapters → Class Cards (YouTube, Google Drive, Linked Exam, `"দেখা হয়েছে"`, `"শিগগির আসছে"`, Lock + WhatsApp `"কোর্স কিনুন"`) |
| **3. এক্সাম (`/exams`, `/exam/[examId]`)** | Auth / Enrolled | Course Exams: Pre-exam info & countdown → Live 1-attempt / Practice unlimited runner → Score, Merit Rank & Solutions |
| **4. ফ্রি এক্সাম (`/free-exams`)** | Public (Signup to save) | Free subject/unit model tests + Merit Leaderboard (requires `Name + Phone` signup to save score) |
| **5. আমার রেজাল্ট ও ড্যাশবোর্ড (`/dashboard`, `/results`)** | `STUDENT` | My Courses, Next Live Exam countdown, Latest Classes, Recent Results, full Score/Merit History & solutions |
| **6. প্রোফাইল ও অথ (`/login`, `/register`, `/profile`)** | Guest / Auth | Phone (`01XXXXXXXXX`) + Password auth (optional College, HSC Year) |
| **অ্যাডমিন প্যানেল (`/admin/*`)** | `ADMIN` / `INSTRUCTOR` | Mobile-usable CMS (`/admin/courses`, `/admin/units`, `/admin/exams`, `/admin/results/[examId]`, `/admin/students`, `/admin/notices`, `/admin/settings`) |

**Mobile Bottom Navigation (`< md`)**: `হোম` (`/`) · `কোর্স` (`/courses`) · `এক্সাম` (`/free-exams`) · `প্রোফাইল` (`/dashboard`)

---

## 2. REST API Endpoints

### 2.1 Auth & Student Dashboard
| Method | Endpoint | Access | Details |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, phone, password, collegeName?, hscYear? }`. Normalizes BD phone to `01XXXXXXXXX`. |
| `POST` | `/api/auth/login` | Public | `{ phone, password }`. Sets HTTP-only cookie; updates `active_session_id` if single-device limit enabled. |
| `POST` | `/api/auth/logout` | Auth | Clears session cookie. |
| `GET` | `/api/dashboard` | `STUDENT` | Returns enrolled courses, next live exam countdown, latest classes, and recent results. |

### 2.2 Courses, Units, Classes & Notices
| Method | Endpoint | Access | Details |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Public | Query `?unit=`. Returns published courses with unit & fee metadata. |
| `GET` | `/api/courses/[slug]` | Public / Auth | Returns Subject → Chapter → Class hierarchy. **Strips `youtube_url` & `drive_note_url` for paid classes unless enrolled** (`isLocked: true`). |
| `POST` | `/api/classes/[classId]/watched` | Enrolled | Toggles `"দেখা হয়েছে"` (`class_progress`). |
| `GET` | `/api/notices/active` | Public | Returns active homepage banner & notice list. |

### 2.3 Native MCQ Exam Engine & Merit Lists
| Method | Endpoint | Access | Details |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/exams` | Public / Auth | Lists Free Exams or Course Exams with computed lifecycle state (`UPCOMING`, `LIVE`, `ENDED_PRACTICE`). |
| `POST` | `/api/exams/[examId]/start` | Auth / Enrolled | Validates Live vs Practice eligibility; applies shuffle if enabled; creates `ExamAttempt`; returns questions **without `correct_option` or `explanation`**. |
| `PATCH` | `/api/exams/attempts/[attemptId]/draft` | Owner | Syncs `localStorage` draft answers `{ answers }`. |
| `POST` | `/api/exams/attempts/[attemptId]/submit` | Owner | Server grades answers (`marks_per_question` & `negative_mark_value`), stores `AttemptAnswers`, computes Merit Rank if `is_official_live`. |
| `GET` | `/api/exams/attempts/[attemptId]/result` | Owner | Returns score, correct/wrong/skipped, merit rank, and solutions (obeying `result_policy` / `result_release_at`). |
| `GET` | `/api/exams/[examId]/leaderboard` | Public / Auth | Returns Top-3 podium + official `is_official_live` Merit List (`final_score DESC, submitted_at ASC`). |
| `GET` | `/api/results/me` | `STUDENT` | Student's complete exam history, merit ranks, and solution links. |

### 2.4 Admin & Instructor CMS (`/api/admin`)
| Method | Endpoint | Role | Details |
| :--- | :--- | :--- | :--- |
| `CRUD` | `/api/admin/units` | `ADMIN` | Manage Universities & Units (`JU D`, `JU A`, `DU`, etc.). |
| `CRUD` | `/api/admin/courses`, `/subjects`, `/chapters`, `/classes` | `ADMIN` / `INSTRUCTOR` | Course CRUD, drag-reorder (`PATCH /reorder`), Class links & Publish/Hide. |
| `GET` | `/api/admin/exams/template` | `ADMIN` / `INSTRUCTOR` | Downloads sample `.xlsx` template with Bengali Unicode headers (`A–H`). |
| `POST` | `/api/admin/exams/parse-excel` | `ADMIN` / `INSTRUCTOR` | Parses `.xlsx`, validates rows & normalizes answers (`A–D` / `ক–ঘ` / `1–4`), returns preview + row error list. |
| `POST` | `/api/admin/exams` | `ADMIN` / `INSTRUCTOR` | Saves confirmed exam + questions atomically. |
| `POST` | `/api/admin/exams/[examId]/duplicate` | `ADMIN` / `INSTRUCTOR` | Duplicates exam + questions as an unpublished draft. |
| `PATCH` | `/api/admin/questions/[questionId]` | `ADMIN` / `INSTRUCTOR` | Edits individual question text, options, correct option, explanation, or tag. |
| `GET` | `/api/admin/exams/[examId]/analytics` | `ADMIN` / `INSTRUCTOR` | Merit list, average score, and **most-missed questions** (`wrong_count` ranking). |
| `GET` | `/api/admin/exams/[examId]/export` | `ADMIN` / `INSTRUCTOR` | Exports Merit List as `.xlsx`. |
| `GET/PATCH` | `/api/admin/students` | `ADMIN` only | Search by name/phone; toggle `is_blocked`. |
| `POST/DELETE` | `/api/admin/enrollments` | `ADMIN` only | Body `{ phone, courseId }`. Instant manual enrollment/removal by student phone. |
| `CRUD` | `/api/admin/notices` | `ADMIN` only | Manage homepage announcement banner & notices. |
| `GET/PATCH` | `/api/admin/settings` | `ADMIN` only | Update WhatsApp primary/backup numbers, Telegram/FB URLs, Logo URL, and `enforce_single_device`. |

---

## 3. Standard Error Codes
- `400 VALIDATION_ERROR`: Invalid BD phone or `.xlsx` row format error
- `401 SESSION_INVALIDATED`: Signed in on another device (when single-device limit is enabled)
- `403 FORBIDDEN` / `NOT_ENROLLED`: Course locked or Instructor attempting Admin-only action
- `409 LIVE_ALREADY_SUBMITTED`: Live attempt already completed (Practice Mode still allowed after live ends)
- `410 EXAM_WINDOW_CLOSED`: Live deadline elapsed
