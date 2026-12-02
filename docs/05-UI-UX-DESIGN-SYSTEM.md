# UI/UX Design System — RemEdu

**Brand Theme:** Sky-Blue (`#38B6FF`) + Clean White (`#FFFFFF`)  
**Tagline:** *"RemEdu - Dreamers of JU"*  
**Target Experience:** Mobile-first, fast on 3G/4G, touch-friendly, Bengali-primary.

---

## 1. Color System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-primary` | `#38B6FF` | Primary RemEdu Sky Blue (brand highlights, active icons, badges, primary accents) |
| `--color-primary-dark` | `#0F3D6E` / `#0A2540` | Dark Navy Blue (Header/Footer anchors, primary button hover, dark headings) |
| `--color-surface-tint` | `#F0F9FF` / `#E0F2FE` | Soft Ice/Sky-Blue Tint (Class cards, feature boxes, active tabs) |
| `--color-bg` | `#FFFFFF` | Clean crisp white main background |
| `--color-border` | `#E2E8F0` | Subtle card & divider borders |
| `--color-text-main` | `#0F172A` | Primary body & heading text |
| `--color-text-muted` | `#475569` | Dates, teacher names, helper labels |
| `--color-success` | `#16A34A` | Correct MCQ option, `"দেখা হয়েছে"` checkmark, Merit rank highlight |
| `--color-danger` | `#DC2626` | Wrong MCQ option, negative mark indicator, urgent live timer |
| `--color-live` | `#EA580C` / `#EF4444` | `"লাইভ চলছে"` pulsing badge (Orange/Red) |
| `--color-whatsapp` | `#25D366` | Floating WhatsApp Support & `"কোর্স কিনুন"` CTA accent |

**Hero & Banner Gradient**:
`linear-gradient(135deg, #38B6FF 0%, #0284C7 50%, #0F3D6E 100%)`

---

## 2. Typography & Language

- **Font Family**: **`Hind Siliguri`** (loaded via `next/font/google`, weights `400` Regular for body and `600`/`700` Bold for headings) for **both Bengali and English** copy.
- **Language Tone**:
  - Primary interface in clear, friendly **Bengali** (`কোর্স দেখুন`, `এক্সাম দিন`, `সাবমিট করুন`, `শিগগির আসছে`).
  - English used naturally where students expect it (`JU D Unit`, `YouTube`, `Google Drive`, `Biology`, `MCQ`).
- **Touch Targets**: All buttons, bottom nav tabs, and MCQ option cards use minimum `44px–48px` height with generous rounded corners (`rounded-xl` / `rounded-2xl`).

---

## 3. Navigation & Layout Architecture

### Desktop Header (`>= md`)
- Left: **RemEdu Logo (PNG)**
- Center: `হোম`, `কোর্স`, `ফ্রি এক্সাম`, `আমার রেজাল্ট`
- Right: `লগইন` / `ড্যাশবোর্ড` pill button

### Mobile Bottom Navigation Bar (`< md`)
Fixed bottom bar (`h-16 bg-white border-t shadow-lg z-40`) with 4 icon+label tabs:
1. `হোম` (`/`)
2. `কোর্স` (`/courses`)
3. `এক্সাম` (`/free-exams`)
4. `প্রোফাইল` (`/dashboard` or `/login`)

### Floating WhatsApp Button
- Fixed bottom-right above the mobile bottom nav (`bottom-20 md:bottom-6 right-4`), linking to `https://wa.me/8801645545446` (hidden inside `/exam/[examId]` so students aren't distracted mid-test).

### Footer
- Dark Blue (`#0A2540`) clean footer featuring:
  - RemEdu Logo + `"RemEdu - Dreamers of JU"`
  - WhatsApp contacts: `01645545446` (`wa.me/8801645545446`) & `01300508384`
  - Community links: `JU A & D Telegram` (`https://t.me/juaandd`) & Facebook Page link.

---

## 4. Core Component Specs

### 4.1 Course & Class Card (`ClassCard`)
- Soft light-blue tinted or crisp white rounded card (`rounded-2xl border border-sky-100 p-4`).
- **Header**: Sequential badge (`ক্লাস ০১`), Class Title, Teacher Name + Date.
- **Action Row** (big touch-friendly buttons with icons):
  - `▶ ক্লাস দেখুন` (opens YouTube in new tab; grayed `"শিগগির আসছে"` if empty)
  - `📄 নোট দেখুন` (opens Google Drive in new tab; grayed `"শিগগির আসছে"` if empty)
  - `📝 এক্সাম দিন` (shown if `linked_exam_id` exists)
- **Progress Toggle**: `"দেখা হয়েছে ✓"` checkbox for enrolled students.
- **Locked State**: Blurred/disabled link buttons replaced by `🔒 এই ক্লাসটি দেখতে কোর্সটি কিনুন` + WhatsApp `"কোর্স কিনুন"` button.

### 4.2 Exam Lifecycle Cards
- **Upcoming**: Shows date/time, syllabus summary, total marks + negative mark badge (`-০.২৫`), and live countdown (`শুরু হতে বাকি: ০২ ঘণ্টা ১৫ মি.`).
- **Live**: Red/Orange pulsing `"● লাইভ চলছে"` badge + `"এক্সাম শুরু করুন"` button.
- **Ended / Practice**: `"রেজাল্ট ও সমাধান দেখুন"` + `"প্র্যাকটিস মোডে দিন"` (does not affect Merit List).

### 4.3 MCQ Exam Runner (`/exam/[examId]`)
- **Top Sticky Header**: Live server-synced countdown timer + `"উত্তর দেওয়া হয়েছে: ১২/২৫"` + View Mode toggle (`একসাথে সব` / `একটি করে প্রশ্ন`).
- **Question Grid Drawer/Bar**: Tap any number (`1..N`) to jump directly; `"পরে দেখব"` (Flag) marks the tile amber.
- **Option Buttons**: Large bordered rows (`ক`, `খ`, `গ`, `ঘ`) highlighting in `#38B6FF` when selected.
- **Submit Confirmation Modal**: Explicitly warns `"৩টি প্রশ্ন বাকি, সাবমিট করবেন?"` before finalizing.

### 4.4 Result & Merit Page (`/exam/[examId]/result`)
- Summary card: Total Score, Merit Position (`মেরিট: ১২ তম`), Correct (`সবুজ`), Wrong (`লাল`), Skipped (`ধূসর`).
- Per-question breakdown: Student's pick vs. Correct answer (green) + expandable `ব্যাখ্যা` (hidden if blank) + `গুরুত্ব / ট্যাগ` badge (`★`, `বিগত সাল`).
