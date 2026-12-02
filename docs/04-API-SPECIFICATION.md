# API & Route Specification — RemEdu

**Version:** 1.1  
**Base API Prefix:** `/api`  

---

## 1. Sitemap & Navigation Structure

### 6 Core Public/Student Sections + Admin
1. **হোম (`/`)**: Sky-blue gradient Hero, Active Notice Banner, Featured Courses, Upcoming/Free Exam Preview, Footer (`"RemEdu - Dreamers of JU"`).
2. **কোর্সসমূহ (`/courses` & `/courses/[slug]`)**: Filterable by Unit (`JU D`, etc.); Course detail shows Subject Tabs → Chapters → Class Cards (YouTube/Drive/Exam links + `"দেখা হয়েছে"` toggle) or Lock + WhatsApp `"কোর্স কিনুন"`.
3. **এক্সাম (`/exams` & `/exam/[examId]`)**: Course-linked Live, Upcoming, Ended, and Practice exams (hosted natively inside RemEdu).
4. **ফ্রি এক্সাম (`/free-exams`)**: Open subject/unit model tests; requires free account (`Name + Phone`) to record score & enter Merit List.
5. **আমার রেজাল্ট ও ড্যাশবোর্ড (`/dashboard` & `/results`)**: Enrolled courses, Next Live Exam countdown, Latest Classes, Recent Results, full Merit History, and solution reviews.
6. **প্রোফাইল ও লগইন (`/login`, `/register`, `/profile`)**: Phone + Password auth and account details.

**Mobile Bottom Navigation Bar (`< md`)**:
`হোম` (`/`) · `কোর্স` (`/courses`) · `এক্সাম` (`/free-exams` or `/exams`) · `প্রোফাইল` (`/dashboard`)

**Admin Panel (`/admin/*`)**:
`/admin` · `/admin/courses` · `/admin/exams` · `/admin/results/[examId]` · `/admin/students` · `/admin/notices` · `/admin/settings`

---

## 2. REST API Endpoints

### 2.1 Authentication & Profile (`/api/auth`, `/api/profile`)
| Method | Endpoint | Access | Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, phone, password, collegeName?, hscYear? }`. Normalizes `phone` to `01XXXXXXXXX`. |
| `POST` | `/api/auth/login` | Public | `{ phone, password }`. Sets session cookie & updates `active_session_id` if single-device limit is active. |
| `POST` | `/api/auth/logout` | Auth | Clears session cookie. |
| `GET` | `/api/dashboard` | `STUDENT` | Returns enrolled courses, next live exam countdown, latest 5 classes, and recent 5 results. |

---

### 2.2 Courses, Units & Class Progress (`/api/courses`, `/api/classes`)
| Method | Endpoint | Access | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/courses` | Public | Query `?unitSlug=`. Lists published courses with unit & fee metadata. |
| `GET` | `/api/courses/[slug]` | Public / Auth | Returns Subject → Chapter → Class hierarchy. **Strips `youtube_url` and `drive_note_url` for paid classes unless user has `ACTIVE` enrollment** (returns `isLocked: true` instead). |
| `POST` | `/api/classes/[classId]/watched` | Enrolled | Toggles `"দেখা হয়েছে"` (`class_progress` record). |
| `GET` | `/api/notices/active` | Public | Returns active homepage banner & notice list. |

---

