"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import type { ExcelParseResult, ParsedExamQuestion } from "@/lib/excel-exam";

interface ExamRow {
  id: string;
  title: string;
  course_id: string | null;
  is_free_exam: boolean;
  duration_minutes: number;
  live_start_at: string | null;
  live_end_at: string | null;
  is_published: boolean;
}
interface QuestionRow {
  id: string;
  exam_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  explanation: string | null;
  tag: string | null;
}
interface Props {
  courses: { id: string; title: string }[];
  units: { id: number; name: string }[];
  exams: ExamRow[];
  questionsByExam: Record<string, QuestionRow[]>;
}

export function AdminExamsClient({
  courses,
  units,
  exams,
  questionsByExam,
}: Props) {
  const router = useRouter();

  // Excel upload + preview state
  const [parseResult, setParseResult] = useState<ExcelParseResult | null>(null);
  const [parsing, setParsing] = useState(false);

  // New Exam settings state
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [unitId, setUnitId] = useState<string>(units[0]?.id ? String(units[0].id) : "");
  const [isFreeExam, setIsFreeExam] = useState(true);
  const [liveStart, setLiveStart] = useState("");
  const [liveEnd, setLiveEnd] = useState("");
  const [duration, setDuration] = useState("20");
  const [marksPerQ, setMarksPerQ] = useState("1");
  const [negEnabled, setNegEnabled] = useState(true);
  const [negValue, setNegValue] = useState("0.25");
  const [shuffleQ, setShuffleQ] = useState(false);
  const [shuffleOpt, setShuffleOpt] = useState(false);
  const [resultPolicy, setResultPolicy] = useState("IMMEDIATE_AFTER_END");
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);

  // Question inline editor state
  const [expandedExamId, setExpandedExamId] = useState<string | null>(null);
  const [editingQ, setEditingQ] = useState<QuestionRow | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/exams/parse-excel", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Excel পড়া যায়নি।");
      } else {
        setParseResult(data);
        toast.success(`${data.validQuestions.length}টি সঠিক প্রশ্ন পাওয়া গেছে!`);
      }
    } catch {
      toast.error("ফাইল প্রসেস করা যায়নি।");
    } finally {
      setParsing(false);
    }
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parseResult || parseResult.validQuestions.length === 0) {
      toast.error("আগে সঠিক প্রশ্নসহ Excel ফাইল আপলোড করুন।");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          course_id: isFreeExam ? null : courseId || null,
          unit_id: unitId ? Number(unitId) : null,
          is_free_exam: isFreeExam,
          live_start_at: liveStart || null,
          live_end_at: liveEnd || null,
          duration_minutes: Number(duration || 20),
          marks_per_question: Number(marksPerQ || 1),
          negative_marking_enabled: negEnabled,
          negative_mark_value: Number(negValue || 0.25),
          shuffle_questions: shuffleQ,
          shuffle_options: shuffleOpt,
          result_policy: resultPolicy,
          instructions,
          is_published: true,
          questions: parseResult.validQuestions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "এক্সাম সেভ করা যায়নি।");
      } else {
        toast.success(`এক্সাম এবং ${data.questionCount}টি প্রশ্ন সেভ হয়েছে!`);
        setTitle("");
        setInstructions("");
        setParseResult(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const duplicateExam = async (examId: string) => {
    const res = await fetch("/api/admin/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ duplicateFromId: examId }),
    });
    if (res.ok) {
      toast.success("এক্সাম ডুপ্লিকেট হয়েছে (খসড়া হিসেবে)!");
      router.refresh();
    }
  };

  const togglePublish = async (ex: ExamRow) => {
    await fetch("/api/admin/exams", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: ex.id, is_published: !ex.is_published }),
    });
    router.refresh();
  };

  const saveQuestionEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQ) return;
    const res = await fetch(`/api/admin/questions/${editingQ.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingQ),
    });
    if (res.ok) {
      toast.success("প্রশ্ন আপডেট হয়েছে!");
      setEditingQ(null);
      router.refresh();
    } else {
      toast.error("আপডেট ব্যর্থ হয়েছে।");
    }
  };

  return (
    <div className="space-y-8">
      {/* Excel Upload & Exam Creator */}
      <form
        onSubmit={handleSaveExam}
        className="rounded-3xl bg-white border border-sky-100 p-5 sm:p-6 space-y-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F3D6E] inline-flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-[#38B6FF]" />
              ১. Excel (.xlsx) থেকে নতুন এক্সাম তৈরি
            </h2>
            <p className="text-xs text-slate-500">
              কলাম A: প্রশ্ন, B–E: অপশন ক–ঘ, F: সঠিক উত্তর (A-D/ক-ঘ/1-4), G:
              ব্যাখ্যা (ঐচ্ছিক), H: ট্যাগ (ঐচ্ছিক)
            </p>
          </div>
          <a
            href="/api/admin/exams/template"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0F3D6E] border border-sky-200 font-bold text-xs"
          >
            <Download className="h-4 w-4 text-[#0284C7]" />
            স্যাম্পল টেমপ্লেট (.xlsx)
          </a>
        </div>

        <label className="block rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/50 hover:bg-sky-50 p-6 text-center cursor-pointer transition-colors">
          <input
            type="file"
            accept=".xlsx"
            onChange={handleFileUpload}
            className="hidden"
          />
          <p className="font-bold text-sm text-[#0F3D6E]">
            {parsing
              ? "Excel ফাইল পড়া হচ্ছে..."
              : "এখানে ক্লিক করে .xlsx ফাইল নির্বাচন করুন"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            বাংলা ইউনিকোড সম্পূর্ণ সাপোর্টেড
          </p>
        </label>

        {parseResult && (
          <div className="rounded-2xl border border-sky-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-4 text-sm font-bold">
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                সঠিক প্রশ্ন: {parseResult.validQuestions.length}টি
              </span>
              {parseResult.errors.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  ত্রুটিপূর্ণ সারি: {parseResult.errors.length}টি
                </span>
              )}
            </div>

            {parseResult.errors.length > 0 && (
              <ul className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 space-y-1 max-h-40 overflow-y-auto">
                {parseResult.errors.map((err, i) => (
                  <li key={i}>
                    সারি {err.row}: {err.reason}
                  </li>
                ))}
              </ul>
            )}

            {parseResult.validQuestions.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-2">
                {parseResult.validQuestions.slice(0, 5).map(
                  (q: ParsedExamQuestion, idx: number) => (
                    <div
                      key={idx}
                      className="bg-white rounded-xl border border-slate-200 p-3 text-xs"
                    >
                      <p className="font-bold text-slate-900">
                        {idx + 1}. {q.question_text}
                      </p>
                      <p className="text-emerald-700 mt-1">
                        সঠিক উত্তর: {q.correct_option}
                        {q.tag ? ` · ট্যাগ: ${q.tag}` : ""}
                      </p>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        )}

        {/* Exam Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-[#0F3D6E]">
              এক্সামের নাম *
            </label>
            <input
              required
              placeholder="যেমন: জীববিজ্ঞান — কোষ ও কোষের গঠন"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F3D6E]">ইউনিট</label>
            <select
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F3D6E]">ধরণ</label>
            <select
              value={isFreeExam ? "free" : "course"}
              onChange={(e) => setIsFreeExam(e.target.value === "free")}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              <option value="free">ফ্রি এক্সাম সেকশন</option>
              <option value="course">নির্দিষ্ট কোর্সের এক্সাম</option>
            </select>
          </div>

          {!isFreeExam && (
            <div>
              <label className="text-xs font-bold text-[#0F3D6E]">
                কোর্স নির্বাচন
              </label>
              <select
                required={!isFreeExam}
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                <option value="">কোর্স বাছাই করুন</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-[#0F3D6E]">
              সময়সীমা (মিনিট)
            </label>
            <input
              type="number"
              min={1}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F3D6E]">
              লাইভ শুরু (ঐচ্ছিক — ফাঁকা রাখলে প্র্যাকটিস)
            </label>
            <input
              type="datetime-local"
              value={liveStart}
              onChange={(e) => setLiveStart(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F3D6E]">
              লাইভ শেষ সময়
            </label>
            <input
              type="datetime-local"
              value={liveEnd}
              onChange={(e) => setLiveEnd(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold text-[#0F3D6E]">
                প্রশ্ন নম্বর
              </label>
              <input
                type="number"
                step="0.25"
                value={marksPerQ}
                onChange={(e) => setMarksPerQ(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0F3D6E]">
                নেগেটিভ মার্ক
              </label>
              <input
                type="number"
                step="0.05"
                disabled={!negEnabled}
                value={negValue}
                onChange={(e) => setNegValue(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F3D6E]">
              সমাধান প্রকাশের সময়
            </label>
            <select
              value={resultPolicy}
              onChange={(e) => setResultPolicy(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              <option value="IMMEDIATE_AFTER_END">লাইভ শেষ হওয়ার পরে</option>
              <option value="IMMEDIATE_ON_SUBMIT">সাবমিটের সাথে সাথে</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-4 text-xs font-bold text-slate-700">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={negEnabled}
                onChange={(e) => setNegEnabled(e.target.checked)}
              />
              নেগেটিভ মার্কিং চালু
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={shuffleQ}
                onChange={(e) => setShuffleQ(e.target.checked)}
              />
              প্রশ্ন শাফল
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={shuffleOpt}
                onChange={(e) => setShuffleOpt(e.target.checked)}
              />
              অপশন শাফল
            </label>
          </div>

          <div className="sm:col-span-3">
            <textarea
              rows={2}
              placeholder="পরীক্ষার নির্দেশনা ও সিলেবাস (এক্সামের আগে স্টুডেন্ট দেখবে)"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || !parseResult?.validQuestions.length}
          className="px-6 py-3 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm shadow-sm disabled:opacity-50"
        >
          {saving ? "সেভ হচ্ছে..." : "কনফার্ম ও পাবলিশ করুন"}
        </button>
      </form>

      {/* Existing Exams List */}
      <div className="rounded-3xl bg-white border border-sky-100 p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0F3D6E]">
          বিদ্যমান এক্সামসমূহ ({exams.length})
        </h2>
        <div className="space-y-3">
          {exams.map((ex) => {
            const qList = questionsByExam[ex.id] || [];
            const isExpanded = expandedExamId === ex.id;

            return (
              <div
                key={ex.id}
                className="rounded-2xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          ex.is_published
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {ex.is_published ? "প্রকাশিত" : "খসড়া"}
                      </span>
                      <span className="text-xs text-slate-500">
                        {qList.length}টি প্রশ্ন · {ex.duration_minutes} মি.
                      </span>
                    </div>
                    <h3 className="font-bold text-[#0F3D6E] text-base mt-1">
                      {ex.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/results/${ex.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 text-[#0284C7] text-xs font-bold"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      রেজাল্ট / এক্সপোর্ট
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedExamId(isExpanded ? null : ex.id)
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      প্রশ্ন এডিট
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateExam(ex.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      ডুপ্লিকেট
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(ex)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                    >
                      {ex.is_published ? "হাইড" : "পাবলিশ"}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    {qList.map((q, idx) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl p-3 text-xs"
                      >
                        <span className="truncate font-semibold">
                          {idx + 1}. {q.question_text} (উত্তর: {q.correct_option})
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingQ(q)}
                          className="shrink-0 px-2.5 py-1 rounded bg-white border border-slate-200 font-bold text-[#0284C7]"
                        >
                          এডিট
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Single Question Editor Modal */}
      {editingQ && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveQuestionEdit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">প্রশ্ন এডিট</h3>
            <textarea
              rows={2}
              required
              value={editingQ.question_text}
              onChange={(e) =>
                setEditingQ({ ...editingQ, question_text: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={editingQ.option_a}
                onChange={(e) =>
                  setEditingQ({ ...editingQ, option_a: e.target.value })
                }
                placeholder="অপশন ক"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                required
                value={editingQ.option_b}
                onChange={(e) =>
                  setEditingQ({ ...editingQ, option_b: e.target.value })
                }
                placeholder="অপশন খ"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                required
                value={editingQ.option_c}
                onChange={(e) =>
                  setEditingQ({ ...editingQ, option_c: e.target.value })
                }
                placeholder="অপশন গ"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                required
                value={editingQ.option_d}
                onChange={(e) =>
                  setEditingQ({ ...editingQ, option_d: e.target.value })
                }
                placeholder="অপশন ঘ"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={editingQ.correct_option}
                onChange={(e) =>
                  setEditingQ({ ...editingQ, correct_option: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="A">সঠিক: ক (A)</option>
                <option value="B">সঠিক: খ (B)</option>
                <option value="C">সঠিক: গ (C)</option>
                <option value="D">সঠিক: ঘ (D)</option>
              </select>
              <input
                value={editingQ.tag || ""}
                onChange={(e) =>
                  setEditingQ({ ...editingQ, tag: e.target.value })
                }
                placeholder="ট্যাগ (★ JU D)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={editingQ.explanation || ""}
              onChange={(e) =>
                setEditingQ({ ...editingQ, explanation: e.target.value })
              }
              placeholder="ব্যাখ্যা"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingQ(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
