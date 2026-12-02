# UI/UX Design System — RemEdu (Finalized)

**Brand Theme:** Sky-Blue (`#38B6FF`) + Dark Navy + Clean White  
**Tagline:** *"RemEdu - Dreamers of JU"*  
**Design Principle:** Mobile-first, low-data on 3G/4G, touch-friendly (`>= 44px`), Bengali-primary (`Hind Siliguri`).

---

## 1. Brand & Color System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-primary` | `#38B6FF` | Primary RemEdu Sky-Blue (active icons, badges, primary highlights, selections) |
| `--color-primary-dark` | `#0F3D6E` / `#0A2540` | Dark Navy (Header/Footer anchors, primary button hover, high-contrast headings) |
| `--color-surface-tint` | `#F0F9FF` / `#E0F2FE` | Soft Sky-Blue Tint (Class cards, feature callouts, active subject tabs) |
| `--color-bg` | `#FFFFFF` | Clean white main canvas |
| `--color-border` | `#E2E8F0` | Subtle rounded-card borders |
| `--color-text-main` | `#0F172A` | Headings & primary body text |
| `--color-text-muted` | `#475569` | Dates, teacher labels, metadata |
| `--color-success` | `#16A34A` | Correct MCQ option, `"দেখা হয়েছে"` checkmark, Merit highlights |
| `--color-danger` | `#DC2626` | Wrong MCQ option, negative mark indicator, urgent countdown |
| `--color-live` | `#EA580C` / `#EF4444` | `"● লাইভ চলছে"` pulsing badge (Orange/Red) |
| `--color-whatsapp` | `#25D366` | Floating WhatsApp Support & `"কোর্স কিনুন"` CTA |

**Hero & Banner Gradient**:
`linear-gradient(135deg, #38B6FF 0%, #0284C7 55%, #0F3D6E 100%)`

---

## 2. Typography & Language

- **Font Family**: **`Hind Siliguri`** (`next/font/google`, weights `400` Regular for body, `600`/`700` Bold for headings) for **both Bengali & English** copy.
- **Language Tone**: Bengali UI primary (`কোর্স দেখুন`, `▶ ক্লাস দেখুন`, `নোট দেখুন`, `এক্সাম দিন`, `সাবমিট করুন`, `শিগগির আসছে`), with English naturally used for subjects/brand labels (`JU D Unit`, `YouTube`, `Google Drive`, `Biology`, `MCQ`).

---

## 3. Navigation & Layout

### Desktop Top Header (`>= md`)
- Left: **RemEdu Logo (PNG)**
- Center: `হোম`, `কোর্স`, `ফ্রি এক্সাম`, `আমার রেজাল্ট`
- Right: `লগইন` / `ড্যাশবোর্ড` pill CTA

### Mobile Bottom Navigation (`< md`)
Fixed bottom bar (`h-16 bg-white border-t shadow-lg z-40`) with 4 touch-friendly tabs:
1. `হোম` (`/`)
2. `কোর্স` (`/courses`)
3. `এক্সাম` (`/free-exams`)
4. `প্রোফাইল` (`/dashboard` or `/login`)

### Floating WhatsApp Button
- Fixed bottom-right (`bottom-20 md:bottom-6 right-4`) linking to `https://wa.me/8801645545446` (dynamically pulled from `site_settings`, hidden inside `/exam/[examId]` during active testing).

### Footer
- Dark Navy (`#0A2540`) footer with:
  - RemEdu Logo + `"RemEdu - Dreamers of JU"`
  - WhatsApp: `01645545446` (`https://wa.me/8801645545446`) & `01300508384`
  - Community: `JU A & D Telegram` (`https://t.me/juaandd`) & Facebook Page link.

---

## 4. Core Component Specs

### 4.1 Course Card & Interactive Hero Preview
- **Homepage Hero**: 2-column desktop (stacked mobile) over Sky-Blue → Dark Navy gradient—left side headline, trust stats, `"কোর্সসমূহ দেখুন"` + `"ফ্রি এক্সাম দিন"` CTAs; right side **Interactive Live MCQ Demo Card** showing RemEdu's clean exam UX.
- **Course Card**: Rounded white card (`rounded-2xl shadow-sm border-sky-100`), cover image, Unit pill, title, fee (`৳`) + optional strikethrough fee / `Free` pill, and `"বিস্তারিত →"` button.

### 4.2 Class Card (`ClassCard`)
- Soft sky-blue tinted card (`bg-sky-50/70 border border-sky-100 rounded-2xl p-4`):
  - Sequential badge (`ক্লাস ০১`), Class Title, Teacher Name, Date.
  - Large touch buttons: `▶ ক্লাস দেখুন` (YouTube new tab), `📄 নোট দেখুন` (Google Drive new tab), `📝 এক্সাম দিন` (if linked).
  - Missing URL state: grayed disabled button displaying `"শিগগির আসছে"`.
  - Enrolled progress: `"দেখা হয়েছে ✓"` checkbox.
  - Locked paid state: Lock icon (`🔒`) + `"কোর্স কিনুন"` (pre-filled WhatsApp link).

### 4.3 MCQ Exam Runner (`/exam/[examId]`)
- **Sticky Top Bar**: Server-synced countdown timer + `"উত্তর দেওয়া হয়েছে: ১২/২৫"` + View toggle (`একসাথে সব` / `একটি করে প্রশ্ন`).
- **Question Palette Grid**: Jump to any question number; `"পরে দেখব"` marks tile amber.
- **Option Cards**: `48px+` touch rows (`ক`, `খ`, `গ`, `ঘ`) highlighted in `#38B6FF` when chosen.
- **Pre-Submit Modal**: Explicit unanswered count check (`"৩টি প্রশ্ন বাকি, সাবমিট করবেন?"`).

### 4.4 Result & Merit Leaderboard (`/exam/[examId]/result`)
- Top-3 visual **Merit Podium** (`১ম`, `২য়`, `৩য়`) + ranked Merit List table.
- Personal summary: Score, Merit Rank, Correct (`সবুজ`), Wrong (`লাল`), Skipped (`ধূসর`).
- Per-question solution list with optional `ব্যাখ্যা` (hidden if blank) and `গুরুত্ব / ট্যাগ` badge (`★`, `JU D ইউনিট`, `বিগত সাল`).
