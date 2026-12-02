"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Sparkles, XCircle } from "lucide-react";

const DEMO_QUESTIONS = [
  {
    q: 'কোষের কোন অঙ্গাণুকে "পাওয়ার হাউস" বলা হয়?',
    options: ["রাইবোজোম", "মাইটোকন্ড্রিয়া", "গলগি বডি", "লাইসোজোম"],
    correct: 1,
    tag: "★ JU D ইউনিট",
  },
  {
    q: "ফ্লুইড মোজাইক মডেল কোন বিজ্ঞানীদ্বয় প্রস্তাব করেন?",
    options: [
      "রবার্ট হুক ও ব্রাউন",
      "সিঙ্গার ও নিকলসন",
      "ওয়াটসন ও ক্রিক",
      "ড্যানিয়েলি ও ড্যাভসন",
    ],
    correct: 1,
    tag: "★ বিগত সাল",
  },
  {
    q: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় কত সালে প্রতিষ্ঠিত হয়?",
    options: ["১৯৬৫", "১৯৭০", "১৯৭১", "১৯৭৩"],
    correct: 1,
    tag: "★ GK",
  },
];

const BN_LABELS = ["ক", "খ", "গ", "ঘ"];

export function HeroDemoWidget() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const current = DEMO_QUESTIONS[idx];

  const handleSelect = (optIdx: number) => {
    setSelected(optIdx);
  };

  const nextQuestion = () => {
    setSelected(null);
    setIdx((prev) => (prev + 1) % DEMO_QUESTIONS.length);
  };

  return (
    <div className="bg-white text-slate-900 rounded-3xl shadow-2xl border border-white/40 overflow-hidden max-w-md w-full mx-auto">
      <div className="bg-[#0A2540] text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 text-xs font-semibold text-sky-200">
            RemEdu · লাইভ এক্সাম ডেমো
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#38B6FF]/20 text-[#38B6FF] text-xs font-bold">
          <Clock className="h-3.5 w-3.5" />
          ১৯:৪৫
        </span>
      </div>

      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="px-2.5 py-1 rounded-full bg-sky-50 text-[#0284C7] font-bold border border-sky-100">
            {current.tag}
          </span>
          <span className="text-slate-500 font-semibold">
            প্রশ্ন {idx + 1} / {DEMO_QUESTIONS.length}
          </span>
        </div>

        <p className="font-bold text-slate-900 text-base leading-snug">
          {current.q}
        </p>

        <div className="space-y-2">
          {current.options.map((opt, i) => {
            const isPicked = selected === i;
            const isCorrect = i === current.correct;
            let style =
              "border-slate-200 bg-slate-50/60 hover:border-[#38B6FF] hover:bg-sky-50";

            if (selected !== null) {
              if (isCorrect) {
                style = "border-emerald-500 bg-emerald-50 text-emerald-900";
              } else if (isPicked && !isCorrect) {
                style = "border-red-500 bg-red-50 text-red-900";
              }
            }

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelect(i)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-sm font-medium transition-all ${style}`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="h-6 w-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-[#0F3D6E]">
                    {BN_LABELS[i]}
                  </span>
                  <span>{opt}</span>
                </span>
                {selected !== null && isCorrect && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                )}
                {selected !== null && isPicked && !isCorrect && (
                  <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={nextQuestion}
            className="px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0284C7] font-bold text-xs transition-colors"
          >
            পরবর্তী ডেমো প্রশ্ন →
          </button>
          <Link
            href="/free-exams"
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-xs shadow-sm transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            ফ্রি মডেল টেস্ট দিন
          </Link>
        </div>
      </div>
    </div>
  );
}
