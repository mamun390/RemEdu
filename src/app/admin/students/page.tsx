import { redirect } from "next/navigation";
import {
  AdminStudentsClient,
  type PendingRegistrationRow,
} from "@/components/admin/AdminStudentsClient";
import {
  AdminStudyLogsList,
  type AdminStudyLogItem,
} from "@/components/admin/AdminStudyLogsList";
import { decryptAdminPassword, getCurrentUser } from "@/lib/auth";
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
    { data: regRequests },
    { data: studyLogs },
    { data: subjects },
    { data: chapters },
  ] = await Promise.all([
    supabase
      .from("users")
      .select(
        "id, name, phone, college_name, hsc_year, role, is_blocked, is_approved, encrypted_password"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("courses")
      .select("id, title, fee_bdt, is_free")
      .order("created_at", { ascending: false }),
    supabase.from("enrollments").select("user_id, course_id, status"),
    supabase
      .from("registration_requests")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("study_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase.from("subjects").select("id, name"),
    supabase.from("chapters").select("id, name"),
  ]);

  const studentMap = new Map((students ?? []).map((s) => [s.id, s]));
  const courseMap = new Map((courses ?? []).map((c) => [c.id, c]));
  const subjMap = new Map((subjects ?? []).map((s) => [s.id, s.name]));
  const chapMap = new Map((chapters ?? []).map((c) => [c.id, c.name]));

  const safeStudents = (students ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    phone: s.phone,
    college_name: s.college_name,
    hsc_year: s.hsc_year,
    role: s.role,
    is_blocked: s.is_blocked,
    is_approved: s.is_approved,
    recoverable_password: decryptAdminPassword(s.encrypted_password),
  }));

  const formattedRequests: PendingRegistrationRow[] = (regRequests ?? []).map(
    (r) => {
      const st = studentMap.get(r.user_id);
      const crs = courseMap.get(r.course_id);
      return {
        id: r.id,
        request_code: r.request_code,
        user_id: r.user_id,
        course_id: r.course_id,
        status: r.status,
        created_at: r.created_at,
        student_name: st?.name ?? "Student",
        student_phone: st?.phone ?? "-",
        student_college: st?.college_name ?? null,
        course_title: crs?.title ?? "Course",
        course_fee: crs?.fee_bdt ?? 0,
        course_is_free: crs?.is_free ?? false,
      };
    }
  );

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-[#0F3D6E]">
          স্টুডেন্ট, রেজিস্ট্রেশন রিকোয়েস্ট ও এনরোলমেন্ট
        </h1>
        <AdminStudentsClient
          students={safeStudents}
          courses={(courses ?? []).map((c) => ({ id: c.id, title: c.title }))}
          enrollments={enrollments ?? []}
          registrationRequests={formattedRequests}
        />
      </div>

      {/* Student Daily Study Submissions Viewer (Editable & Deletable by Admin) */}
      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-4">
        <h2 className="text-lg font-bold text-[#0F3D6E]">
          শিক্ষার্থীদের সাম্প্রতিক ডেইলি স্টাডি সাবমিশন ({(studyLogs ?? []).length})
        </h2>
        <AdminStudyLogsList
          logs={(studyLogs ?? []).map((log): AdminStudyLogItem => {
            const st = studentMap.get(log.user_id);
            return {
              id: log.id,
              student_label: `${st?.name || "Student"} (${st?.phone || "-"})`,
              course_title: courseMap.get(log.course_id)?.title || "Course",
              subject_id: log.subject_id,
              subject_name: log.subject_id ? subjMap.get(log.subject_id) ?? null : null,
              chapter_id: log.chapter_id,
              chapter_name: log.chapter_id ? chapMap.get(log.chapter_id) ?? null : null,
              topic_name: log.topic_name,
              summary_paragraph: log.summary_paragraph,
              study_date: log.study_date,
            };
          })}
          emptyText="এখনো কোনো শিক্ষার্থী ডেইলি স্টাডি লগ সাবমিট করেনি।"
        />
      </div>
    </div>
  );
}
