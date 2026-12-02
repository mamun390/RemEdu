# Database Schema & ERD — RemEdu

**Database:** PostgreSQL 16+  
**ORM:** Prisma  
**Design Goal:** Host courses, modular units/universities, class/note external links, and the full in-site MCQ exam + merit database cleanly.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ENROLLMENTS : holds
    USERS ||--o{ PAYMENTS : initiates
    USERS ||--o{ CLASS_PROGRESS : marks
    USERS ||--o{ EXAM_ATTEMPTS : takes

    UNIVERSITIES ||--o{ ADMISSION_UNITS : has
    ADMISSION_UNITS ||--o{ COURSES : groups
    COURSES ||--o{ SUBJECTS : contains
    SUBJECTS ||--o{ CHAPTERS : divides_into
    CHAPTERS ||--o{ CLASSES : lists
    CLASSES ||--o{ CLASS_PROGRESS : tracks
    EXAMS ||--o{ CLASSES : linked_to

    COURSES ||--o{ ENROLLMENTS : unlocks
    COURSES ||--o{ EXAMS : owns

    EXAMS ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ EXAM_ATTEMPTS : answered_in
    EXAM_ATTEMPTS ||--o{ ATTEMPT_ANSWERS : records
```

---

## 2. Core Enums

```prisma
enum UserRole {
  STUDENT
  INSTRUCTOR
  ADMIN
}

enum EnrollmentStatus {
  ACTIVE
  REVOKED
  EXPIRED
}

enum PaymentMethod {
  WHATSAPP_MANUAL
  BKASH_GATEWAY
  FREE
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
}

enum ExamResultPolicy {
  IMMEDIATE_AFTER_END
  CUSTOM_TIME
  IMMEDIATE_ON_SUBMIT
}
```

---

## 3. Table Specifications

### 3.1 Users & Site Configuration

#### `users`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK, default `gen_random_uuid()` | |
| `name` | `VARCHAR(120)` | NOT NULL | |
| `phone` | `VARCHAR(15)` | UNIQUE, NOT NULL | Normalized `01XXXXXXXXX`; used for login & Admin enrollment |
| `password_hash` | `TEXT` | NOT NULL | bcrypt hash |
| `college_name` | `VARCHAR(180)` | NULLABLE | Optional signup field |
| `hsc_year` | `VARCHAR(10)` | NULLABLE | Optional signup field (e.g., `"2026"`) |
| `role` | `UserRole` | NOT NULL, default `STUDENT` | `STUDENT`, `INSTRUCTOR`, `ADMIN` |
| `is_blocked` | `BOOLEAN` | NOT NULL, default `false` | Admin can block accounts |
| `active_session_id` | `VARCHAR(64)` | NULLABLE | Used when single-device limit is enabled |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `now()` | |

#### `site_settings` (Singleton configuration row)
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `INT` | PK, default `1` |
| `site_name` | `VARCHAR(80)` | `"RemEdu"` |
| `tagline` | `VARCHAR(160)` | `"RemEdu - Dreamers of JU"` |
| `logo_url` | `TEXT` | Configurable logo path |
| `whatsapp_primary` | `VARCHAR(20)` | Default `"8801645545446"` |
| `whatsapp_backup` | `VARCHAR(20)` | Default `"8801300508384"` |
| `telegram_url` | `TEXT` | Default `"https://t.me/juaandd"` |
| `facebook_url` | `TEXT` | Facebook page URL |
| `enforce_single_device` | `BOOLEAN` | Default `false` (Admin toggleable) |

#### `notices`
- `id (UUID PK)`, `title (VARCHAR(250))`, `body (TEXT NULL)`, `is_banner (BOOLEAN default true)`, `is_active (BOOLEAN default true)`, `created_at (TIMESTAMPTZ)`.

---

### 3.2 Modular Units, Courses, Subjects, Chapters & Classes

#### `universities` & `admission_units` (Allows adding A/B/C/Other Universities without code changes)
- `universities`: `id (SERIAL PK)`, `name (VARCHAR(120))` (e.g., `"জাহাঙ্গীরনগর বিশ্ববিদ্যালয়"`), `short_code (VARCHAR(20))` (`"JU"`), `sort_order (INT)`.
- `admission_units`: `id (SERIAL PK)`, `university_id (INT FK)`, `name (VARCHAR(80))` (e.g., `"D ইউনিট"`), `slug (VARCHAR(100) UNIQUE)`, `is_active (BOOLEAN default true)`, `sort_order (INT)`.

#### `courses`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | |
| `unit_id` | `INT` | FK → `admission_units.id` | Ties course to JU D or future units |
| `title` | `VARCHAR(200)` | NOT NULL | e.g., `"JU D ইউনিট ফুল কোর্স"` |
| `slug` | `VARCHAR(200)` | UNIQUE, NOT NULL | |
| `description` | `TEXT` | NOT NULL | |
| `cover_image_url` | `TEXT` | NULLABLE | |
| `fee_bdt` | `INT` | NOT NULL, default `0` | `0` if free |
| `original_fee_bdt` | `INT` | NULLABLE | Optional strikethrough price |
| `is_free` | `BOOLEAN` | NOT NULL, default `false` | |
| `is_published` | `BOOLEAN` | NOT NULL, default `false` | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `subjects`, `chapters`, `classes` & `class_progress`
- **`subjects`**: `id (UUID PK)`, `course_id (UUID FK)`, `name (VARCHAR(120))` (e.g., `"জীববিজ্ঞান"`, `"রসায়ন"`), `sort_order (INT)`.
- **`chapters`**: `id (UUID PK)`, `subject_id (UUID FK)`, `name (VARCHAR(180))`, `sort_order (INT)`.
- **`classes`**:
  - `id (UUID PK)`, `chapter_id (UUID FK)`, `title (VARCHAR(200))`
  - `instructor_name (VARCHAR(120))`, `class_date (DATE NULL)`
  - `youtube_url (TEXT NULL)` — opens in new tab; shows `"শিগগির আসছে"` when null
  - `drive_note_url (TEXT NULL)` — opens in new tab; shows `"শিগগির আসছে"` when null
  - `linked_exam_id (UUID FK → exams.id NULL)` — renders `"এক্সাম দিন"` button
  - `is_free_preview (BOOLEAN default false)`, `is_published (BOOLEAN default true)`, `sort_order (INT)`
- **`class_progress`**: `user_id (UUID FK)`, `class_id (UUID FK)`, `watched_at (TIMESTAMPTZ)`, PK `(user_id, class_id)` (powers `"দেখা হয়েছে"` checkmark).

---

### 3.3 Enrollments & Phase 2 Payment Readiness

#### `enrollments`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → `users.id` | |
| `course_id` | `UUID` | FK → `courses.id` | |
| `payment_id` | `UUID` | FK → `payments.id`, NULLABLE | Null for WhatsApp manual/free |
| `enrolled_by_admin_id` | `UUID` | FK → `users.id`, NULLABLE | Tracks which admin enrolled the student |
| `status` | `EnrollmentStatus` | NOT NULL, default `ACTIVE` | |
| `enrolled_at` | `TIMESTAMPTZ` | NOT NULL | |
| — | — | UNIQUE `(user_id, course_id)` | |

#### `payments` (Phase 1 audit + Phase 2 bKash ready)
- `id (UUID PK)`, `user_id (UUID FK)`, `course_id (UUID FK)`, `amount_bdt (INT)`, `method (PaymentMethod)`, `gateway_trx_id (VARCHAR(120) UNIQUE NULL)`, `status (PaymentStatus)`, `created_at (TIMESTAMPTZ)`, `paid_at (TIMESTAMPTZ NULL)`.

---

### 3.4 Exam System (Excel-Imported MCQs, Attempts & Merit List)

#### `exams`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | |
| `course_id` | `UUID` | FK → `courses.id`, NULLABLE | Null when it belongs to Free Exams |
| `unit_id` | `INT` | FK → `admission_units.id`, NULLABLE | Categorizes Free Exams by unit |
| `is_free_exam` | `BOOLEAN` | NOT NULL, default `false` | Shown in `/free-exams` |
| `title` | `VARCHAR(220)` | NOT NULL | e.g., `"জীববিজ্ঞান — কোষ ও কোষের গঠন"` |
| `instructions` | `TEXT` | NULLABLE | Pre-exam instructions & syllabus |
| `live_start_at` | `TIMESTAMPTZ` | NULLABLE | Null = practice-only exam |
| `live_end_at` | `TIMESTAMPTZ` | NULLABLE | |
| `duration_minutes` | `INT` | NOT NULL, default `20` | |
| `marks_per_question` | `NUMERIC(5,2)` | NOT NULL, default `1.00` | |
| `negative_marking_enabled` | `BOOLEAN` | NOT NULL, default `true` | |
| `negative_mark_value` | `NUMERIC(5,2)` | NOT NULL, default `0.25` | |
| `shuffle_questions` | `BOOLEAN` | NOT NULL, default `false` | |
| `shuffle_options` | `BOOLEAN` | NOT NULL, default `false` | |
| `result_policy` | `ExamResultPolicy` | NOT NULL, default `IMMEDIATE_AFTER_END` | |
| `result_release_at` | `TIMESTAMPTZ` | NULLABLE | Used if `result_policy = CUSTOM_TIME` |
| `is_published` | `BOOLEAN` | NOT NULL, default `false` | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `questions`
*(Directly matches the 8-column Excel `.xlsx` format + future image column)*

| Column | Type | Constraints | Excel Mapping |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | |
| `exam_id` | `UUID` | FK → `exams.id` (CASCADE) | |
| `question_text` | `TEXT` | NOT NULL | Col A (`প্রশ্ন`) |
| `option_a` | `TEXT` | NOT NULL | Col B (`অপশন ক`) |
| `option_b` | `TEXT` | NOT NULL | Col C (`অপশন খ`) |
| `option_c` | `TEXT` | NOT NULL | Col D (`অপশন গ`) |
| `option_d` | `TEXT` | NOT NULL | Col E (`অপশন ঘ`) |
| `correct_option` | `CHAR(1)` | NOT NULL (`A`/`B`/`C`/`D`) | Col F (normalized from A–D / ক–ঘ / 1–4) |
| `explanation` | `TEXT` | NULLABLE | Col G (`ব্যাখ্যা`) |
| `tag` | `VARCHAR(120)` | NULLABLE | Col H (`গুরুত্ব / ট্যাগ`) |
| `image_url` | `TEXT` | NULLABLE | Reserved for future image column |
| `sort_order` | `INT` | NOT NULL | Row order from `.xlsx` |

#### `exam_attempts` & `attempt_answers`
- **`exam_attempts`**:
  - `id (UUID PK)`, `exam_id (UUID FK)`, `user_id (UUID FK)`
  - `is_official_live (BOOLEAN NOT NULL)` — `true` for the single Live window attempt (counts on Merit List); `false` for Practice Mode retakes
  - `started_at (TIMESTAMPTZ NOT NULL)`, `expires_at (TIMESTAMPTZ NOT NULL)`, `submitted_at (TIMESTAMPTZ NULL)`
  - `correct_count (INT default 0)`, `wrong_count (INT default 0)`, `skipped_count (INT default 0)`
  - `final_score (NUMERIC(7,2) default 0.00)`
  - `draft_answers_json (JSONB)` — stores `{ questionId: "A" | "B" | "C" | "D" }` before final submit
- **`attempt_answers`**:
  - `id (UUID PK)`, `attempt_id (UUID FK)`, `question_id (UUID FK)`, `selected_option (CHAR(1) NULL)`, `is_correct (BOOLEAN NOT NULL)`
  - Unique `(attempt_id, question_id)`.

---

## 4. Key Indexes

```sql
-- Fast phone lookup for login & Admin manual enrollment
CREATE INDEX idx_users_phone ON users (phone);

-- Fast Merit List ranking (only official live attempts, highest score first, earliest submit tie-breaker)
CREATE INDEX idx_merit_leaderboard
  ON exam_attempts (exam_id, final_score DESC, submitted_at ASC)
  WHERE is_official_live = true AND submitted_at IS NOT NULL;

-- Ensure at most 1 official live attempt per user per exam
CREATE UNIQUE INDEX uq_one_live_attempt_per_user
  ON exam_attempts (exam_id, user_id)
  WHERE is_official_live = true;

-- Fast curriculum tree fetch
CREATE INDEX idx_subjects_course ON subjects (course_id, sort_order);
CREATE INDEX idx_chapters_subject ON chapters (subject_id, sort_order);
CREATE INDEX idx_classes_chapter ON classes (chapter_id, sort_order);
```
