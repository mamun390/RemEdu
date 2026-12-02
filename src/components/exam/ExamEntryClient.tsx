"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Clock,
  Lock,
  Play,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  ExamRunnerClient,
  type RunnerQuestion,
} from "@/components/exam/ExamRunnerClient";
import type { ExamPhase } from "@/lib/exam-lifecycle";

interface Props {
  exam: {
    id: string;
    title: string;
    instructions: string | null;
    duration_minutes: number;
    marks_per_question: number;
    negative_marking_enabled: boolean;
    negative_mark_value: number;
    live_start_at: string | null;
    live_end_at: string | null;
  };
  questionCount: number;
  phase: ExamPhase;
  isLoggedIn: boolean;
  hasEnrollmentAccess: boolean;
  hasCompletedLiveAttemptId: string | null;
}

export function ExamEntryClient({
  exam,
  questionCount,
  phase,
  isLoggedIn,
  hasEnrollmentAccess,
  hasCompletedLiveAttemptId,
}: Props) {
  const [starting, setStarting] = useState(false);
  const [sessionData, setSessionData] = useState<{
    attemptId: string;
    isOfficialLive: boolean;
    expiresAt: string;
    serverNow: string;
    initialAnswers: Record<string, string>;
    questions: RunnerQuestion[];
  } | null>(null);

  const [countdownLabel, setCountdownLabel] = useState<string>("");

  useEffect(() => {
    if (phase !== "UPCOMING" || !exam.live_start_at) return;
    const update = () => {
      const diff = new Date(exam.live_start_at!).getTime() - Date.now();
      if (diff <= 0) {
        setCountdownLabel("এখনই শুরু হচ্ছে — পেজ রিফ্রেশ করুন!");
        return;
      }
      const hrs = Math.floor(diff / 3_600_000);
      const mins = Math.floor((diff % 3_600_000) / 60_000);
      const secs = Math.floor((diff % 60_000) / 1000);
      setCountdownLabel(`${hrs} ঘণ্টা ${mins} মি. ${secs} সে.`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [phase, exam.live_start_at]);

  if (sessionData) {
    return (
      <ExamRunnerClient
        examId={exam.id}
        examTitle={exam.title}
        attemptId={sessionData.attemptId}
        isOfficialLive={sessionData.isOfficialLive}
        expiresAtIso={sessionData.expiresAt}
        serverNowIso={sessionData.serverNow}
        initialAnswers={sessionData.initialAnswers}
        questions={sessionData.questions}
      />
    );
  }

  const handleStart = async () => {
    setStarting(true);
    try {
      const res = await fetch(`/api/exams/${exam.id}/start`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "এক্সাম শুরু করা যায়নি।");
        setStarting(false);
        return;
      }
      setSessionData({
        attemptId: data.attempt.id,
        isOfficialLive: data.attempt.is_official_live,
        expiresAt: data.attempt.expires_at,
        serverNow: data.serverNow,
        initialAnswers: data.attempt.draft_answers || {},
        questions: data.questions,
      });
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।");
      setStarting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="rounded-3xl border border-sky-100 bg-white shadow-sm overflow-hidden">
        <div className="remedu-hero-gradient text-white p-6 sm:p-8 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {phase === "LIVE" ? (
              <span className="px-3 py-1 rounded-full bg-red-500 text-white text-xs font-bold">
                ● লাইভ এক্সাম চলছে
              </span>
            ) : phase === "UPCOMING" ? (
              <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-bold">
                আসন্ন লাইভ এক্সাম
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
                প্র্যাকটিস মোড
              </span>
            )}
            <span className="text-xs font-semibold text-sky-100 inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {exam.duration_minutes} মিনিট · {questionCount}টি প্রশ্ন
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
            {exam.title}
          </h1>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3">
              <p className="text-xs text-slate-500 font-semibold">মোট প্রশ্ন</p>
              <p className="text-xl font-bold text-[#0F3D6E]">{questionCount}</p>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3">
              <p className="text-xs text-slate-500 font-semibold">সময়</p>
              <p className="text-xl font-bold text-[#0F3D6E]">
                {exam.duration_minutes} মি.
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3">
              <p className="text-xs text-slate-500 font-semibold">নেগেটিভ</p>
              <p className="text-xl font-bold text-red-600">
                {exam.negative_marking_enabled
                  ? `-${exam.negative_mark_value}`
                  : "০"}
              </p>
            </div>
          </div>

          {exam.instructions && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              <strong className="block text-[#0F3D6E] mb-1">
                নির্দেশনা ও সিলেবাস:
              </strong>
              {exam.instructions}
            </div>
          )}

          {exam.live_start_at && exam.live_end_at && (
            <p className="text-xs text-slate-500">
              লাইভ সময়সূচি:{" "}
              {new Date(exam.live_start_at).toLocaleString("bn-BD")} —{" "}
              {new Date(exam.live_end_at).toLocaleString("bn-BD")}
            </p>
          )}

          {!isLoggedIn ? (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 text-center space-y-3">
              <p className="text-sm font-bold text-[#0F3D6E]">
                রেজাল্ট সেভ করতে ও মেরিট লিস্টে অংশ নিতে ফ্রি লগইন বা রেজিস্টার করুন
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href={`/login?redirect=/exam/${exam.id}`}
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D6E] text-white font-bold text-sm"
                >
                  লগইন করুন
                </Link>
                <Link
                  href={`/register?redirect=/exam/${exam.id}`}
                  className="px-5 py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-sm"
                >
                  ফ্রি অ্যাকাউন্ট খুলুন
                </Link>
              </div>
            </div>
          ) : !hasEnrollmentAccess ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-center space-y-2">
              <Lock className="h-6 w-6 text-amber-600 mx-auto" />
              <p className="text-sm font-bold text-amber-900">
                এটি একটি পেইড কোর্স এক্সাম। অংশ নিতে কোর্সটিতে এনরোল থাকতে হবে।
              </p>
              <Link
                href="/courses"
                className="inline-block px-5 py-2 rounded-xl bg-[#0F3D6E] text-white font-bold text-xs"
              >
                কোর্সসমূহ দেখুন
              </Link>
            </div>
          ) : phase === "UPCOMING" ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-center space-y-1">
              <p className="text-xs font-bold text-amber-700">
                লাইভ এক্সাম শুরু হতে বাকি
              </p>
              <p className="text-2xl font-bold text-[#0F3D6E]">
                {countdownLabel}
              </p>
            </div>
          ) : phase === "LIVE" && hasCompletedLiveAttemptId ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-3">
              <p className="text-sm font-bold text-emerald-800">
                আপনি ইতোমধ্যে এই লাইভ এক্সামে অংশগ্রহণ করেছেন। লাইভ শেষ হলে
                প্র্যাকটিস মোডে আবার দিতে পারবেন।
              </p>
              <Link
                href={`/exam/${exam.id}?attemptId=${hasCompletedLiveAttemptId}&view=result`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D6E] text-white font-bold text-sm"
              >
                <Award className="h-4 w-4" />
                আমার রেজাল্ট ও মেরিট দেখুন
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={starting || questionCount === 0}
                onClick={handleStart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-base shadow-md transition-colors disabled:opacity-50"
              >
                {phase === "LIVE" ? (
                  <>
                    <Play className="h-5 w-5 fill-current" />
                    {starting ? "লোড হচ্ছে..." : "লাইভ এক্সাম শুরু করুন"}
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-5 w-5" />
                    {starting ? "লোড হচ্ছে..." : "প্র্যাকটিস মোডে শুরু করুন"}
                  </>
                )}
              </button>
              <Link
                href={`/exam/${exam.id}?view=leaderboard`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0F3D6E] font-bold text-sm border border-sky-200"
              >
                <Award className="h-4 w-4 text-[#0284C7]" />
                মেরিট লিস্ট
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
