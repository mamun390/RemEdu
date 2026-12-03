import { redirect } from "next/navigation";
import { AdminStudentsClient } from "@/components/admin/AdminStudentsClient";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/admin");

  const supabase = getSupabaseAdmin();
  const [
    { data: students },
    { data: courses },
    { data: enrollments },
    { data: studyLogs },
    { data: subjects },
    { data: chapters },
  ] = await Promise.all([
    supabase
      .from("users")
      .select("id, name, phone, college_name, hsc_year, role, is_blocked")
      .order("created_at", { ascending: false }),
    supabase.from("courses").select("id, title").order("created_at", { ascending: false }),
    supabase.from("enrollments").select("user_id, course_id, status"),
    supabase
      .from("study_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase.from("subjects").select("id, name"),
    supabase.from("chapters").select("id, name"),
  ]);

  const studentMap = new Map((students ?? []).map((s) => [s.id, s]));
  const courseMap = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const subjMap = new Map((subjects ?? []).map((s) => [s.id, s.name]));
  const chapMap = new Map((chapters ?? []).map((c) => [c.id, c.name]));

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-[#0F3D6E]">
          স্টুডেন্ট, শিক্ষক ও এনরোলমেন্ট
        </h1>
        <AdminStudentsClient
          students={students ?? []}
          courses={courses ?? []}
          enrollments={enrollments ?? []}
        />
      </div>

      {/* Student Daily Study Submissions Viewer */}
      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-4">
        <h2 className="text-lg font-bold text-[#0F3D6E]">
          শিক্ষার্থীদের সাম্প্রতিক ডেইলি স্টাডি সাবমিশন ({(studyLogs ?? []).length})
        </h2>
        {(studyLogs ?? []).length === 0 ? (
          <p className="text-xs text-slate-500">
            এখনো কোনো শিক্ষার্থী ডেইলি স্টাডি লগ সাবমিট করেনি।
          </p>
        ) : (
          <div className="space-y-2.5">
            {(studyLogs ?? []).map((log) => {
              const st = studentMap.get(log.user_id);
              return (
                <div
                  key={log.id}
                  className="rounded-xl border border-slate-200 p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0F3D6E]">
                      {st?.name || "Student"} ({st?.phone || "-"}) ·{" "}
                      <span className="text-[#0284C7]">
                        {courseMap.get(log.course_id) || "Course"}
                      </span>
                    </span>
                    <span className="text-slate-400">
                      {new Date(log.study_date).toLocaleDateString("bn-BD")}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    {log.subject_id && (
                      <span className="px-2 py-0.5 rounded bg-sky-50 text-[#0284C7]">
                        {subjMap.get(log.subject_id)}
                      </span>
                    )}
                    {log.chapter_id && (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {chapMap.get(log.chapter_id)}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                      {log.topic_name}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {log.summary_paragraph}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
