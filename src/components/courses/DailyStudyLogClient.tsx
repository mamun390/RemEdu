"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpenCheck, Calendar, Lock, Send } from "lucide-react";
import { toast } from "sonner";
import type { SubjectData } from "@/components/courses/CourseCurriculumClient";

export interface StudyLogEntry {
  id: string;
  subject_name: string | null;
  chapter_name: string | null;
  topic_name: string;
  summary_paragraph: string;
  study_date: string;
}

interface Props {
  courseSlug: string;
  subjects: SubjectData[];
  initialLogs: StudyLogEntry[];
  isLoggedIn: boolean;
  hasAccess: boolean;
}

export function DailyStudyLogClient({
  courseSlug,
  subjects,
  initialLogs,
  isLoggedIn,
  hasAccess,
}: Props) {
  const [logs, setLogs] = useState<StudyLogEntry[]>(initialLogs);
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? "");
  const activeSubject = subjects.find((s) => s.id === subjectId);
  const chapters = activeSubject?.chapters ?? [];

  const [chapterId, setChapterId] = useState<string>(chapters[0]?.id ?? "");
  const activeChapter = chapters.find((ch) => ch.id === chapterId) ?? chapters[0];
  const topicSuggestions = (activeChapter?.classes ?? []).map((c) => c.title);

  const [topicName, setTopicName] = useState("");
  const [summaryParagraph, setSummaryParagraph] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubjectChange = (newSubjId: string) => {
    setSubjectId(newSubjId);
    const nextSubj = subjects.find((s) => s.id === newSubjId);
    setChapterId(nextSubj?.chapters[0]?.id ?? "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicName.trim() || !summaryParagraph.trim()) {
      toast.error("টপিক এবং আজকের পড়াশোনার বিবরণ লিখুন।");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/courses/${courseSlug}/study-logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: subjectId || null,
          chapterId: activeChapter?.id || null,
          topicName: topicName.trim(),
          summaryParagraph: summaryParagraph.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "সাবমিট করা যায়নি।");
      } else {
        toast.success("আজকের পড়াশোনা সফলভাবে সাবমিট হয়েছে!");
        setLogs((prev) => [
          {
            id: data.log.id,
            subject_name: activeSubject?.name ?? null,
            chapter_name: activeChapter?.name ?? null,
            topic_name: data.log.topic_name,
            summary_paragraph: data.log.summary_paragraph,
            study_date: data.log.study_date,
          },
          ...prev,
        ]);
        setTopicName("");
        setSummaryParagraph("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-sky-50/40 p-5 sm:p-7 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38B6FF]/15 text-[#0284C7] text-xs font-bold">
            <BookOpenCheck className="h-3.5 w-3.5" />
            ডেইলি স্টাডি ট্র্যাকার
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D6E]">
            আজকে তুমি কি কি পড়েছো? সাবমিট করো।
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            সাবজেক্ট, অধ্যায় ও টপিক সিলেক্ট করে আজকের পড়াশোনার সারসংক্ষেপ লিখে রাখো।
          </p>
        </div>
      </div>

      {!isLoggedIn ? (
        <div className="rounded-2xl bg-white border border-sky-100 p-5 text-center space-y-3">
          <p className="text-sm font-bold text-[#0F3D6E]">
            তোমার প্রতিদিনের পড়াশোনা সাবমিট করতে লগইন করো
          </p>
          <Link
            href={`/login?redirect=/courses/${courseSlug}`}
            className="inline-block px-5 py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-sm"
          >
            লগইন করুন
          </Link>
        </div>
      ) : !hasAccess ? (
        <div className="rounded-2xl bg-white border border-amber-200 p-5 flex items-center justify-center gap-2 text-sm font-bold text-amber-800">
          <Lock className="h-4 w-4" />
          এই কোর্সে এনরোল করা শিক্ষার্থীরাই ডেইলি স্টাডি আপডেট সাবমিট করতে পারবেন।
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0F3D6E]">সাবজেক্ট</label>
              <select
                value={subjectId}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F3D6E]">অধ্যায়</label>
              <select
                value={activeChapter?.id ?? ""}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {chapters.length === 0 ? (
                  <option value="">সাধারণ</option>
                ) : (
                  chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F3D6E]">টপিক *</label>
              <input
                required
                list={`topics-${courseSlug}`}
                placeholder="যেমন: মাইটোকন্ড্রিয়া ও কোষ প্রাচীর"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              />
              {topicSuggestions.length > 0 && (
                <datalist id={`topics-${courseSlug}`}>
                  {topicSuggestions.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F3D6E]">
              আজকের পড়াশোনার বিবরণ (Paragraph) *
            </label>
            <textarea
              required
              rows={3}
              placeholder="আজ কোন টপিক কতটুকু পড়লে, কী কী নোট করলে বা কোন বিষয়ে কনফিউশন আছে তা লিখো..."
              value={summaryParagraph}
              onChange={(e) => setSummaryParagraph(e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F3D6E] hover:bg-[#0284C7] text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "সাবমিট হচ্ছে..." : "আজকের পড়া সাবমিট করো"}
          </button>
        </form>
      )}

      {/* Recent Submitted Study Logs */}
      {logs.length > 0 && (
        <div className="pt-3 border-t border-sky-100 space-y-2.5">
          <h3 className="text-sm font-bold text-[#0F3D6E]">
            তোমার সাম্প্রতিক পড়াশোনা ({logs.length})
          </h3>
          <div className="space-y-2.5">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-2xl bg-white border border-sky-100 p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {log.subject_name && (
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0F3D6E] font-bold">
                        {log.subject_name}
                      </span>
                    )}
                    {log.chapter_name && (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                        {log.chapter_name}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                      {log.topic_name}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-slate-400 font-semibold">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(log.study_date).toLocaleDateString("bn-BD")}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {log.summary_paragraph}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
