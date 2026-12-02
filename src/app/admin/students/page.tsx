import { redirect } from "next/navigation";
import { AdminStudentsClient } from "@/components/admin/AdminStudentsClient";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/admin");

  const supabase = getSupabaseAdmin();
  const [{ data: students }, { data: courses }, { data: enrollments }] =
    await Promise.all([
      supabase
        .from("users")
        .select("id, name, phone, college_name, hsc_year, role, is_blocked")
        .order("created_at", { ascending: false }),
      supabase.from("courses").select("id, title").order("created_at", { ascending: false }),
      supabase.from("enrollments").select("user_id, course_id, status"),
    ]);

  return (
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
  );
}
