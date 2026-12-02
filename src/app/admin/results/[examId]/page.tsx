import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminExamResultsPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;
  const supabase = getSupabaseAdmin();

  const [{ data: exam }, { data: attempts }, { data: questions }] =
    await Promise.all([
      supabase.from("exams").select("*").eq("id", examId).maybeSingle(),
      supabase
        .from("exam_attempts")
        .select("*")
        .eq("exam_id", examId)
        .eq("is_official_live", true)
        .not("submitted_at", "is", null)
        .order("final_score", { ascending: false })
        .order("submitted_at", { ascending: true }),
      supabase
        .from("questions")
        .select("id, question_text")
        .eq("exam_id", examId),
    ]);

  if (!exam) notFound();

  const userIds = Array.from(new Set((attempts ?? []).map((a) => a.user_id)));
  const attemptIds = (attempts ?? []).map((a) => a.id);

  const [{ data: users }, { data: answers }] = await Promise.all([
    userIds.length > 0
      ? supabase
          .from("users")
          .select("id, name, phone, college_name")
          .in("id", userIds)
      : Promise.resolve({ data: [] }),
    attemptIds.length > 0
      ? supabase
          .from("attempt_answers")
          .select("question_id, selected_option, is_correct")
          .in("attempt_id", attemptIds)
      : Promise.resolve({ data: [] }),
  ]);

  const userMap = new Map((users ?? []).map((u) => [u.id, u]));
  const avgScore =
    (attempts ?? []).length > 0
      ? (
          (attempts ?? []).reduce((sum, a) => sum + Number(a.final_score), 0) /
          (attempts ?? []).length
        ).toFixed(2)
      : "0.00";

  // Most-missed question analytics
  const missCount = new Map<string, { wrong: number; total: number }>();
  for (const ans of answers ?? []) {
    if (!ans.selected_option) continue;
    const prev = missCount.get(ans.question_id) || { wrong: 0, total: 0 };
    prev.total += 1;
    if (!ans.is_correct) prev.wrong += 1;
    missCount.set(ans.question_id, prev);
  }

  const hardestQuestions = (questions ?? [])
    .map((q) => {
      const stat = missCount.get(q.id) || { wrong: 0, total: 0 };
      const wrongPct =
        stat.total > 0 ? Math.round((stat.wrong / stat.total) * 100) : 0;
      return { ...q, ...stat, wrongPct };
    })
    .sort((a, b) => b.wrong - a.wrong)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/admin/exams"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            এক্সাম তালিকায় ফিরুন
          </Link>
          <h1 className="text-2xl font-bold text-[#0F3D6E]">
            মেরিট লিস্ট ও অ্যানালিটিক্স — {exam.title}
          </h1>
        </div>
        <a
          href={`/api/admin/exams/${exam.id}/export`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm"
        >
          <Download className="h-4 w-4" />
          Excel (.xlsx) এক্সপোর্ট
        </a>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-sky-100 p-4">
          <p className="text-xs text-slate-500">মোট লাইভ পরীক্ষার্থী</p>
          <p className="text-2xl font-bold text-[#0F3D6E]">
            {(attempts ?? []).length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-sky-100 p-4">
          <p className="text-xs text-slate-500">গড় নম্বর</p>
          <p className="text-2xl font-bold text-[#0284C7]">{avgScore}</p>
        </div>
      </div>

      {/* Most Missed Questions */}
      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
        <h2 className="font-bold text-[#0F3D6E]">
          কোন প্রশ্নে সবচেয়ে বেশি ভুল হয়েছে
        </h2>
        <div className="space-y-2">
          {hardestQuestions.map((hq) => (
            <div
              key={hq.id}
              className="rounded-xl bg-red-50/50 border border-red-100 p-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
            >
              <span className="font-semibold text-slate-800">
                {hq.question_text}
              </span>
              <span className="shrink-0 font-bold text-red-600">
                ভুল: {hq.wrong}/{hq.total} ({hq.wrongPct}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Merit Table */}
      <div className="rounded-2xl bg-white border border-sky-100 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-sky-50 text-[#0F3D6E] font-bold">
            <tr>
              <th className="px-4 py-3">র‍্যাংক</th>
              <th className="px-4 py-3">নাম</th>
              <th className="px-4 py-3">ফোন</th>
              <th className="px-4 py-3">কলেজ</th>
              <th className="px-4 py-3 text-center">সঠিক / ভুল</th>
              <th className="px-4 py-3 text-right">স্কোর</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(attempts ?? []).map((a, i) => {
              const u = userMap.get(a.user_id);
              return (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-bold">#{i + 1}</td>
                  <td className="px-4 py-3 font-semibold">{u?.name ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-600">{u?.phone ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {u?.college_name ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-center text-xs">
                    <span className="text-emerald-600 font-bold">
                      {a.correct_count}
                    </span>{" "}
                    /{" "}
                    <span className="text-red-600 font-bold">
                      {a.wrong_count}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#0284C7]">
                    {a.final_score}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