### 2.3 Exam Engine & Results (`/api/exams`, `/api/results`)
| Method | Endpoint | Access | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/exams` | Public / Auth | Lists Free Exams (`/free-exams`) or Course Exams with computed status (`UPCOMING`, `LIVE`, `ENDED_PRACTICE`). |
| `POST` | `/api/exams/[examId]/start` | Auth (+ Enrolled if paid) | Checks `LIVE` vs `PRACTICE` eligibility; creates `ExamAttempt`; applies question/option shuffle if configured; returns questions **without `correct_option` or `explanation`**. |
| `PATCH` | `/api/exams/attempts/[attemptId]/draft` | Attempt Owner | Body `{ answers }`. Saves offline-synced selections while exam is active. |
| `POST` | `/api/exams/attempts/[attemptId]/submit` | Attempt Owner | Body `{ answers }`. Grades on server using `marks_per_question` & `negative_mark_value`; saves `AttemptAnswers`; calculates merit rank if `is_official_live`. |
| `GET` | `/api/exams/attempts/[attemptId]/result` | Attempt Owner | Returns score, correct/wrong/skipped, merit position, and question-by-question solutions (enforcing `result_policy` / `result_release_at`). |
| `GET` | `/api/exams/[examId]/leaderboard` | Public / Auth | Returns official `is_official_live = true` Merit List ordered by `final_score DESC, submitted_at ASC`. |
| `GET` | `/api/results/me` | `STUDENT` | Lists all student attempts (Live + Practice) with merit rank and solution links. |

---

### 2.4 Admin & Teacher CMS (`/api/admin`)
| Method | Endpoint | Role | Notes |
| :--- | :--- | :--- | :--- |
| `CRUD` | `/api/admin/units` | `ADMIN` | Add/edit Universities & Units (`JU D`, `JU A`, `DU`, etc.). |
| `CRUD` | `/api/admin/courses`, `/subjects`, `/chapters`, `/classes` | `ADMIN` / `INSTRUCTOR` | Manage courses, drag-reorder `sort_order`, add YouTube/Drive links & Publish/Hide. |
| `GET` | `/api/admin/exams/template` | `ADMIN` / `INSTRUCTOR` | Downloads the official `.xlsx` sample template with Bengali headers. |
| `POST` | `/api/admin/exams/parse-excel` | `ADMIN` / `INSTRUCTOR` | Accepts `.xlsx`, parses Bengali Unicode, returns `{ validCount, errors, previewRows }` without saving yet. |
| `POST` | `/api/admin/exams` | `ADMIN` / `INSTRUCTOR` | Confirms & saves exam settings + parsed questions in a single transaction. |
| `POST` | `/api/admin/exams/[examId]/duplicate` | `ADMIN` / `INSTRUCTOR` | Clones an exam and its questions as an unpublished draft. |
| `PATCH` | `/api/admin/questions/[questionId]` | `ADMIN` / `INSTRUCTOR` | Edit individual question text, options, correct answer, explanation, or tag. |
| `GET` | `/api/admin/exams/[examId]/analytics` | `ADMIN` / `INSTRUCTOR` | Returns merit list, average score, and **most-missed questions** (`wrong_count / total_attempts`). |
| `GET` | `/api/admin/exams/[examId]/export` | `ADMIN` / `INSTRUCTOR` | Exports Merit List as `.xlsx` (Rank, Name, Phone, College, Score, Correct, Wrong, Submitted At). |
| `GET/PATCH` | `/api/admin/students` | `ADMIN` only | Search by name/phone; toggle `is_blocked`. |
| `POST/DELETE` | `/api/admin/enrollments` | `ADMIN` only | Body `{ phone, courseId }`. Instant manual course enrollment/removal by student phone number. |
| `CRUD` | `/api/admin/notices` | `ADMIN` only | Manage homepage announcement banner & notices. |
| `GET/PATCH` | `/api/admin/settings` | `ADMIN` only | Update WhatsApp primary/backup numbers, Telegram/FB URLs, logo, and `enforce_single_device`. |

---

## 3. Error Codes Summary
- `400 VALIDATION_ERROR` — Invalid phone format or `.xlsx` row errors
- `401 SESSION_INVALIDATED` — Logged in from another device (when single-device limit is on)
- `403 NOT_ENROLLED` / `FORBIDDEN` — Course not unlocked or Instructor attempting Admin-only route
- `409 LIVE_ALREADY_SUBMITTED` — Student already took the 1 allowed Live attempt
- `410 EXAM_WINDOW_CLOSED` — Live window ended before attempt started
