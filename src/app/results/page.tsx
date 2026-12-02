import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const { user } = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/results");
  }

  const supabase = getSupabaseAdmin();
  const { data: attempts } = await supabase
    .from("exam_attempts")
    .select("*")
    .eq("user_id", user.id)
    .not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false });

  const examIds = Array.from(new Set((attempts ?? []).map((a) => a.exam_id)));
  const { data: exams } =
    examIds.length > 0
      ? await supabase.from("exams").select("id, title").in("id", examIds)
      : { data: [] };
  const examMap = new Map((exams ?? []).map((e) => [e.id, e.title]));

  return (
    <PublicShell>
      <section className="remedu-hero-gradient text-white py-8 px-4">
        <div className="max-w-5xl mx-auto space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold">আমার রেজাল্ট</h1>
          <p className="text-sky-100 text-sm">
            আপনার দেওয়া সব লাইভ ও প্র্যাকটিস এক্সামের ফলাফল এবং সমাধান
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {(attempts ?? []).length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-10 text-center space-y-3">
            <Award className="h-10 w-10 text-[#38B6FF] mx-auto" />
            <p className="font-bold text-[#0F3D6E]">
              আপনি এখনো কোনো এক্সাম সম্পন্ন করেননি।
            </p>
            <Link
              href="/free-exams"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-sm"
            >
              ফ্রি এক্সাম দিন
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {(attempts ?? []).map((att) => (
              <div
                key={att.id}
                className="rounded-2xl border border-sky-100 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        att.is_official_live
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-sky-100 text-[#0284C7]"
                      }`}
                    >
                      {att.is_official_live ? "লাইভ মেরিট" : "প্র্যাকটিস"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {att.submitted_at
                        ? new Date(att.submitted_at).toLocaleString("bn-BD")
                        : "-"}
                    </span>
                  </div>
                  <h2 className="font-bold text-[#0F3D6E] text-base">
                    {examMap.get(att.exam_id) || "এক্সাম"}
                  </h2>
                  <p className="text-xs text-slate-600">
                    প্রাপ্ত নম্বর:{" "}
                    <strong className="text-[#0284C7]">{att.final_score}</strong>{" "}
                    · সঠিক: {att.correct_count} · ভুল: {att.wrong_count} · স্কিপ:{" "}
                    {att.skipped_count}
                  </p>
                </div>

                <Link
                  href={`/exam/${att.exam_id}?attemptId=${att.id}&view=result`}
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F3D6E] hover:bg-[#0284C7] text-white font-bold text-xs sm:text-sm"
                >
                  সমাধান ও মেরিট দেখুন
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
