"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Trash2 } from "lucide-react";
import { toast } from "sonner";

export interface AdminStudyLogItem {
  id: string;
  student_label?: string;
  course_title: string;
  subject_id: string | null;
  subject_name: string | null;
  chapter_id: string | null;
  chapter_name: string | null;
  topic_name: string;
  summary_paragraph: string;
  study_date: string;
}

export function AdminStudyLogsList({
  logs,
  emptyText = "কোনো ডেইলি স্টাডি সাবমিশন নেই।",
}: {
  logs: AdminStudyLogItem[];
  emptyText?: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<AdminStudyLogItem | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/study-logs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          topic_name: editing.topic_name,
          summary_paragraph: editing.summary_paragraph,
          study_date: editing.study_date,
        }),
      });
      if (res.ok) {
        toast.success("স্টাডি সাবমিশন আপডেট হয়েছে!");
        setEditing(null);
        router.refresh();
      } else {
        toast.error("আপডেট করা যায়নি।");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("আপনি কি এই স্টাডি সাবমিশনটি মুছে ফেলতে চান?")) return;
    const res = await fetch(`/api/admin/study-logs?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("মুছে ফেলা হয়েছে!");
      router.refresh();
    } else {
      toast.error("মুছে ফেলা যায়নি।");
    }
  };

  if (logs.length === 0) {
    return <p className="text-xs text-slate-500">{emptyText}</p>;
  }

  return (
    <div className="space-y-2.5">
      {logs.map((log) => (
        <div
          key={log.id}
          className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 space-y-1.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#0F3D6E]">
              {log.student_label ? `${log.student_label} · ` : ""}
              <span className="text-[#0284C7]">{log.course_title}</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">
                {new Date(log.study_date).toLocaleDateString("bn-BD")}
              </span>
              <button
                type="button"
                onClick={() => setEditing(log)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-200 font-bold text-[#0284C7] hover:bg-sky-50"
              >
                <Edit3 className="h-3 w-3" />
                এডিট
              </button>
              <button
                type="button"
                onClick={() => handleDelete(log.id)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-50 border border-red-200 font-bold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-3 w-3" />
                ডিলিট
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            {log.subject_name && (
              <span className="px-2 py-0.5 rounded bg-sky-50 text-[#0284C7]">
                {log.subject_name}
              </span>
            )}
            {log.chapter_name && (
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {log.chapter_name}
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
              {log.topic_name}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {log.summary_paragraph}
          </p>
        </div>
      ))}

      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">
              স্টাডি সাবমিশন এডিট
            </h3>
            <div>
              <label className="text-xs font-bold text-slate-600">টপিক</label>
              <input
                required
                value={editing.topic_name}
                onChange={(e) =>
                  setEditing({ ...editing, topic_name: e.target.value })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">তারিখ</label>
              <input
                type="date"
                required
                value={editing.study_date}
                onChange={(e) =>
                  setEditing({ ...editing, study_date: e.target.value })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">বিবরণ</label>
              <textarea
                required
                rows={4}
                value={editing.summary_paragraph}
                onChange={(e) =>
                  setEditing({ ...editing, summary_paragraph: e.target.value })
                }
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                {saving ? "সেভ হচ্ছে..." : "সেভ করুন"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
