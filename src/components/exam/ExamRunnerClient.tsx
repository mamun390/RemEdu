"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  List,
  Send,
} from "lucide-react";
import { toast } from "sonner";

export interface RunnerQuestion {
  id: string;
  question_text: string;
  tag: string | null;
  image_url: string | null;
  options: { key: "A" | "B" | "C" | "D"; text: string }[];
}

interface Props {
  examId: string;
  examTitle: string;
  attemptId: string;
  isOfficialLive: boolean;
  expiresAtIso: string;
  serverNowIso: string;
  initialAnswers: Record<string, string>;
  questions: RunnerQuestion[];
}

const BN_LABELS: Record<string, string> = {
  A: "ক",
  B: "খ",
  C: "গ",
  D: "ঘ",
};

export function ExamRunnerClient({
  examId,
  examTitle,
  attemptId,
  isOfficialLive,
  expiresAtIso,
  serverNowIso,
  initialAnswers,
  questions,
}: Props) {
  const router = useRouter();
  const storageKey = `remedu_draft_${attemptId}`;

  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    if (typeof window !== "undefined") {
      try {
        const localRaw = localStorage.getItem(storageKey);
        if (localRaw) {
          return { ...initialAnswers, ...JSON.parse(localRaw) };
        }
      } catch {
        // ignore storage error
      }
    }
    return initialAnswers;
  });

  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"all" | "single">("all");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Server clock offset calculation
  const clockOffsetRef = useRef<number>(
    new Date(serverNowIso).getTime() - Date.now()
  );

  const [remainingSec, setRemainingSec] = useState<number>(() => {
    const end = new Date(expiresAtIso).getTime();
    const serverNow = new Date(serverNowIso).getTime();
    return Math.max(0, Math.floor((end - serverNow) / 1000));
  });

  const submitFinal = useCallback(
    async (isAuto = false) => {
      if (submitting) return;
      setSubmitting(true);
      try {
        const res = await fetch(`/api/exams/attempts/${attemptId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        });
        const data = await res.json();
        if (!res.ok && !data.alreadySubmitted) {
          toast.error(data.error || "সাবমিট করতে সমস্যা হয়েছে।");
          setSubmitting(false);
          return;
        }
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // ignore
        }
        if (isAuto) {
          toast.info("নির্ধারিত সময় শেষ! আপনার উত্তর স্বয়ংক্রিয়ভাবে সাবমিট হয়েছে।");
        } else {
          toast.success("পরীক্ষা সফলভাবে সাবমিট হয়েছে!");
        }
        router.push(`/exam/${examId}?attemptId=${attemptId}&view=result`);
        router.refresh();
      } catch {
        toast.error("নেটওয়ার্ক সমস্যা! আপনার উত্তর লোকালি সেভ আছে, আবার চেষ্টা করুন।");
        setSubmitting(false);
      }
    },
    [answers, attemptId, examId, router, storageKey, submitting]
  );

  // Countdown tick
  useEffect(() => {
    const timer = setInterval(() => {
      const serverNow = Date.now() + clockOffsetRef.current;
      const end = new Date(expiresAtIso).getTime();
      const secs = Math.max(0, Math.floor((end - serverNow) / 1000));
      setRemainingSec(secs);
      if (secs <= 0) {
        clearInterval(timer);
        submitFinal(true);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAtIso, submitFinal]);

  // Save draft locally immediately + sync to server periodically
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      // ignore
    }
  }, [answers, storageKey]);

  useEffect(() => {
    const syncTimer = setInterval(() => {
      if (navigator.onLine && Object.keys(answers).length > 0) {
        fetch(`/api/exams/attempts/${attemptId}/draft`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        }).catch(() => {});
      }
    }, 12000);
    return () => clearInterval(syncTimer);
  }, [answers, attemptId]);

  const answeredCount = useMemo(
    () => questions.filter((q) => Boolean(answers[q.id])).length,
    [questions, answers]
  );
  const unansweredCount = questions.length - answeredCount;

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const secs = String(remainingSec % 60).padStart(2, "0");

  const handleSelect = (qId: string, optKey: "A" | "B" | "C" | "D") => {
    setAnswers((prev) => ({ ...prev, [qId]: optKey }));
  };

  const toggleFlag = (qId: string) => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const renderQuestionCard = (q: RunnerQuestion, index: number) => {
    const picked = answers[q.id];
    const isFlagged = flagged.has(q.id);
    return (
      <div
        key={q.id}
        id={`q-${index + 1}`}
        className="rounded-2xl border border-sky-100 bg-white p-4 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#0F3D6E] text-white text-xs font-bold">
              প্রশ্ন {index + 1}
            </span>
            {q.tag && (
              <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0284C7] border border-sky-100 text-xs font-bold">
                {q.tag}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => toggleFlag(q.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
              isFlagged
                ? "bg-amber-50 border-amber-300 text-amber-700"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-amber-50"
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            পরে দেখব
          </button>
        </div>

        <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line">
          {q.question_text}
        </p>

        {q.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={q.image_url}
            alt={`Question ${index + 1}`}
            className="max-h-64 rounded-xl border border-slate-200 object-contain"
          />
        )}

        <div className="grid grid-cols-1 gap-2.5">
          {q.options.map((opt) => {
            const active = picked === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleSelect(q.id, opt.key)}
                className={`w-full min-h-[48px] flex items-center gap-3 px-4 py-3 rounded-xl border text-left text-sm sm:text-base font-medium transition-all ${
                  active
                    ? "bg-[#38B6FF]/15 border-[#38B6FF] text-[#0F3D6E] ring-2 ring-[#38B6FF]/30"
                    : "bg-slate-50/70 border-slate-200 text-slate-800 hover:border-[#38B6FF] hover:bg-sky-50/50"
                }`}
              >
                <span
                  className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    active
                      ? "bg-[#38B6FF] text-white"
                      : "bg-white border border-slate-300 text-[#0F3D6E]"
                  }`}
                >
                  {BN_LABELS[opt.key]}
                </span>
                <span className="flex-1">{opt.text}</span>
                {active && (
                  <CheckCircle2 className="h-5 w-5 text-[#0284C7] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Sticky Top Timer & Status Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {isOfficialLive ? (
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-bold">
                  ● লাইভ এক্সাম
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-sky-100 text-[#0284C7] text-[11px] font-bold">
                  প্র্যাকটিস মোড
                </span>
              )}
              <span className="text-xs font-bold text-slate-600">
                উত্তর দেওয়া হয়েছে: {answeredCount}/{questions.length}
              </span>
            </div>
            <h1 className="font-bold text-[#0F3D6E] text-sm sm:text-base truncate">
              {examTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-sm border ${
                remainingSec <= 60
                  ? "bg-red-50 border-red-300 text-red-700 animate-pulse"
                  : remainingSec <= 180
                  ? "bg-amber-50 border-amber-300 text-amber-700"
                  : "bg-sky-50 border-sky-200 text-[#0F3D6E]"
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>
                {mins}:{secs}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                setViewMode((m) => (m === "all" ? "single" : "all"))
              }
              title="ভিউ পরিবর্তন"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-sky-50 text-xs font-bold text-slate-700"
            >
              {viewMode === "all" ? (
                <>
                  <List className="h-4 w-4" />
                  <span className="hidden sm:inline">১টি করে</span>
                </>
              ) : (
                <>
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">সব একসাথে</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className="px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50 text-[#0F3D6E] text-xs font-bold"
            >
              প্রশ্ন গ্রিড
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Question Grid Palette */}
      {showGrid && (
        <div className="max-w-5xl mx-auto px-4 pt-4">
          <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-[#0F3D6E]">
                যেকোনো প্রশ্নে যেতে নম্বরে ট্যাপ করুন:
              </p>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#38B6FF]" /> উত্তরিত
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" /> পরে দেখব
                </span>
              </div>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-2">
              {questions.map((q, idx) => {
                const isAns = Boolean(answers[q.id]);
                const isFlag = flagged.has(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      if (viewMode === "single") {
                        setCurrentIdx(idx);
                      } else {
                        document
                          .getElementById(`q-${idx + 1}`)
                          ?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }
                      setShowGrid(false);
                    }}
                    className={`h-9 rounded-lg text-xs font-bold border transition-colors ${
                      isFlag
                        ? "bg-amber-400 text-white border-amber-500"
                        : isAns
                        ? "bg-[#38B6FF] text-white border-[#0284C7]"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-[#38B6FF]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Questions Area */}
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {viewMode === "all" ? (
          questions.map((q, idx) => renderQuestionCard(q, idx))
        ) : (
          <div className="space-y-4">
            {questions[currentIdx] &&
              renderQuestionCard(questions[currentIdx], currentIdx)}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white border border-slate-200 font-bold text-sm text-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                আগের প্রশ্ন
              </button>
              <span className="text-sm font-bold text-[#0F3D6E]">
                {currentIdx + 1} / {questions.length}
              </span>
              <button
                type="button"
                disabled={currentIdx >= questions.length - 1}
                onClick={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-sm disabled:opacity-40"
              >
                পরের প্রশ্ন
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Fixed Bottom Submit Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-sky-100 p-3 shadow-[0_-4px_20px_rgba(15,61,110,0.08)]">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            উত্তর: <strong className="text-[#0F3D6E]">{answeredCount}</strong> /{" "}
            {questions.length}
          </p>
          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F3D6E] hover:bg-[#0284C7] text-white font-bold text-sm sm:text-base shadow-md transition-colors disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "সাবমিট হচ্ছে..." : "পরীক্ষা সাবমিট করুন"}
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-sky-100">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[#0F3D6E]">
                  সাবমিট নিশ্চিত করুন
                </h3>
                <p className="text-sm text-slate-600">
                  {unansweredCount > 0
                    ? `${unansweredCount}টি প্রশ্ন বাকি আছে, আপনি কি সাবমিট করতে চান?`
                    : "সবগুলো প্রশ্নের উত্তর দেওয়া হয়েছে! সাবমিট করবেন?"}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-sm text-slate-700"
              >
                ফিরে যান
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setConfirmOpen(false);
                  submitFinal(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm"
              >
                হ্যাঁ, সাবমিট করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
