# Database Schema & ERD — RemEdu (Finalized)

**Engine:** Supabase PostgreSQL 16+ (`dqmxlsospqyajneeaphd`, `ap-southeast-1`)  
**ORM:** Prisma (`DATABASE_URL` pooled + `DIRECT_URL` for migrations)

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ENROLLMENTS : holds
    USERS ||--o{ PAYMENTS : initiates
    USERS ||--o{ CLASS_PROGRESS : marks
    USERS ||--o{ EXAM_ATTEMPTS : takes

    UNIVERSITIES ||--o{ ADMISSION_UNITS : owns
    ADMISSION_UNITS ||--o{ COURSES : groups
    ADMISSION_UNITS ||--o{ EXAMS : categorizes
    COURSES ||--o{ SUBJECTS : contains
    SUBJECTS ||--o{ CHAPTERS : divides_into
    CHAPTERS ||--o{ CLASSES : lists
    CLASSES ||--o{ CLASS_PROGRESS : tracks
    EXAMS ||--o{ CLASSES : linked_to

    COURSES ||--o{ ENROLLMENTS : unlocks
    COURSES ||--o{ EXAMS : includes

    EXAMS ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ ATTEMPT_ANSWERS : answered_in
    EXAM_ATTEMPTS ||--o{ ATTEMPT_ANSWERS : records
```

---

## 2. Enums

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

## 3. Tables & Columns

### 3.1 Users, Site Settings & Notices

#### `users`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK, `gen_random_uuid()` | |
| `name` | `VARCHAR(120)` | NOT NULL | |
| `phone` | `VARCHAR(15)` | UNIQUE, NOT NULL | Normalized `01XXXXXXXXX` (login & Admin enroll key) |
| `password_hash` | `TEXT` | NOT NULL | `bcryptjs` hash |
| `college_name` | `VARCHAR(180)` | NULLABLE | Optional signup field |
| `hsc_year` | `VARCHAR(10)` | NULLABLE | Optional signup field |
| `role` | `UserRole` | NOT NULL, default `STUDENT` | `STUDENT`, `INSTRUCTOR`, `ADMIN` |
| `is_blocked` | `BOOLEAN` | NOT NULL, default `false` | |
| `active_session_id` | `VARCHAR(64)` | NULLABLE | Enforces optional single-device login |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `now()` | |

#### `site_settings` (Singleton row `id = 1`)
| Column | Type | Default / Notes |
| :--- | :--- | :--- |
| `id` | `INT` | PK (`1`) |
| `site_name` | `VARCHAR(80)` | `"RemEdu"` |
| `tagline` | `VARCHAR(160)` | `"RemEdu - Dreamers of JU"` |
| `logo_url` | `TEXT` | Configurable logo path/URL |
| `whatsapp_primary` | `VARCHAR(20)` | `"8801645545446"` |
| `whatsapp_backup` | `VARCHAR(20)` | `"8801300508384"` |
| `telegram_url` | `TEXT` | `"https://t.me/juaandd"` |
| `facebook_url` | `TEXT` | Configurable Facebook page link |
| `enforce_single_device` | `BOOLEAN` | `false` (toggleable in Admin Settings) |

#### `notices`
- `id (UUID PK)`, `title (VARCHAR(250))`, `body (TEXT NULL)`, `is_banner (BOOLEAN default true)`, `is_active (BOOLEAN default true)`, `created_at (TIMESTAMPTZ)`.

---

### 3.2 Modular Units, Courses, Subjects, Chapters & Classes

#### `universities` & `admission_units`
- **`universities`**: `id (SERIAL PK)`, `name (VARCHAR(120))` (e.g., `"জাহাঙ্গীরনগর বিশ্ববিদ্যালয়"`), `short_code (VARCHAR(20))` (`"JU"`), `sort_order (INT)`.
- **`admission_units`**: `id (SERIAL PK)`, `university_id (INT FK)`, `name (VARCHAR(80))` (e.g., `"D ইউনিট"`), `slug (VARCHAR(100) UNIQUE)`, `is_active (BOOLEAN default true)`, `sort_order (INT)`.

#### `courses`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | PK | |
| `unit_id` | `INT` | FK → `admission_units.id` | Codeless expansion to new units/universities |
| `title` | `VARCHAR(200)` | NOT NULL | e.g., `"JU D ইউনিট ফুল কোর্স"` |
| `slug` | `VARCHAR(200)` | UNIQUE, NOT NULL | |
| `description` | `TEXT` | NOT NULL | |
| `cover_image_url` | `TEXT` | NULLABLE | |
| `fee_bdt` | `INT` | NOT NULL, default `0` | |
| `original_fee_bdt` | `INT` | NULLABLE | Optional strikethrough price for discount display |
| `is_free` | `BOOLEAN` | NOT NULL, default `false` | |
| `is_published` | `BOOLEAN` | NOT NULL, default `false` | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | |

#### `subjects`, `chapters`, `classes`, `class_progress`
- **`subjects`**: `id (UUID PK)`, `course_id (UUID FK)`, `name (VARCHAR(120))`, `sort_order (INT)`.
- **`chapters`**: `id (UUID PK)`, `subject_id (UUID FK)`, `name (VARCHAR(180))`, `sort_order (INT)`.
- **`classes`**:
  - `id (UUID PK)`, `chapter_id (UUID FK)`, `title (VARCHAR(200))`
  - `instructor_name (VARCHAR(120))`, `class_date (DATE NULL)`
  - `youtube_url (TEXT NULL)` — Unlisted YouTube link (new tab); empty → `"শিগগির আসছে"`
  - `drive_note_url (TEXT NULL)` — Google Drive note link (new tab); empty → `"শিগগির আসছে"`
  - `linked_exam_id (UUID FK → exams.id NULL)` — shows `"এক্সাম দিন"` button
  - `is_free_preview (BOOLEAN default false)`, `is_published (BOOLEAN default true)`, `sort_order (INT)`.
- **`class_progress`**: `user_id (UUID FK)`, `class_id (UUID FK)`, `watched_at (TIMESTAMPTZ)`, PK `(user_id, class_id)`.

---

### 3.3 Enrollments & Phase 2 Payments

- **`enrollments`**: `id (UUID PK)`, `user_id (UUID FK)`, `course_id (UUID FK)`, `payment_id (UUID FK NULL)`, `enrolled_by_admin_id (UUID FK NULL)`, `status (EnrollmentStatus default ACTIVE)`, `enrolled_at (TIMESTAMPTZ)`, UNIQUE `(user_id, course_id)`.
- **`payments`**: `id (UUID PK)`, `user_id (UUID FK)`, `course_id (UUID FK)`, `amount_bdt (INT)`, `method (PaymentMethod)`, `gateway_trx_id (VARCHAR(120) UNIQUE NULL)`, `status (PaymentStatus)`, `created_at (TIMESTAMPTZ)`, `paid_at (TIMESTAMPTZ NULL)`.

---

### 3.4 Exam System (Excel-Imported MCQs, Attempts & Merit Rankings)

- **`exams`**:
  - `id (UUID PK)`, `course_id (UUID FK NULL)`, `unit_id (INT FK NULL)`, `is_free_exam (BOOLEAN default false)`
  - `title (VARCHAR(220))`, `instructions (TEXT NULL)`
  - `live_start_at (TIMESTAMPTZ NULL)`, `live_end_at (TIMESTAMPTZ NULL)`
  - `duration_minutes (INT default 20)`, `marks_per_question (NUMERIC(5,2) default 1.00)`
  - `negative_marking_enabled (BOOLEAN default true)`, `negative_mark_value (NUMERIC(5,2) default 0.25)`
  - `shuffle_questions (BOOLEAN default false)`, `shuffle_options (BOOLEAN default false)`
  - `result_policy (ExamResultPolicy default IMMEDIATE_AFTER_END)`, `result_release_at (TIMESTAMPTZ NULL)`
  - `is_published (BOOLEAN default false)`, `created_at (TIMESTAMPTZ)`.
- **`questions`**:
  - `id (UUID PK)`, `exam_id (UUID FK CASCADE)`
  - `question_text (TEXT)` *(Col A)*
  - `option_a (TEXT)` *(Col B)*, `option_b (TEXT)` *(Col C)*, `option_c (TEXT)` *(Col D)*, `option_d (TEXT)` *(Col E)*
  - `correct_option (CHAR(1))` — `A`/`B`/`C`/`D` *(Col F normalized)*
  - `explanation (TEXT NULL)` *(Col G)*, `tag (VARCHAR(120) NULL)` *(Col H)*
  - `image_url (TEXT NULL)` *(reserved for image URL column)*, `sort_order (INT)`.
- **`exam_attempts`**:
  - `id (UUID PK)`, `exam_id (UUID FK)`, `user_id (UUID FK)`
  - `is_official_live (BOOLEAN)` (`true` = Merit List attempt; `false` = Practice retake)
  - `started_at (TIMESTAMPTZ)`, `expires_at (TIMESTAMPTZ)`, `submitted_at (TIMESTAMPTZ NULL)`
  - `correct_count (INT)`, `wrong_count (INT)`, `skipped_count (INT)`, `final_score (NUMERIC(7,2))`
  - `draft_answers_json (JSONB)`.
- **`attempt_answers`**:
  - `id (UUID PK)`, `attempt_id (UUID FK)`, `question_id (UUID FK)`, `selected_option (CHAR(1) NULL)`, `is_correct (BOOLEAN)`
  - UNIQUE `(attempt_id, question_id)`.

---

## 4. Supabase RLS & Performance Indexes

```sql
-- Enable RLS across all exposed public tables (server-side Prisma routes enforce access control)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE admission_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempt_answers ENABLE ROW LEVEL SECURITY;

-- Performance & Integrity Indexes
CREATE INDEX idx_users_phone ON users (phone);
CREATE INDEX idx_merit_leaderboard
  ON exam_attempts (exam_id, final_score DESC, submitted_at ASC)
  WHERE is_official_live = true AND submitted_at IS NOT NULL;
CREATE UNIQUE INDEX uq_one_live_attempt_per_user
  ON exam_attempts (exam_id, user_id)
  WHERE is_official_live = true;
CREATE INDEX idx_subjects_course ON subjects (course_id, sort_order);
CREATE INDEX idx_chapters_subject ON chapters (subject_id, sort_order);
CREATE INDEX idx_classes_chapter ON classes (chapter_id, sort_order);
```
