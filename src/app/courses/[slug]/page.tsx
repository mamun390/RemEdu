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
import {
  DailyStudyLogClient,
  type StudyLogEntry,
} from "@/components/courses/DailyStudyLogClient";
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
    supabase.from("courses").select("*").eq("slug", slug).maybeSingle(),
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

  const [
    { data: subjects },
    { data: directExams },
    { data: linkedExamRows },
    { data: unit },
    { data: courseInstLinks },
    { data: rawStudyLogs },
  ] = await Promise.all([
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
      .from("exam_courses")
      .select("exam_id")
      .eq("course_id", course.id),
    supabase
      .from("admission_units")
      .select("name")
      .eq("id", course.unit_id)
      .maybeSingle(),
    supabase
      .from("course_instructors")
      .select("instructor_id, sort_order")
      .eq("course_id", course.id)
      .order("sort_order", { ascending: true }),
    user
      ? supabase
          .from("study_logs")
          .select("*")
          .eq("user_id", user.id)
          .eq("course_id", course.id)
          .order("created_at", { ascending: false })
          .limit(10)
      : Promise.resolve({ data: [] }),
  ]);

  const directIds = new Set((directExams ?? []).map((e) => e.id));
  const extraLinkedIds = (linkedExamRows ?? [])
    .map((r) => r.exam_id)
    .filter((id) => !directIds.has(id));
  const { data: extraExams } =
    extraLinkedIds.length > 0
      ? await supabase
          .from("exams")
          .select("*")
          .in("id", extraLinkedIds)
          .eq("is_published", true)
          .order("created_at", { ascending: false })
      : { data: [] };
  const courseExams = [...(directExams ?? []), ...(extraExams ?? [])].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const instructorIds = (courseInstLinks ?? []).map((l) => l.instructor_id);
  const { data: instructorsData } =
    instructorIds.length > 0
      ? await supabase
          .from("instructors")
          .select("*")
          .in("id", instructorIds)
      : { data: [] };

  const instMap = new Map((instructorsData ?? []).map((i) => [i.id, i]));
  const instructors = (courseInstLinks ?? [])
    .map((l) => instMap.get(l.instructor_id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));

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
  const subjNameMap = new Map((subjects ?? []).map((s) => [s.id, s.name]));
  const chapNameMap = new Map((chapters ?? []).map((c) => [c.id, c.name]));

  const initialStudyLogs: StudyLogEntry[] = (rawStudyLogs ?? []).map((l) => ({
    id: l.id,
    subject_name: l.subject_id ? subjNameMap.get(l.subject_id) ?? null : null,
    chapter_name: l.chapter_id ? chapNameMap.get(l.chapter_id) ?? null : null,
    topic_name: l.topic_name,
    summary_paragraph: l.summary_paragraph,
    study_date: l.study_date,
  }));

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
              youtube_url: canSeeLinks ? cls.youtube_url : null,
              drive_note_url: canSeeLinks ? cls.drive_note_url : null,
              slide_url: canSeeLinks ? cls.slide_url : null,
              extra_link_label: canSeeLinks ? cls.extra_link_label : null,
              extra_link_url: canSeeLinks ? cls.extra_link_url : null,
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
            {course.cover_image_url && (
              <div className="pt-2 max-w-lg">
                <div className="aspect-[1280/686] rounded-2xl overflow-hidden border border-white/25 shadow-xl bg-slate-900/20">
                  <img
                    src={course.cover_image_url}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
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
              <div className="space-y-2">
                <Link
                  href={`/register?course=${course.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm shadow-md transition-colors"
                >
                  রেজিস্ট্রেশন ও ID সংগ্রহ করুন
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={buyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-emerald-700 border border-[#25D366]/30 font-bold text-xs transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  WhatsApp-এ কথা বলুন
                </a>
              </div>
            )}
            <p className="text-[11px] text-slate-500 text-center">
              রেজিস্ট্রেশন করলে একটি ID নম্বর পাবেন — সেটি দিয়ে WhatsApp-এ পেমেন্ট করলে অ্যাডমিন Approve করবেন।
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-10 pb-24">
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

        {/* Daily Study Submission ("আজকে তুমি কি কি পড়েছো? সাবমিট করো।") */}
        <DailyStudyLogClient
          courseSlug={course.slug}
          subjects={structuredSubjects}
          initialLogs={initialStudyLogs}
          isLoggedIn={Boolean(user)}
          hasAccess={isEnrolled}
        />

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

        {/* Course Instructors Section (matching reference design) */}
        {instructors.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D6E]">
              কোর্স ইনস্ট্রাক্টর
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {instructors.map((inst) => (
                <div
                  key={inst.id}
                  className="rounded-3xl border border-slate-200/80 bg-white p-5 flex items-center gap-4 shadow-xs"
                >
                  {inst.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={inst.photo_url}
                      alt={inst.name}
                      className="h-20 w-20 rounded-full object-cover border-2 border-sky-100 shrink-0"
                    />
                  ) : (
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#38B6FF] to-[#0F3D6E] text-white font-bold text-2xl flex items-center justify-center shrink-0">
                      {inst.name.slice(0, 1)}
                    </div>
                  )}

                  <div className="space-y-1.5 min-w-0">
                    {inst.profile_url ? (
                      <a
                        href={inst.profile_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-lg text-[#0F3D6E] hover:text-[#0284C7] hover:underline truncate block"
                      >
                        {inst.name}
                      </a>
                    ) : (
                      <h3 className="font-bold text-lg text-[#0F3D6E] truncate">
                        {inst.name}
                      </h3>
                    )}
                    <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                      {inst.role_badge}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-600 leading-snug">
                      {inst.department}
                      {inst.department && inst.university ? ", " : ""}
                      {inst.university}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Enroll Bar (when not enrolled) */}
      {!isEnrolled && (
        <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-white border-t border-sky-100 px-4 py-2.5 flex items-center justify-between gap-3 shadow-md">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">কোর্স ফি</p>
            <p className="text-lg font-bold text-[#0F3D6E]">
              {course.is_free ? "৳০ FREE" : `৳${course.fee_bdt}`}
            </p>
          </div>
          <Link
            href={`/register?course=${course.id}`}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-sm shadow-sm"
          >
            রেজিস্ট্রেশন করুন
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </PublicShell>
  );
}
