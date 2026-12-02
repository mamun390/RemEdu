import { AdminCoursesClient } from "@/components/admin/AdminCoursesClient";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const { user } = await getCurrentUser();
  const supabase = getSupabaseAdmin();

  const [
    { data: universities },
    { data: units },
    { data: courses },
    { data: subjects },
    { data: chapters },
    { data: classes },
    { data: exams },
  ] = await Promise.all([
    supabase.from("universities").select("*").order("sort_order", { ascending: true }),
    supabase.from("admission_units").select("*").order("sort_order", { ascending: true }),
    supabase.from("courses").select("*").order("created_at", { ascending: false }),
    supabase.from("subjects").select("*").order("sort_order", { ascending: true }),
    supabase.from("chapters").select("*").order("sort_order", { ascending: true }),
    supabase.from("classes").select("*").order("sort_order", { ascending: true }),
    supabase.from("exams").select("id, title").order("created_at", { ascending: false }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#0F3D6E]">
        কোর্স, ইউনিট ও ক্লাস ব্যবস্থাপনা
      </h1>
      <AdminCoursesClient
        isAdmin={user?.role === "ADMIN"}
        universities={universities ?? []}
        units={units ?? []}
        courses={courses ?? []}
        subjects={subjects ?? []}
        chapters={chapters ?? []}
        classes={classes ?? []}
        exams={exams ?? []}
      />
    </div>
  );
}
