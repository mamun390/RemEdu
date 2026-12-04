import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  MessageCircle,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import {
  HeroPhotocardSlider,
  type PhotocardItem,
} from "@/components/home/HeroPhotocardSlider";
import { PublicShell } from "@/components/layout/PublicShell";
import { getActiveNotices, getPublishedCourses, getSiteSettings } from "@/lib/data";
import { getExamPhase } from "@/lib/exam-lifecycle";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { buildBatch56WhatsappUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ courses }, settings, notices] = await Promise.all([
    getPublishedCourses(),
    getSiteSettings(),
    getActiveNotices(),
  ]);

  let freeExams: {
    id: string;
    title: string;
    duration_minutes: number;
    live_start_at: string | null;
    live_end_at: string | null;
    marks_per_question: number;
    negative_marking_enabled: boolean;
    negative_mark_value: number;
  }[] = [];

  let photocards: PhotocardItem[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      const [{ data: exData }, { data: cardData }] = await Promise.all([
        supabase
          .from("exams")
          .select(
            "id, title, duration_minutes, live_start_at, live_end_at, marks_per_question, negative_marking_enabled, negative_mark_value"
          )
          .eq("is_published", true)
          .eq("is_free_exam", true)
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("photocards")
          .select("id, title, subtitle, tag, image_url, link_url")
          .eq("is_active", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
      ]);
      freeExams = exData ?? [];
      photocards = cardData ?? [];
    } catch {
      freeExams = [];
      photocards = [];
    }
  }

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="remedu-hero-gradient text-white relative overflow-hidden">
        {/* JU Monuments subtle background */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/ju-monuments.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-5xl max-h-[85%] object-contain object-bottom opacity-15 sm:opacity-20"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs sm:text-sm font-semibold backdrop-blur-xs">
              <Sparkles className="h-4 w-4 text-amber-300" />
              জাহাঙ্গীরনগর বিশ্ববিদ্যালয় (JU) D ইউনিট ও ভর্তি প্রস্তুতি
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.28] tracking-tight">
              Dreamers of JU -{" "}
              <span className="inline-block bg-white text-[#0F3D6E] px-4 py-1 rounded-2xl shadow-lg font-extrabold tracking-tight border-2 border-sky-200">
                RemEdu
              </span>
            </h1>

            <p className="text-sky-50/95 text-sm sm:text-base leading-relaxed max-w-xl">
              জাহাঙ্গীরনগর বিশ্ববিদ্যালয় A এবং D ইউনিট ভর্তি প্রস্তুতি | জাবি বেইসড
              লজিক্যাল এক্সামের সাথে সেরা ক্লাস এবং হাই-ইয়েল্ড নোটস; জাহাঙ্গীরনগর
              বিশ্ববিদ্যালয়ের প্রশ্নের কমন উপযোগী হয়ে চান্সপ্রাপ্তির জন্য নিজেকে
              তৈরির প্ল্যাটফর্ম, RemEdu - Dreamers of JU।
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#0F3D6E] hover:bg-sky-50 font-bold text-sm sm:text-base shadow-lg transition-all"
              >
                <BookOpen className="h-5 w-5 text-[#0284C7]" />
                কোর্সসমূহ দেখুন
              </Link>
              <Link
                href="/free-exams"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0A2540]/70 hover:bg-[#0A2540] text-white border border-white/25 font-bold text-sm sm:text-base transition-all"
              >
                <ClipboardCheck className="h-5 w-5 text-[#38B6FF]" />
                ফ্রি এক্সাম দিন
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs sm:text-sm text-sky-100 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                লাইভ ও প্র্যাকটিস MCQ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                মেরিট লিস্ট ও ব্যাখ্যা
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                অধ্যায়ভিত্তিক নোট ও ক্লাস
              </span>
            </div>
          </div>

          <div>
            <HeroPhotocardSlider cards={photocards} />
          </div>
        </div>
      </section>

      {/* Active Notices Section (if multiple notices exist) */}
      {notices.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pt-8">
          <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold uppercase tracking-wide text-[#0284C7]">
                সর্বশেষ ঘোষণা
              </span>
              <p className="font-bold text-[#0F3D6E] text-sm sm:text-base">
                {notices[0].title}
              </p>
              {notices[0].body && (
                <p className="text-xs sm:text-sm text-slate-600">{notices[0].body}</p>
              )}
            </div>
            <Link
              href="/free-exams"
              className="shrink-0 inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#38B6FF] text-white font-bold text-xs sm:text-sm hover:bg-[#0284C7]"
            >
              এক্সাম দেখুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* Featured Courses Section */}
      <section className="max-w-6xl mx-auto px-4 py-12 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D6E]">
              জনপ্রিয় কোর্সসমূহ
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#0284C7] hover:underline"
          >
            সব কোর্স দেখুন
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-8 text-center text-slate-600">
            শীঘ্রই কোর্সসমূহ যুক্ত করা হবে।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 6).map((course) => {
              const discountPct =
                course.original_fee_bdt &&
                course.original_fee_bdt > course.fee_bdt &&
                !course.is_free
                  ? Math.round(
                      ((course.original_fee_bdt - course.fee_bdt) /
                        course.original_fee_bdt) *
                        100
                    )
                  : null;

              return (
                <Link
                  key={course.id}
                  href={`/courses/${course.slug}`}
                  className="group rounded-3xl border border-sky-100 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-[#38B6FF] transition-all flex flex-col"
                >
                  {course.cover_image_url ? (
                    <div className="relative aspect-[1280/686] w-full overflow-hidden bg-slate-100">
                      <img
                        src={course.cover_image_url}
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#0F3D6E]/85 backdrop-blur-xs text-white text-[11px] font-bold shadow-xs">
                          {course.unit?.name || "JU Admission"}
                        </span>
                        {course.is_free ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-bold shadow-xs">
                            ফ্রি কোর্স
                          </span>
                        ) : discountPct ? (
                          <span className="px-2.5 py-1 rounded-full bg-amber-300 text-slate-950 text-[11px] font-bold shadow-xs">
                            {discountPct}% ছাড়
                          </span>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <div className="h-44 bg-gradient-to-br from-[#38B6FF] via-[#0284C7] to-[#0F3D6E] p-5 flex flex-col justify-between relative">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-xs font-bold">
                          {course.unit?.name || "JU Admission"}
                        </span>
                        {course.is_free ? (
                          <span className="px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-bold">
                            ফ্রি কোর্স
                          </span>
                        ) : discountPct ? (
                          <span className="px-3 py-1 rounded-full bg-amber-300 text-slate-950 text-xs font-bold">
                            {discountPct}% ছাড়
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-xl font-bold text-white line-clamp-2">
                        {course.title}
                      </h3>
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      {course.cover_image_url && (
                        <h3 className="text-lg font-bold text-[#0F3D6E] line-clamp-2 group-hover:text-[#0284C7] transition-colors">
                          {course.title}
                        </h3>
                      )}
                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div>
                        {course.is_free ? (
                          <span className="text-xl font-bold text-emerald-600">
                            ফ্রি (৳০)
                          </span>
                        ) : (
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold text-[#0F3D6E]">
                              ৳{course.fee_bdt}
                            </span>
                            {course.original_fee_bdt && (
                              <span className="text-xs text-red-500 line-through font-semibold">
                                ৳{course.original_fee_bdt}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-sky-50 group-hover:bg-[#38B6FF] text-[#0F3D6E] group-hover:text-white font-bold text-xs transition-colors">
                        বিস্তারিত
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Free Exams Preview */}
      <section className="bg-sky-50/70 border-y border-sky-100 py-12">
        <div className="max-w-6xl mx-auto px-4 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#0284C7] uppercase tracking-wider">
                নিজেকে যাচাই করো
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D6E]">
                ফ্রি MCQ মডেল টেস্ট
              </h2>
            </div>
            <Link
              href="/free-exams"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#0284C7] hover:underline"
            >
              সব ফ্রি এক্সাম দেখুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {freeExams.map((exam) => {
              const phase = getExamPhase(exam);
              return (
                <div
                  key={exam.id}
                  className="rounded-2xl bg-white border border-sky-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      {phase === "LIVE" ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                          ● লাইভ চলছে
                        </span>
                      ) : phase === "UPCOMING" ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                          আসন্ন
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0284C7] text-xs font-bold">
                          প্র্যাকটিস উন্মুক্ত
                        </span>
                      )}
                      <span className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {exam.duration_minutes} মিনিট
                      </span>
                    </div>
                    <h3 className="font-bold text-[#0F3D6E] text-base">
                      {exam.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      প্রতি প্রশ্ন: {exam.marks_per_question} নম্বর
                      {exam.negative_marking_enabled
                        ? ` · নেগেটিভ মার্ক: -${exam.negative_mark_value}`
                        : ""}
                    </p>
                  </div>

                  <Link
                    href={`/exam/${exam.id}`}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm transition-colors"
                  >
                    অংশ নিন
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why RemEdu Features */}
      <section className="max-w-6xl mx-auto px-4 py-12 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D6E]">
            কেন RemEdu তোমার সেরা প্রস্তুতি সঙ্গী?
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            কম ডেটায় দ্রুত লোড হয় এমন সহজ ইন্টারফেস, যা বিশেষভাবে ভর্তি পরীক্ষার্থীদের
            ফোন ব্যবহারের কথা মাথায় রেখে তৈরি।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: PlayCircle,
              title: "ক্লাস ও লেকচার লিঙ্ক",
              desc: "বিষয় ও অধ্যায় অনুযায়ী সাজানো YouTube ক্লাস এবং watch progress ট্র্যাকিং।",
            },
            {
              icon: FileText,
              title: "অধ্যায়ভিত্তিক নোট",
              desc: "প্রতিটি ক্লাসের নিচেই সরাসরি Google Drive হ্যান্ডনোট ও স্লাইড।",
            },
            {
              icon: Award,
              title: "লাইভ এক্সাম ও মেরিট",
              desc: "সার্ভার টাইমার, নেগেটিভ মার্কিং, মেরিট র‍্যাংক ও বিস্তারিত ব্যাখ্যাসহ সমাধান।",
            },
            {
              icon: MessageCircle,
              title: "সরাসরি WhatsApp সাপোর্ট",
              desc: "যেকোনো প্রশ্ন বা কোর্স এনরোলের জন্য এক ক্লিকেই টিমের সাথে যোগাযোগ।",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-sky-100 bg-white p-5 space-y-3 shadow-xs"
              >
                <div className="h-11 w-11 rounded-2xl bg-sky-50 text-[#0284C7] flex items-center justify-center">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-[#0F3D6E] text-base">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl remedu-hero-gradient text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ju-monuments.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute right-0 bottom-0 h-full w-auto object-contain opacity-15"
          />
          <div className="relative z-10 space-y-1 text-center sm:text-left max-w-xl">
            <h3 className="text-xl sm:text-2xl font-bold leading-snug">
              এখনই যুক্ত হও জাবিয়ান ভাইদের দ্বারা পরিচালিত ৫৬তম আবর্তন প্রস্তুতি ব্যাচে
            </h3>
            <p className="text-sky-100 text-sm">
              ভর্তি ও বিস্তারিত জানতে সরাসরি WhatsApp-এ মেসেজ দাও।
            </p>
          </div>
          <a
            href={buildBatch56WhatsappUrl(settings.whatsapp_primary)}
            target="_blank"
            rel="noreferrer"
            className="relative z-10 shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm shadow-lg"
          >
            <MessageCircle className="h-5 w-5" />
            WhatsApp-এ যুক্ত হও
          </a>
        </div>
      </section>
    </PublicShell>
  );
}
