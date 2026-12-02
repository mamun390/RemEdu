import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Play,
  ShieldCheck,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { PublicShell } from "@/components/layout/PublicShell";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user, sessionInvalidated } = await getCurrentUser();
  if (!user) {
    redirect(
      sessionInvalidated
        ? "/login?reason=device_limit&redirect=/dashboard"
        : "/login?redirect=/dashboard"
    );
  }

  const supabase = getSupabaseAdmin();

  const [{ data: enrollments }, { data: recentAttempts }, { data: upcomingExams }] =
    await Promise.all([
      supabase
        .from("enrollments")
        .select("course_id, enrolled_at")
        .eq("user_id", user.id)
        .eq("status", "ACTIVE"),
      supabase
        .from("exam_attempts")
        .select("id, exam_id, final_score, is_official_live, submitted_at")
        .eq("user_id", user.id)
        .not("submitted_at", "is", null)
        .order("submitted_at", { ascending: false })
        .limit(5),
      supabase
        .from("exams")
        .select("id, title, live_start_at, live_end_at, duration_minutes")
        .eq("is_published", true)
        .gt("live_end_at", new Date().toISOString())
        .order("live_start_at", { ascending: true })
        .limit(3),
    ]);

  const enrolledCourseIds = (enrollments ?? []).map((e) => e.course_id);
  const { data: myCourses } =
    enrolledCourseIds.length > 0
      ? await supabase
          .from("courses")
          .select("*")
          .in("id", enrolledCourseIds)
      : { data: [] };

  // Latest classes from enrolled courses
  let latestClasses: { id: string; title: string; instructor_name: string; youtube_url: string | null }[] = [];
  if (enrolledCourseIds.length > 0) {
    const { data: subjects } = await supabase
      .from("subjects")
      .select("id")
      .in("course_id", enrolledCourseIds);
    const subjIds = (subjects ?? []).map((s) => s.id);
    if (subjIds.length > 0) {
      const { data: chapters } = await supabase
        .from("chapters")
        .select("id")
        .in("subject_id", subjIds);
      const chapIds = (chapters ?? []).map((c) => c.id);
      if (chapIds.length > 0) {
        const { data: clsRows } = await supabase
          .from("classes")
          .select("id, title, instructor_name, youtube_url")
          .in("chapter_id", chapIds)
          .eq("is_published", true)
          .order("sort_order", { ascending: false })
          .limit(4);
        latestClasses = clsRows ?? [];
      }
    }
  }

  const attemptExamIds = Array.from(
    new Set((recentAttempts ?? []).map((a) => a.exam_id))
  );
  const { data: attemptExams } =
    attemptExamIds.length > 0
      ? await supabase
          .from("exams")
          .select("id, title")
          .in("id", attemptExamIds)
      : { data: [] };
  const examTitleMap = new Map((attemptExams ?? []).map((e) => [e.id, e.title]));

  return (
    <PublicShell>
      <section className="remedu-hero-gradient text-white py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-sky-200">স্টুডেন্ট ড্যাশবোর্ড</p>
            <h1 className="text-2xl sm:text-3xl font-bold">
              স্বাগতম, {user.name}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 mt-1">
              ফোন: {user.phone}
              {user.college_name ? ` · ${user.college_name}` : ""}
              {user.hsc_year ? ` (HSC ${user.hsc_year})` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {(user.role === "ADMIN" || user.role === "INSTRUCTOR") && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#0F3D6E] font-bold text-xs sm:text-sm"
              >
                <ShieldCheck className="h-4 w-4 text-[#0284C7]" />
                অ্যাডমিন প্যানেল
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns: My Courses + Latest Classes */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#0F3D6E] inline-flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#38B6FF]" />
                আমার কোর্সসমূহ
              </h2>
              <Link
                href="/courses"
                className="text-xs font-bold text-[#0284C7] hover:underline"
              >
                সব কোর্স দেখুন →
              </Link>
            </div>

            {(myCourses ?? []).length === 0 ? (
              <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-6 text-center space-y-2">
                <p className="text-sm text-slate-600 font-semibold">
                  আপনি এখনো কোনো পেইড কোর্সে এনরোল করেননি।
                </p>
                <Link
                  href="/courses"
                  className="inline-block px-5 py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-xs"
                >
                  কোর্সসমূহ দেখুন
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(myCourses ?? []).map((course) => (
                  <Link
                    key={course.id}
                    href={`/courses/${course.slug}`}
                    className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs hover:border-[#38B6FF] transition-all space-y-2"
                  >
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                      এনরোল্ড
                    </span>
                    <h3 className="font-bold text-[#0F3D6E]">{course.title}</h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7]">
                      ক্লাস ও নোট দেখুন
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {latestClasses.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-[#0F3D6E]">
                সর্বশেষ ক্লাসসমূহ
              </h2>
              <div className="space-y-2.5">
                {latestClasses.map((cls) => (
                  <div
                    key={cls.id}
                    className="rounded-2xl border border-sky-100 bg-white p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h4 className="font-bold text-sm text-[#0F3D6E]">
                        {cls.title}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {cls.instructor_name}
                      </p>
                    </div>
                    {cls.youtube_url && (
                      <a
                        href={cls.youtube_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F3D6E] text-white text-xs font-bold shrink-0"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        দেখুন
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Exam Countdown & Recent Results */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-5 space-y-3">
            <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#0284C7]" />
              পরবর্তী লাইভ এক্সাম
            </h2>
            {(upcomingExams ?? []).length === 0 ? (
              <p className="text-xs text-slate-600">
                আপাতত কোনো চলমান বা আসন্ন লাইভ এক্সাম নেই।
              </p>
            ) : (
              <div className="space-y-2.5">
                {(upcomingExams ?? []).map((ex) => (
                  <Link
                    key={ex.id}
                    href={`/exam/${ex.id}`}
                    className="block rounded-xl bg-white border border-sky-100 p-3.5 hover:border-[#38B6FF] transition-colors"
                  >
                    <p className="font-bold text-sm text-[#0F3D6E]">
                      {ex.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      সময়: {ex.duration_minutes} মিনিট · শেষ:{" "}
                      {ex.live_end_at
                        ? new Date(ex.live_end_at).toLocaleDateString("bn-BD")
                        : "-"}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-sky-100 bg-white p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
                <Award className="h-5 w-5 text-[#38B6FF]" />
                সাম্প্রতিক রেজাল্ট
              </h2>
              <Link
                href="/results"
                className="text-xs font-bold text-[#0284C7] hover:underline"
              >
                সব দেখুন
              </Link>
            </div>
            {(recentAttempts ?? []).length === 0 ? (
              <p className="text-xs text-slate-500">
                আপনি এখনো কোনো এক্সাম দেননি।{" "}
                <Link href="/free-exams" className="text-[#0284C7] font-bold">
                  ফ্রি এক্সাম দিন →
                </Link>
              </p>
            ) : (
              <div className="space-y-2">
                {(recentAttempts ?? []).map((att) => (
                  <Link
                    key={att.id}
                    href={`/exam/${att.exam_id}?attemptId=${att.id}&view=result`}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-100 text-xs"
                  >
                    <span className="font-semibold text-slate-800 truncate">
                      {examTitleMap.get(att.exam_id) || "এক্সাম"}
                    </span>
                    <span className="font-bold text-[#0284C7] shrink-0">
                      {att.final_score}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
