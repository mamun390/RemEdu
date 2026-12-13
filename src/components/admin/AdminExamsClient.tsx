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
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { ExcelParseResult, ParsedExamQuestion } from "@/lib/excel-exam";

interface ExamRow {
  id: string;
  title: string;
  instructions: string | null;
  course_id: string | null;
  unit_id: number | null;
  is_free_exam: boolean;
  duration_minutes: number;
  marks_per_question: number;
  negative_marking_enabled: boolean;
  negative_mark_value: number;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  result_policy: string;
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
  examCourseMap: Record<string, string[]>;
}

function toggleCourseSelection(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((c) => c !== id) : [...list, id];
}

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

function localInputToIso(val: string): string | null {
  if (!val || !val.trim()) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function formatScheduleLabel(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function AdminExamsClient({
  courses,
  units,
  exams,
  questionsByExam,
  examCourseMap,
}: Props) {
  const router = useRouter();
  const courseTitleMap = new Map(courses.map((c) => [c.id, c.title]));

  // Excel upload + preview state
  const [parseResult, setParseResult] = useState<ExcelParseResult | null>(null);
  const [parsing, setParsing] = useState(false);

  // New Exam settings state
  const [title, setTitle] = useState("");
  const [courseIds, setCourseIds] = useState<string[]>([]);
  const [unitId, setUnitId] = useState<string>(
    units[0]?.id ? String(units[0].id) : ""
  );
  const [isFreeExam, setIsFreeExam] = useState(true);
  const [liveStart, setLiveStart] = useState("");
  const [liveEnd, setLiveEnd] = useState("");
  const [duration, setDuration] = useState("20");
  const [marksPerQ, setMarksPerQ] = useState("1.125");
  const [negEnabled, setNegEnabled] = useState(true);
  const [negValue, setNegValue] = useState("0.20");
  const [shuffleQ, setShuffleQ] = useState(false);
  const [shuffleOpt, setShuffleOpt] = useState(false);
  const [resultPolicy, setResultPolicy] = useState("IMMEDIATE_AFTER_END");
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);

  // Question & Exam editing state
  const [expandedExamId, setExpandedExamId] = useState<string | null>(null);
  const [editingQ, setEditingQ] = useState<QuestionRow | null>(null);
  const [addingQExamId, setAddingQExamId] = useState<string | null>(null);
  const [newQ, setNewQ] = useState({
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "A",
    explanation: "",
    tag: "",
  });

  const [editingExam, setEditingExam] = useState<{
    id: string;
    title: string;
    instructions: string;
    course_ids: string[];
    unit_id: string;
    is_free_exam: boolean;
    duration_minutes: string;
    marks_per_question: string;
    negative_marking_enabled: boolean;
    negative_mark_value: string;
    shuffle_questions: boolean;
    shuffle_options: boolean;
    result_policy: string;
    live_start_at: string;
    live_end_at: string;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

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
    if (!isFreeExam && courseIds.length === 0) {
      toast.error("কোর্স এক্সামের জন্য কমপক্ষে ১টি কোর্স নির্বাচন করুন।");
      return;
    }
    const startIso = localInputToIso(liveStart);
    const endIso = localInputToIso(liveEnd);
    if (
      startIso &&
      endIso &&
      new Date(endIso).getTime() <= new Date(startIso).getTime()
    ) {
      toast.error("লাইভ শেষের সময় শুরুর সময়ের পরে হতে হবে।");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          course_ids: isFreeExam ? [] : courseIds,
          unit_id: unitId ? Number(unitId) : null,
          is_free_exam: isFreeExam,
          live_start_at: startIso,
          live_end_at: endIso,
          duration_minutes: Number(duration || 20),
          marks_per_question: marksPerQ === "" ? 1.125 : Number(marksPerQ),
          negative_marking_enabled: negEnabled,
          negative_mark_value: negValue === "" ? 0.2 : Number(negValue),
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
        setCourseIds([]);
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

  const deleteExam = async (ex: ExamRow) => {
    if (
      !window.confirm(
        `আপনি কি "${ex.title}" এক্সাম এবং এর সব প্রশ্ন ও রেজাল্ট মুছে ফেলতে চান?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/exams?id=${ex.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("এক্সাম ডিলিট হয়েছে!");
      router.refresh();
    } else {
      toast.error("ডিলিট করা যায়নি।");
    }
  };

  const saveExamEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam) return;
    if (!editingExam.is_free_exam && editingExam.course_ids.length === 0) {
      toast.error("কোর্স এক্সামের জন্য কমপক্ষে ১টি কোর্স নির্বাচন করুন।");
      return;
    }
    const startIso = localInputToIso(editingExam.live_start_at);
    const endIso = localInputToIso(editingExam.live_end_at);
    if (
      startIso &&
      endIso &&
      new Date(endIso).getTime() <= new Date(startIso).getTime()
    ) {
      toast.error("লাইভ শেষের সময় শুরুর সময়ের পরে হতে হবে।");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch("/api/admin/exams", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingExam.id,
          title: editingExam.title,
          instructions: editingExam.instructions,
          is_free_exam: editingExam.is_free_exam,
          course_ids: editingExam.is_free_exam ? [] : editingExam.course_ids,
          unit_id: editingExam.unit_id ? Number(editingExam.unit_id) : null,
          duration_minutes: Number(editingExam.duration_minutes || 20),
          marks_per_question:
            editingExam.marks_per_question === ""
              ? 1.125
              : Number(editingExam.marks_per_question),
          negative_marking_enabled: editingExam.negative_marking_enabled,
          negative_mark_value:
            editingExam.negative_mark_value === ""
              ? 0.2
              : Number(editingExam.negative_mark_value),
          shuffle_questions: editingExam.shuffle_questions,
          shuffle_options: editingExam.shuffle_options,
          result_policy: editingExam.result_policy,
          live_start_at: startIso,
          live_end_at: endIso,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success("এক্সাম সেটিংস ও সময় আপডেট হয়েছে!");
        setEditingExam(null);
        router.refresh();
      } else {
        toast.error(data.error || "আপডেট ব্যর্থ হয়েছে।");
        if (res.status === 404) {
          setEditingExam(null);
          router.refresh();
        }
      }
    } finally {
      setSavingEdit(false);
    }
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

  const deleteQuestion = async (qId: string) => {
    if (!window.confirm("এই প্রশ্নটি ডিলিট করতে চান?")) return;
    const res = await fetch(`/api/admin/questions/${qId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("প্রশ্ন ডিলিট হয়েছে!");
      router.refresh();
    }
  };

  const addQuestionToExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingQExamId) return;
    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ exam_id: addingQExamId, ...newQ }),
    });
    if (res.ok) {
      toast.success("নতুন প্রশ্ন যোগ হয়েছে!");
      setAddingQExamId(null);
      setNewQ({
        question_text: "",
        option_a: "",
        option_b: "",
        option_c: "",
        option_d: "",
        correct_option: "A",
        explanation: "",
        tag: "",
      });
      router.refresh();
    } else {
      toast.error("প্রশ্ন যোগ করা যায়নি।");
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
            <div className="sm:col-span-2 lg:col-span-3">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-[#0F3D6E]">
                  কোর্স নির্বাচন (চেকবক্সে একাধিক কোর্স সিলেক্ট করা যাবে) *
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setCourseIds(
                      courseIds.length === courses.length
                        ? []
                        : courses.map((c) => c.id)
                    )
                  }
                  className="text-[11px] font-bold text-[#0284C7] hover:underline"
                >
                  {courseIds.length === courses.length
                    ? "সব আনচেক করুন"
                    : "সবগুলো সিলেক্ট করুন"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-sky-50/40 p-3 max-h-40 overflow-y-auto">
                {courses.map((c) => {
                  const checked = courseIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        checked
                          ? "bg-white border-[#38B6FF] text-[#0F3D6E]"
                          : "bg-white/70 border-slate-200 text-slate-600 hover:bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCourseIds((prev) => toggleCourseSelection(prev, c.id))
                        }
                      />
                      <span className="truncate">{c.title}</span>
                    </label>
                  );
                })}
              </div>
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
                প্রতি প্রশ্নের মান (যেমন: 1 বা 1.125)
              </label>
              <input
                type="number"
                step="any"
                min="0.001"
                value={marksPerQ}
                onChange={(e) => setMarksPerQ(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0F3D6E]">
                নেগেটিভ মার্ক (যেমন: 0.25 বা 0.125)
              </label>
              <input
                type="number"
                step="any"
                min="0"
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

      {/* Existing & Previous Exams List (Full Edit + Delete + Question CRUD) */}
      <div className="rounded-3xl bg-white border border-sky-100 p-5 sm:p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0F3D6E]">
          সকল এক্সাম (বর্তমান ও পূর্ববর্তী এক্সাম — {exams.length}টি)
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          ex.is_published
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {ex.is_published ? "প্রকাশিত" : "খসড়া"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 text-[#0284C7] text-[11px] font-bold">
                        {ex.is_free_exam ? "ফ্রি এক্সাম" : "কোর্স এক্সাম"}
                      </span>
                      <span className="text-xs text-slate-500">
                        {qList.length}টি প্রশ্ন · {ex.duration_minutes} মি. · {Number(ex.marks_per_question)} মার্ক/প্রশ্ন
                      </span>
                    </div>
                    <h3 className="font-bold text-[#0F3D6E] text-base mt-1">
                      {ex.title}
                    </h3>
                    {!ex.is_free_exam && (examCourseMap[ex.id]?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(examCourseMap[ex.id] ?? []).map((cid) => (
                          <span
                            key={cid}
                            className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-[10px] font-semibold text-[#0F3D6E]"
                          >
                            {courseTitleMap.get(cid) || "কোর্স"}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {ex.live_start_at || ex.live_end_at
                        ? `শিডিউল (BDT): ${
                            ex.live_start_at ? formatScheduleLabel(ex.live_start_at) : "—"
                          } → ${
                            ex.live_end_at ? formatScheduleLabel(ex.live_end_at) : "—"
                          }`
                        : "প্র্যাকটিস মোড (নির্ধারিত লাইভ সময় নেই)"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/admin/results/${ex.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 text-[#0284C7] text-xs font-bold"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      রেজাল্ট / এক্সপোর্ট
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingExam({
                          id: ex.id,
                          title: ex.title,
                          instructions: ex.instructions || "",
                          course_ids:
                            examCourseMap[ex.id] ??
                            (ex.course_id ? [ex.course_id] : []),
                          unit_id: ex.unit_id ? String(ex.unit_id) : "",
                          is_free_exam: ex.is_free_exam,
                          duration_minutes: String(ex.duration_minutes),
                          marks_per_question: String(ex.marks_per_question),
                          negative_marking_enabled: ex.negative_marking_enabled,
                          negative_mark_value: String(ex.negative_mark_value),
                          shuffle_questions: ex.shuffle_questions,
                          shuffle_options: ex.shuffle_options,
                          result_policy: ex.result_policy,
                          live_start_at: toDatetimeLocal(ex.live_start_at),
                          live_end_at: toDatetimeLocal(ex.live_end_at),
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-[#0F3D6E] text-xs font-bold"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      সেটিংস এডিট
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedExamId(isExpanded ? null : ex.id)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      প্রশ্ন ({qList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateExam(ex.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      ডুপ্লিকেট
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(ex)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                    >
                      {ex.is_published ? "হাইড" : "পাবলিশ"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteExam(ex)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ডিলিট
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setAddingQExamId(ex.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#38B6FF] text-white text-xs font-bold"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        নতুন প্রশ্ন যোগ
                      </button>
                    </div>
                    {qList.map((q, idx) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl p-3 text-xs"
                      >
                        <span className="truncate font-semibold">
                          {idx + 1}. {q.question_text} (উত্তর: {q.correct_option})
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingQ(q)}
                            className="px-2.5 py-1 rounded bg-white border border-slate-200 font-bold text-[#0284C7]"
                          >
                            এডিট
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteQuestion(q.id)}
                            className="px-2 py-1 rounded bg-red-50 border border-red-200 font-bold text-red-700"
                          >
                            ডিলিট
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Exam Settings Modal */}
      {editingExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={saveExamEdit}
            className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-3 shadow-2xl my-8"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">
              এক্সাম সেটিংস এডিট
            </h3>
            <input
              required
              value={editingExam.title}
              onChange={(e) =>
                setEditingExam({ ...editingExam, title: e.target.value })
              }
              placeholder="এক্সামের নাম"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={editingExam.is_free_exam ? "free" : "course"}
                onChange={(e) =>
                  setEditingExam({
                    ...editingExam,
                    is_free_exam: e.target.value === "free",
                  })
                }
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="free">ফ্রি এক্সাম</option>
                <option value="course">কোর্স এক্সাম</option>
              </select>
              <select
                value={editingExam.unit_id}
                onChange={(e) =>
                  setEditingExam({
                    ...editingExam,
                    unit_id: e.target.value,
                  })
                }
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="">ইউনিট বাছাই (ঐচ্ছিক)</option>
                {units.map((u) => (
                  <option key={u.id} value={String(u.id)}>
                    {u.name}
                  </option>
                ))}
              </select>
              {!editingExam.is_free_exam && (
                <div className="col-span-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-600">
                      কোর্স নির্বাচন (একাধিক সিলেক্ট করা যাবে)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingExam({
                          ...editingExam,
                          course_ids:
                            editingExam.course_ids.length === courses.length
                              ? []
                              : courses.map((c) => c.id),
                        })
                      }
                      className="text-[10px] font-bold text-[#0284C7] hover:underline"
                    >
                      {editingExam.course_ids.length === courses.length
                        ? "সব আনচেক"
                        : "সব সিলেক্ট"}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-sky-50/40 p-2.5 max-h-32 overflow-y-auto">
                    {courses.map((c) => {
                      const checked = editingExam.course_ids.includes(c.id);
                      return (
                        <label
                          key={c.id}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                            checked
                              ? "bg-white border-[#38B6FF] text-[#0F3D6E]"
                              : "bg-white/70 border-slate-200 text-slate-600"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setEditingExam({
                                ...editingExam,
                                course_ids: toggleCourseSelection(
                                  editingExam.course_ids,
                                  c.id
                                ),
                              })
                            }
                          />
                          <span className="truncate">{c.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
              <div>
                <label className="text-[11px] font-bold text-slate-500">
                  লাইভ শুরু (BDT)
                </label>
                <input
                  type="datetime-local"
                  value={editingExam.live_start_at}
                  onChange={(e) =>
                    setEditingExam({
                      ...editingExam,
                      live_start_at: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 flex items-center justify-between">
                  <span>লাইভ শেষ (BDT)</span>
                  {(editingExam.live_start_at || editingExam.live_end_at) && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingExam({
                          ...editingExam,
                          live_start_at: "",
                          live_end_at: "",
                        })
                      }
                      className="text-[10px] text-red-600 hover:underline"
                    >
                      সময় মুছুন
                    </button>
                  )}
                </label>
                <input
                  type="datetime-local"
                  value={editingExam.live_end_at}
                  onChange={(e) =>
                    setEditingExam({
                      ...editingExam,
                      live_end_at: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500">
                  সময় (মিনিট)
                </label>
                <input
                  type="number"
                  min={1}
                  value={editingExam.duration_minutes}
                  onChange={(e) =>
                    setEditingExam({
                      ...editingExam,
                      duration_minutes: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-500">
                    প্রতি প্রশ্নের মান (যেমন: 1.125)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.001"
                    value={editingExam.marks_per_question}
                    onChange={(e) =>
                      setEditingExam({
                        ...editingExam,
                        marks_per_question: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500">
                    নেগেটিভ মার্ক
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={editingExam.negative_mark_value}
                    onChange={(e) =>
                      setEditingExam({
                        ...editingExam,
                        negative_mark_value: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500">
                সমাধান প্রকাশের সময়
              </label>
              <select
                value={editingExam.result_policy}
                onChange={(e) =>
                  setEditingExam({
                    ...editingExam,
                    result_policy: e.target.value,
                  })
                }
                className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="IMMEDIATE_AFTER_END">লাইভ শেষ হওয়ার পরে</option>
                <option value="IMMEDIATE_ON_SUBMIT">সাবমিটের সাথে সাথে</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <label className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={editingExam.negative_marking_enabled}
                  onChange={(e) =>
                    setEditingExam({
                      ...editingExam,
                      negative_marking_enabled: e.target.checked,
                    })
                  }
                />
                নেগেটিভ মার্কিং
              </label>
              <label className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={editingExam.shuffle_questions}
                  onChange={(e) =>
                    setEditingExam({
                      ...editingExam,
                      shuffle_questions: e.target.checked,
                    })
                  }
                />
                প্রশ্ন শাফল
              </label>
              <label className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={editingExam.shuffle_options}
                  onChange={(e) =>
                    setEditingExam({
                      ...editingExam,
                      shuffle_options: e.target.checked,
                    })
                  }
                />
                অপশন শাফল
              </label>
            </div>
            <textarea
              rows={2}
              value={editingExam.instructions}
              onChange={(e) =>
                setEditingExam({
                  ...editingExam,
                  instructions: e.target.value,
                })
              }
              placeholder="নির্দেশনা ও সিলেবাস"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold disabled:opacity-60"
              >
                {savingEdit ? "সেভ হচ্ছে..." : "সেভ করুন"}
              </button>
            </div>
          </form>
        </div>
      )}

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

      {/* Add New Question Modal */}
      {addingQExamId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={addQuestionToExam}
            className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">
              নতুন প্রশ্ন যোগ করুন
            </h3>
            <textarea
              rows={2}
              required
              value={newQ.question_text}
              onChange={(e) =>
                setNewQ({ ...newQ, question_text: e.target.value })
              }
              placeholder="প্রশ্ন লিখুন"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={newQ.option_a}
                onChange={(e) => setNewQ({ ...newQ, option_a: e.target.value })}
                placeholder="অপশন ক"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                required
                value={newQ.option_b}
                onChange={(e) => setNewQ({ ...newQ, option_b: e.target.value })}
                placeholder="অপশন খ"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                required
                value={newQ.option_c}
                onChange={(e) => setNewQ({ ...newQ, option_c: e.target.value })}
                placeholder="অপশন গ"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                required
                value={newQ.option_d}
                onChange={(e) => setNewQ({ ...newQ, option_d: e.target.value })}
                placeholder="অপশন ঘ"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newQ.correct_option}
                onChange={(e) =>
                  setNewQ({ ...newQ, correct_option: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                <option value="A">সঠিক: ক (A)</option>
                <option value="B">সঠিক: খ (B)</option>
                <option value="C">সঠিক: গ (C)</option>
                <option value="D">সঠিক: ঘ (D)</option>
              </select>
              <input
                value={newQ.tag}
                onChange={(e) => setNewQ({ ...newQ, tag: e.target.value })}
                placeholder="ট্যাগ (★ JU D)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={newQ.explanation}
              onChange={(e) =>
                setNewQ({ ...newQ, explanation: e.target.value })
              }
              placeholder="ব্যাখ্যা"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddingQExamId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                যোগ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
