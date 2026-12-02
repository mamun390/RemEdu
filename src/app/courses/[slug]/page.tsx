import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MessageCircle,
} from "lucide-react";
import {
  CourseCurriculumClient,
  type SubjectData,
} from "@/components/courses/CourseCurriculumClient";
import { PublicShell } from "@/components/layout/PublicShell";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { getExamPhase } from "@/lib/exam-lifecycle";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { buildCoursePurchaseWhatsappUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isSupabaseConfigured()) notFound();

  const supabase = getSupabaseAdmin();
  const [{ user }, settings, { data: course }] = await Promise.all([
    getCurrentUser(),
    getSiteSettings(),
    supabase
      .from("courses")
      .select("*")
      .eq("slug", slug)
      .maybeSingle(),
  ]);

  if (!course || (!course.is_published && (!user || !isStaffRole(user.role)))) {
    notFound();
  }

  let isEnrolled = course.is_free;
  if (user && !isEnrolled) {
    if (isStaffRole(user.role)) {
      isEnrolled = true;
    } else {
      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", user.id)
        .eq("course_id", course.id)
        .eq("status", "ACTIVE")
        .maybeSingle();
      isEnrolled = Boolean(enrollment);
    }
  }

  const [{ data: subjects }, { data: courseExams }, { data: unit }] =
    await Promise.all([
      supabase
        .from("subjects")
        .select("*")
        .eq("course_id", course.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("exams")
        .select("*")
        .eq("course_id", course.id)
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("admission_units")
        .select("name")
        .eq("id", course.unit_id)
        .maybeSingle(),
    ]);

  const subjectIds = (subjects ?? []).map((s) => s.id);
  const { data: chapters } =
    subjectIds.length > 0
      ? await supabase
          .from("chapters")
          .select("*")
          .in("subject_id", subjectIds)
          .order("sort_order", { ascending: true })
      : { data: [] };

  const chapterIds = (chapters ?? []).map((c) => c.id);
  const { data: classes } =
    chapterIds.length > 0
      ? await supabase
          .from("classes")
          .select("*")
          .in("chapter_id", chapterIds)
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
      : { data: [] };

  const classIds = (classes ?? []).map((c) => c.id);
  const { data: progressRows } =
    user && classIds.length > 0
      ? await supabase
          .from("class_progress")
          .select("class_id")
          .eq("user_id", user.id)
          .in("class_id", classIds)
      : { data: [] };

  const watchedIds = new Set((progressRows ?? []).map((p) => p.class_id));

  const structuredSubjects: SubjectData[] = (subjects ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    chapters: (chapters ?? [])
      .filter((ch) => ch.subject_id === s.id)
      .map((ch) => ({
        id: ch.id,
        name: ch.name,
        classes: (classes ?? [])
          .filter((cls) => cls.chapter_id === ch.id)
          .map((cls) => {
            const canSeeLinks = isEnrolled || cls.is_free_preview;
            return {
              id: cls.id,
              title: cls.title,
              instructor_name: cls.instructor_name,
              class_date: cls.class_date,
              // Strip private links on the server unless unlocked
              youtube_url: canSeeLinks ? cls.youtube_url : null,
              drive_note_url: canSeeLinks ? cls.drive_note_url : null,
              linked_exam_id: canSeeLinks ? cls.linked_exam_id : null,
              is_free_preview: cls.is_free_preview,
              isLocked: !canSeeLinks,
              isWatched: watchedIds.has(cls.id),
            };
          }),
      })),
  }));

  const buyUrl = buildCoursePurchaseWhatsappUrl(
    settings.whatsapp_primary,
    course.title,
    user?.phone
  );

  return (
    <PublicShell>
      <section className="remedu-hero-gradient text-white py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
              {unit?.name || "Admission Course"}
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold leading-snug">
              {course.title}
            </h1>
            <p className="text-sky-100 text-sm sm:text-base leading-relaxed">
              {course.description}
            </p>
          </div>

          <div className="bg-white text-slate-900 rounded-3xl p-5 shadow-xl min-w-[260px] space-y-3">
            {course.is_free ? (
              <div className="text-2xl font-bold text-emerald-600">
                সম্পূর্ণ ফ্রি
              </div>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#0F3D6E]">
                  ৳{course.fee_bdt}
                </span>
                {course.original_fee_bdt && (
                  <span className="text-sm text-red-500 line-through font-semibold">
                    ৳{course.original_fee_bdt}
                  </span>
                )}
              </div>
            )}

            {isEnrolled ? (
              <div className="inline-flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                {course.is_free ? "সবার জন্য উন্মুক্ত" : "আপনি এনরোল্ড আছেন"}
              </div>
            ) : (
              <a
                href={buyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm shadow-md transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
                WhatsApp-এ কোর্স কিনুন
              </a>
            )}
            <p className="text-[11px] text-slate-500 text-center">
              পেমেন্ট নিশ্চিত হলে অ্যাডমিন আপনার ফোন নম্বরে কোর্স আনলক করে দেবেন।
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
        {/* Curriculum Section */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D6E]">
            বিষয়ভিত্তিক ক্লাস ও নোট
          </h2>
          <CourseCurriculumClient
            courseTitle={course.title}
            subjects={structuredSubjects}
            whatsappPrimary={settings.whatsapp_primary}
            userPhone={user?.phone ?? null}
            isLoggedIn={Boolean(user)}
            hasAccess={isEnrolled}
          />
        </section>

        {/* Course Exams Section */}
        {(courseExams ?? []).length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D6E]">
              কোর্স এক্সামসমূহ
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(courseExams ?? []).map((ex) => {
                const phase = getExamPhase(ex);
                return (
                  <div
                    key={ex.id}
                    className="rounded-2xl border border-sky-100 bg-white p-5 flex items-center justify-between gap-4 shadow-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {phase === "LIVE" ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                            ● লাইভ
                          </span>
                        ) : phase === "UPCOMING" ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                            আসন্ন
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0284C7] text-xs font-bold">
                            প্র্যাকটিস মোড
                          </span>
                        )}
                        <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {ex.duration_minutes} মিনিট
                        </span>
                      </div>
                      <h3 className="font-bold text-[#0F3D6E]">{ex.title}</h3>
                    </div>

                    <Link
                      href={`/exam/${ex.id}`}
                      className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-xs sm:text-sm"
                    >
                      <ClipboardCheck className="h-4 w-4" />
                      এক্সাম দিন
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
