import { notFound, redirect } from "next/navigation";
import { AdminStudentDetailClient } from "@/components/admin/AdminStudentDetailClient";
import { decryptAdminPassword, getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/admin");

  const { studentId } = await params;
  const supabase = getSupabaseAdmin();

  const { data: student } = await supabase
    .from("users")
    .select("*")
    .eq("id", studentId)
    .maybeSingle();

  if (!student) notFound();

  const [
    { data: courses },
    { data: enrollments },
    { data: regRequests },
    { data: attempts },
    { data: classProgress },
    { data: studyLogs },
    { data: subjects },
    { data: chapters },
  ] = await Promise.all([
    supabase.from("courses").select("id, title").order("created_at", { ascending: false }),
    supabase
      .from("enrollments")
      .select("course_id, status, enrolled_at")
      .eq("user_id", student.id)
      .eq("status", "ACTIVE"),
    supabase
      .from("registration_requests")
      .select("*")
      .eq("user_id", student.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("exam_attempts")
      .select("*")
      .eq("user_id", student.id)
      .not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false }),
    supabase
      .from("class_progress")
      .select("class_id, watched_at")
      .eq("user_id", student.id)
      .order("watched_at", { ascending: false }),
    supabase
      .from("study_logs")
      .select("*")
      .eq("user_id", student.id)
      .order("created_at", { ascending: false }),
    supabase.from("subjects").select("id, name"),
    supabase.from("chapters").select("id, name"),
  ]);

  const examIds = Array.from(new Set((attempts ?? []).map((a) => a.exam_id)));
  const classIds = (classProgress ?? []).map((p) => p.class_id);

  const [{ data: exams }, { data: classes }] = await Promise.all([
    examIds.length > 0
      ? supabase.from("exams").select("id, title").in("id", examIds)
      : Promise.resolve({ data: [] }),
    classIds.length > 0
      ? supabase.from("classes").select("id, title").in("id", classIds)
      : Promise.resolve({ data: [] }),
  ]);

  const courseMap = new Map((courses ?? []).map((c) => [c.id, c.title]));
  const examMap = new Map((exams ?? []).map((e) => [e.id, e.title]));
  const classMap = new Map((classes ?? []).map((c) => [c.id, c.title]));
  const subjMap = new Map((subjects ?? []).map((s) => [s.id, s.name]));
  const chapMap = new Map((chapters ?? []).map((c) => [c.id, c.name]));

  return (
    <AdminStudentDetailClient
      student={{
        id: student.id,
        name: student.name,
        phone: student.phone,
        college_name: student.college_name,
        hsc_year: student.hsc_year,
        role: student.role,
        is_blocked: student.is_blocked,
        is_approved: student.is_approved,
        created_at: student.created_at,
        recoverable_password: decryptAdminPassword(student.encrypted_password),
      }}
      courses={courses ?? []}
      enrolledCourses={(enrollments ?? []).map((e) => ({
        course_id: e.course_id,
        title: courseMap.get(e.course_id) || "Course",
        enrolled_at: e.enrolled_at,
      }))}
      requests={(regRequests ?? []).map((r) => ({
        id: r.id,
        request_code: r.request_code,
        course_title: courseMap.get(r.course_id) || "Course",
        status: r.status,
        created_at: r.created_at,
      }))}
      attempts={(attempts ?? []).map((a) => ({
        id: a.id,
        exam_id: a.exam_id,
        exam_title: examMap.get(a.exam_id) || "Exam",
        is_official_live: a.is_official_live,
        final_score: Number(a.final_score),
        correct_count: a.correct_count,
        wrong_count: a.wrong_count,
        skipped_count: a.skipped_count,
        submitted_at: a.submitted_at,
      }))}
      watchedClasses={(classProgress ?? []).map((w) => ({
        class_id: w.class_id,
        title: classMap.get(w.class_id) || "Class",
        watched_at: w.watched_at,
      }))}
      studyLogs={(studyLogs ?? []).map((l) => ({
        id: l.id,
        course_title: courseMap.get(l.course_id) || "Course",
        subject_id: l.subject_id,
        subject_name: l.subject_id ? subjMap.get(l.subject_id) ?? null : null,
        chapter_id: l.chapter_id,
        chapter_name: l.chapter_id ? chapMap.get(l.chapter_id) ?? null : null,
        topic_name: l.topic_name,
        summary_paragraph: l.summary_paragraph,
        study_date: l.study_date,
      }))}
    />
  );
}
