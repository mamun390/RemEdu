import Link from "next/link";
import { ArrowRight, Award, Clock, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getExamPhase } from "@/lib/exam-lifecycle";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function FreeExamsPage() {
  let exams: {
    id: string;
    title: string;
    instructions: string | null;
    duration_minutes: number;
    marks_per_question: number;
    negative_marking_enabled: boolean;
    negative_mark_value: number;
    live_start_at: string | null;
    live_end_at: string | null;
  }[] = [];

  const questionCounts = new Map<string, number>();

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("exams")
      .select("*")
      .eq("is_published", true)
      .eq("is_free_exam", true)
      .order("created_at", { ascending: false });
    exams = data ?? [];

    if (exams.length > 0) {
      const { data: qRows } = await supabase
        .from("questions")
        .select("exam_id")
        .in(
          "exam_id",
          exams.map((e) => e.id)
        );
      for (const r of qRows ?? []) {
        questionCounts.set(r.exam_id, (questionCounts.get(r.exam_id) || 0) + 1);
      }
    }
  }

  return (
    <PublicShell>
      <section className="remedu-hero-gradient text-white py-10 px-4">
        <div className="max-w-5xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            সবার জন্য উন্মুক্ত
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold">ফ্রি MCQ এক্সাম</h1>
          <p className="text-sky-100 text-sm sm:text-base max-w-2xl">
            কোনো কোর্সে ভর্তি না হয়েও ফ্রি মডেল টেস্ট দিয়ে তোমার প্রস্তুতি যাচাই করো।
            রেজাল্ট সেভ করতে ও মেরিট লিস্টে নাম দেখতে শুধু ফ্রি অ্যাকাউন্ট খুললেই হবে!
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-8 space-y-5">
        {exams.length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-10 text-center text-slate-600">
            শিগগিরই ফ্রি মডেল টেস্ট যুক্ত করা হবে।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {exams.map((exam) => {
              const phase = getExamPhase(exam);
              const qCount = questionCounts.get(exam.id) ?? 0;

              return (
                <div
                  key={exam.id}
                  className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {phase === "LIVE" ? (
                        <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                          ● লাইভ এক্সাম চলছে
                        </span>
                      ) : phase === "UPCOMING" ? (
                        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                          আসন্ন লাইভ
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-sky-100 text-[#0284C7] text-xs font-bold">
                          প্র্যাকটিস মোড
                        </span>
                      )}
                      <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {exam.duration_minutes} মিনিট · {qCount} প্রশ্ন
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-[#0F3D6E]">
                      {exam.title}
                    </h2>

                    {exam.instructions && (
                      <p className="text-sm text-slate-600 line-clamp-2">
                        {exam.instructions}
                      </p>
                    )}

                    <div className="text-xs font-semibold text-slate-500">
                      প্রতি প্রশ্ন: {exam.marks_per_question} নম্বর
                      {exam.negative_marking_enabled
                        ? ` · ভুল উত্তরে -${exam.negative_mark_value}`
                        : " · নেগেটিভ মার্ক নেই"}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
                    <Link
                      href={`/exam/${exam.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm transition-colors"
                    >
                      এক্সাম শুরু করুন
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/exam/${exam.id}?view=leaderboard`}
                      className="inline-flex items-center gap-1 px-4 py-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0F3D6E] font-bold text-sm"
                    >
                      <Award className="h-4 w-4 text-[#0284C7]" />
                      মেরিট
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
