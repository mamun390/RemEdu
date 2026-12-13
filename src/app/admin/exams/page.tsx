import { AdminExamsClient } from "@/components/admin/AdminExamsClient";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminExamsPage() {
  const supabase = getSupabaseAdmin();

  const [
    { data: courses },
    { data: units },
    { data: exams },
    { data: questions },
    { data: examCourseLinks },
  ] = await Promise.all([
    supabase.from("courses").select("id, title").order("created_at", { ascending: false }),
    supabase.from("admission_units").select("id, name").order("sort_order", { ascending: true }),
    supabase.from("exams").select("*").order("created_at", { ascending: false }),
    supabase.from("questions").select("*").order("sort_order", { ascending: true }),
    supabase.from("exam_courses").select("exam_id, course_id"),
  ]);

  const questionsByExam: Record<string, NonNullable<typeof questions>> = {};
  for (const q of questions ?? []) {
    if (!questionsByExam[q.exam_id]) questionsByExam[q.exam_id] = [];
    questionsByExam[q.exam_id].push(q);
  }

  const examCourseMap: Record<string, string[]> = {};
  for (const ex of exams ?? []) {
    examCourseMap[ex.id] = ex.course_id ? [ex.course_id] : [];
  }
  for (const link of examCourseLinks ?? []) {
    const arr = examCourseMap[link.exam_id] || [];
    if (!arr.includes(link.course_id)) {
      arr.push(link.course_id);
      examCourseMap[link.exam_id] = arr;
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#0F3D6E]">
        এক্সাম ও Excel (.xlsx) প্রশ্ন ম্যানেজমেন্ট
      </h1>
      <AdminExamsClient
        courses={courses ?? []}
        units={units ?? []}
        exams={exams ?? []}
        questionsByExam={questionsByExam}
        examCourseMap={examCourseMap}
      />
    </div>
  );
}
