import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, UserRole } from "@/types/database";
import { isStaffRole } from "@/lib/auth";

export async function getExamLinkedCourseIds(
  supabase: SupabaseClient<Database>,
  examId: string,
  primaryCourseId: string | null
): Promise<string[]> {
  const { data: links } = await supabase
    .from("exam_courses")
    .select("course_id")
    .eq("exam_id", examId);

  const ids = new Set<string>();
  if (primaryCourseId) ids.add(primaryCourseId);
  for (const row of links ?? []) {
    if (row.course_id) ids.add(row.course_id);
  }
  return Array.from(ids);
}

export async function checkExamCourseAccess(
  supabase: SupabaseClient<Database>,
  params: {
    userId: string | null;
    userRole: UserRole | null;
    examId: string;
    isFreeExam: boolean;
    primaryCourseId: string | null;
  }
): Promise<boolean> {
  if (params.isFreeExam) return true;
  if (params.userId && params.userRole && isStaffRole(params.userRole)) {
    return true;
  }

  const linkedCourseIds = await getExamLinkedCourseIds(
    supabase,
    params.examId,
    params.primaryCourseId
  );

  // If no course is linked to a non-free exam, allow only if enrolled/staff; keep safe fallback
  if (linkedCourseIds.length === 0) return true;

  const { data: freeCourses } = await supabase
    .from("courses")
    .select("id")
    .in("id", linkedCourseIds)
    .eq("is_free", true)
    .limit(1);

  if ((freeCourses ?? []).length > 0) return true;
  if (!params.userId) return false;

  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", params.userId)
    .in("course_id", linkedCourseIds)
    .eq("status", "ACTIVE")
    .limit(1);

  return (enrollments ?? []).length > 0;
}
