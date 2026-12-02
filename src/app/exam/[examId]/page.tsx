import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Crown,
  MinusCircle,
  XCircle,
} from "lucide-react";
import { ExamEntryClient } from "@/components/exam/ExamEntryClient";
import { PublicShell } from "@/components/layout/PublicShell";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { canViewSolutions, getExamPhase } from "@/lib/exam-lifecycle";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const BN_LABELS: Record<string, string> = {
  A: "ক",
  B: "খ",
  C: "গ",
  D: "ঘ",
};

export default async function ExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ examId: string }>;
  searchParams: Promise<{ attemptId?: string; view?: string }>;
}) {
  const { examId } = await params;
  const { attemptId, view } = await searchParams;
  if (!isSupabaseConfigured()) notFound();

  const supabase = getSupabaseAdmin();
  const [{ user }, { data: exam }, { count: questionCount }] =
    await Promise.all([
      getCurrentUser(),
      supabase.from("exams").select("*").eq("id", examId).maybeSingle(),
      supabase
        .from("questions")
        .select("id", { count: "exact", head: true })
        .eq("exam_id", examId),
    ]);

  if (!exam || (!exam.is_published && (!user || !isStaffRole(user.role)))) {
    notFound();
  }

  // Leaderboard View
  if (view === "leaderboard") {
    const { data: attempts } = await supabase
      .from("exam_attempts")
      .select("id, user_id, final_score, correct_count, wrong_count, submitted_at")
      .eq("exam_id", exam.id)
      .eq("is_official_live", true)
      .not("submitted_at", "is", null)
      .order("final_score", { ascending: false })
      .order("submitted_at", { ascending: true })
      .limit(100);

    const userIds = Array.from(new Set((attempts ?? []).map((a) => a.user_id)));
    const { data: users } =
      userIds.length > 0
        ? await supabase
            .from("users")
            .select("id, name, college_name")
            .in("id", userIds)
        : { data: [] };
    const userMap = new Map((users ?? []).map((u) => [u.id, u]));

    const ranked = (attempts ?? []).map((a, idx) => ({
      rank: idx + 1,
      name: userMap.get(a.user_id)?.name ?? "শিক্ষার্থী",
      college: userMap.get(a.user_id)?.college_name ?? "-",
      score: Number(a.final_score),
      correct: a.correct_count,
      wrong: a.wrong_count,
    }));

    return (
      <PublicShell>
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          <Link
            href={`/exam/${exam.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            এক্সাম পেজে ফিরে যান
          </Link>

          <div className="rounded-3xl remedu-hero-gradient text-white p-6 sm:p-8 space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
              অফিশিয়াল লাইভ মেরিট লিস্ট
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">{exam.title}</h1>
          </div>

          {ranked.length === 0 ? (
            <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-10 text-center text-slate-600">
              এখনো কেউ লাইভ এক্সাম সাবমিট করেনি। প্রথম স্থান অধিকার করতে এখনই অংশ নিন!
            </div>
          ) : (
            <>
              {/* Top 3 Podium */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {ranked.slice(0, 3).map((r) => (
                  <div
                    key={r.rank}
                    className={`rounded-2xl p-5 border text-center space-y-1.5 ${
                      r.rank === 1
                        ? "bg-amber-50 border-amber-300 shadow-sm"
                        : r.rank === 2
                        ? "bg-slate-50 border-slate-300"
                        : "bg-orange-50/60 border-orange-200"
                    }`}
                  >
                    <Crown
                      className={`h-6 w-6 mx-auto ${
                        r.rank === 1
                          ? "text-amber-500"
                          : r.rank === 2
                          ? "text-slate-500"
                          : "text-orange-500"
                      }`}
                    />
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-xs font-bold text-[#0F3D6E] border border-slate-200">
                      মেরিট #{r.rank}
                    </span>
                    <h3 className="font-bold text-[#0F3D6E] text-base">
                      {r.name}
                    </h3>
                    <p className="text-xs text-slate-500">{r.college}</p>
                    <p className="text-2xl font-bold text-[#0284C7]">
                      {r.score}
                    </p>
                  </div>
                ))}
              </div>

              {/* Ranked Table */}
              <div className="rounded-2xl border border-sky-100 bg-white overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-sky-50 text-[#0F3D6E] font-bold">
                    <tr>
                      <th className="px-4 py-3">র‍্যাংক</th>
                      <th className="px-4 py-3">নাম</th>
                      <th className="px-4 py-3">কলেজ</th>
                      <th className="px-4 py-3 text-center">সঠিক / ভুল</th>
                      <th className="px-4 py-3 text-right">নম্বর</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ranked.map((r) => (
                      <tr key={r.rank} className="hover:bg-sky-50/40">
                        <td className="px-4 py-3 font-bold text-[#0F3D6E]">
                          #{r.rank}
                        </td>
                        <td className="px-4 py-3 font-semibold">{r.name}</td>
                        <td className="px-4 py-3 text-slate-600">{r.college}</td>
                        <td className="px-4 py-3 text-center text-xs">
                          <span className="text-emerald-600 font-bold">
                            {r.correct}
                          </span>{" "}
                          /{" "}
                          <span className="text-red-600 font-bold">
                            {r.wrong}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#0284C7]">
                          {r.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </PublicShell>
    );
  }

  // Result & Solutions View
  if (view === "result" && attemptId && user) {
    const { data: attempt } = await supabase
      .from("exam_attempts")
      .select("*")
      .eq("id", attemptId)
      .maybeSingle();

    if (!attempt || (attempt.user_id !== user.id && !isStaffRole(user.role))) {
      notFound();
    }

    let meritRank: number | null = null;
    if (attempt.is_official_live && attempt.submitted_at) {
      const { data: liveScores } = await supabase
        .from("exam_attempts")
        .select("id")
        .eq("exam_id", exam.id)
        .eq("is_official_live", true)
        .not("submitted_at", "is", null)
        .order("final_score", { ascending: false })
        .order("submitted_at", { ascending: true });
      const idx = (liveScores ?? []).findIndex((x) => x.id === attempt.id);
      if (idx !== -1) meritRank = idx + 1;
    }

    const solutionsAllowed = canViewSolutions(exam);
    const [{ data: questions }, { data: pickedRows }] = solutionsAllowed
      ? await Promise.all([
          supabase
            .from("questions")
            .select("*")
            .eq("exam_id", exam.id)
            .order("sort_order", { ascending: true }),
          supabase
            .from("attempt_answers")
            .select("question_id, selected_option, is_correct")
            .eq("attempt_id", attempt.id),
        ])
      : [{ data: [] }, { data: [] }];

    const pickedMap = new Map(
      (pickedRows ?? []).map((p) => [p.question_id, p])
    );

    return (
      <PublicShell>
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/results"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              আমার সব রেজাল্ট
            </Link>
            <Link
              href={`/exam/${exam.id}?view=leaderboard`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 text-[#0F3D6E] font-bold text-xs border border-sky-200"
            >
              <Award className="h-4 w-4 text-[#0284C7]" />
              মেরিট লিস্ট দেখুন
            </Link>
          </div>

          <div className="rounded-3xl remedu-hero-gradient text-white p-6 sm:p-8 space-y-5">
            <div>
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                {attempt.is_official_live
                  ? "লাইভ এক্সাম রেজাল্ট"
                  : "প্র্যাকটিস মোড রেজাল্ট"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold mt-2">
                {exam.title}
              </h1>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="rounded-2xl bg-white/15 p-3.5 text-center">
                <p className="text-xs text-sky-100">প্রাপ্ত নম্বর</p>
                <p className="text-2xl font-bold">{attempt.final_score}</p>
              </div>
              <div className="rounded-2xl bg-white/15 p-3.5 text-center">
                <p className="text-xs text-sky-100">মেরিট র‍্যাংক</p>
                <p className="text-2xl font-bold">
                  {meritRank ? `#${meritRank}` : "প্র্যাকটিস"}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-500/25 p-3.5 text-center">
                <p className="text-xs text-emerald-100">সঠিক</p>
                <p className="text-2xl font-bold">{attempt.correct_count}</p>
              </div>
              <div className="rounded-2xl bg-red-500/25 p-3.5 text-center">
                <p className="text-xs text-red-100">ভুল</p>
                <p className="text-2xl font-bold">{attempt.wrong_count}</p>
              </div>
              <div className="rounded-2xl bg-white/15 p-3.5 text-center col-span-2 sm:col-span-1">
                <p className="text-xs text-sky-100">স্কিপ</p>
                <p className="text-2xl font-bold">{attempt.skipped_count}</p>
              </div>
            </div>
          </div>

          {!solutionsAllowed ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-900 font-semibold text-sm">
              লাইভ এক্সামের নির্ধারিত সময় শেষ হওয়ার পর উত্তরপত্র ও ব্যাখ্যা উন্মুক্ত করা হবে।
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#0F3D6E]">
                প্রশ্নোত্তর ও ব্যাখ্যা
              </h2>
              {(questions ?? []).map((q, idx) => {
                const picked = pickedMap.get(q.id);
                const opts = [
                  { k: "A", v: q.option_a },
                  { k: "B", v: q.option_b },
                  { k: "C", v: q.option_c },
                  { k: "D", v: q.option_d },
                ];
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-sky-100 bg-white p-5 space-y-3 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#0F3D6E] text-white text-xs font-bold">
                          প্রশ্ন {idx + 1}
                        </span>
                        {q.tag && (
                          <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0284C7] text-xs font-bold">
                            {q.tag}
                          </span>
                        )}
                      </div>
                      {!picked?.selected_option ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                          <MinusCircle className="h-4 w-4" /> উত্তর দেননি
                        </span>
                      ) : picked.is_correct ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="h-4 w-4" /> সঠিক
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600">
                          <XCircle className="h-4 w-4" /> ভুল
                        </span>
                      )}
                    </div>

                    <p className="font-bold text-slate-900 text-base">
                      {q.question_text}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {opts.map((o) => {
                        const isRight = o.k === q.correct_option;
                        const isChosen = o.k === picked?.selected_option;
                        let cls = "border-slate-200 bg-slate-50/70 text-slate-700";
                        if (isRight) {
                          cls =
                            "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                        } else if (isChosen && !isRight) {
                          cls = "border-red-500 bg-red-50 text-red-900 font-bold";
                        }
                        return (
                          <div
                            key={o.k}
                            className={`px-3.5 py-2.5 rounded-xl border text-sm flex items-center gap-2 ${cls}`}
                          >
                            <span className="font-bold">{BN_LABELS[o.k]}.</span>
                            <span>{o.v}</span>
                          </div>
                        );
                      })}
                    </div>

                    {q.explanation && (
                      <div className="rounded-xl bg-sky-50/80 border border-sky-100 p-3.5 text-sm text-slate-700">
                        <strong className="text-[#0F3D6E]">ব্যাখ্যা: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </PublicShell>
    );
  }

  // Entry / Exam Runner View
  let hasEnrollmentAccess = exam.is_free_exam;
  if (!hasEnrollmentAccess && user) {
    if (isStaffRole(user.role)) {
      hasEnrollmentAccess = true;
    } else if (exam.course_id) {
      const { data: course } = await supabase
        .from("courses")
        .select("is_free")
        .eq("id", exam.course_id)
        .maybeSingle();
      if (course?.is_free) {
        hasEnrollmentAccess = true;
      } else {
        const { data: enr } = await supabase
          .from("enrollments")
          .select("id")
          .eq("user_id", user.id)
          .eq("course_id", exam.course_id)
          .eq("status", "ACTIVE")
          .maybeSingle();
        hasEnrollmentAccess = Boolean(enr);
      }
    }
  }

  let hasCompletedLiveAttemptId: string | null = null;
  if (user) {
    const { data: liveAttempt } = await supabase
      .from("exam_attempts")
      .select("id, submitted_at")
      .eq("exam_id", exam.id)
      .eq("user_id", user.id)
      .eq("is_official_live", true)
      .maybeSingle();
    if (liveAttempt?.submitted_at) {
      hasCompletedLiveAttemptId = liveAttempt.id;
    }
  }

  const phase = getExamPhase(exam);

  return (
    <PublicShell>
      <ExamEntryClient
        exam={{
          id: exam.id,
          title: exam.title,
          instructions: exam.instructions,
          duration_minutes: exam.duration_minutes,
          marks_per_question: Number(exam.marks_per_question),
          negative_marking_enabled: exam.negative_marking_enabled,
          negative_mark_value: Number(exam.negative_mark_value),
          live_start_at: exam.live_start_at,
          live_end_at: exam.live_end_at,
        }}
        questionCount={questionCount ?? 0}
        phase={phase}
        isLoggedIn={Boolean(user)}
        hasEnrollmentAccess={hasEnrollmentAccess}
        hasCompletedLiveAttemptId={hasCompletedLiveAttemptId}
      />
    </PublicShell>
  );
}
