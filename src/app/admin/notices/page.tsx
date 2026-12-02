import { redirect } from "next/navigation";
import { AdminNoticesClient } from "@/components/admin/AdminNoticesClient";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminNoticesPage() {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/admin");

  const supabase = getSupabaseAdmin();
  const { data: notices } = await supabase
    .from("notices")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#0F3D6E]">নোটিশ ও ব্যানার</h1>
      <AdminNoticesClient notices={notices ?? []} />
    </div>
  );
}
