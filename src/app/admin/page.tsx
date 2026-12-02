import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const { user } = await getCurrentUser();
  const supabase = getSupabaseAdmin();

  const [
    { count: studentCount },
    { count: enrollmentCount },
    { count: courseCount },
    { count: examCount },
    { data: recentExams },
  ] = await Promise.all([
    supabase
      .from("users")
      .select("id", { count: "exact", head: true })
      .eq("role", "STUDENT"),
    supabase
      .from("enrollments")
      .select("id", { count: "exact", head: true })
      .eq("status", "ACTIVE"),
    supabase.from("courses").select("id", { count: "exact", head: true }),
    supabase.from("exams").select("id", { count: "exact", head: true }),
    supabase
      .from("exams")
      .select("id, title, is_published, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F3D6E]">
          স্বাগতম, {user?.name}
        </h1>
        <p className="text-sm text-slate-600">
          কোনো কোডিং ছাড়াই মোবাইল বা ডেস্কটপ থেকে RemEdu পরিচালনা করুন।
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-sky-100 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">মোট স্টুডেন্ট</p>
          <p className="text-2xl font-bold text-[#0F3D6E] mt-1">
            {studentCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-sky-100 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">সক্রিয় এনরোলমেন্ট</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {enrollmentCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-sky-100 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">কোর্স সংখ্যা</p>
          <p className="text-2xl font-bold text-[#0284C7] mt-1">
            {courseCount ?? 0}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-sky-100 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">মোট এক্সাম</p>
          <p className="text-2xl font-bold text-[#0F3D6E] mt-1">
            {examCount ?? 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/exams"
          className="rounded-2xl bg-sky-50 border border-sky-200 p-5 hover:bg-sky-100 transition-colors space-y-2"
        >
          <FileSpreadsheet className="h-6 w-6 text-[#0284C7]" />
          <h2 className="font-bold text-[#0F3D6E]">Excel থেকে এক্সাম তৈরি</h2>
          <p className="text-xs text-slate-600">
            .xlsx ফাইল আপলোড করে প্রিভিউ দেখে সাথে সাথে লাইভ বা ফ্রি এক্সাম বানান।
          </p>
        </Link>

        <Link
          href="/admin/courses"
          className="rounded-2xl bg-white border border-sky-100 p-5 hover:border-[#38B6FF] transition-colors space-y-2"
        >
          <BookOpen className="h-6 w-6 text-[#38B6FF]" />
          <h2 className="font-bold text-[#0F3D6E]">কোর্স, বিষয় ও ক্লাস</h2>
          <p className="text-xs text-slate-600">
            YouTube ক্লাস লিঙ্ক ও Google Drive নোট যুক্ত বা আপডেট করুন।
          </p>
        </Link>

        {isAdmin && (
          <Link
            href="/admin/students"
            className="rounded-2xl bg-white border border-sky-100 p-5 hover:border-[#38B6FF] transition-colors space-y-2"
          >
            <Users className="h-6 w-6 text-emerald-600" />
            <h2 className="font-bold text-[#0F3D6E]">স্টুডেন্ট এনরোল</h2>
            <p className="text-xs text-slate-600">
              ফোন নম্বর দিয়ে স্টুডেন্ট খুঁজে এক ক্লিকে কোর্স আনলক করুন।
            </p>
          </Link>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
        <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-[#38B6FF]" />
          সাম্প্রতিক এক্সাম ও অ্যানালিটিক্স
        </h2>
        <div className="divide-y divide-slate-100">
          {(recentExams ?? []).map((ex) => (
            <div
              key={ex.id}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm text-slate-900">{ex.title}</p>
                <p className="text-xs text-slate-500">
                  {ex.is_published ? "প্রকাশিত" : "খসড়া"}
                </p>
              </div>
              <Link
                href={`/admin/results/${ex.id}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 text-[#0284C7] font-bold text-xs hover:bg-sky-100"
              >
                রেজাল্ট ও এক্সপোর্ট
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
