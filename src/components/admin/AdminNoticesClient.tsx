"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface NoticeRow {
  id: string;
  title: string;
  body: string | null;
  is_banner: boolean;
  is_active: boolean;
}

export function AdminNoticesClient({ notices }: { notices: NoticeRow[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isBanner, setIsBanner] = useState(true);

  const createNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, is_banner: isBanner, is_active: true }),
    });
    if (res.ok) {
      toast.success("নোটিশ প্রকাশিত হয়েছে!");
      setTitle("");
      setBody("");
      router.refresh();
    }
  };

  const toggleNotice = async (n: NoticeRow) => {
    await fetch("/api/admin/notices", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: n.id, is_active: !n.is_active }),
    });
    router.refresh();
  };

  const removeNotice = async (id: string) => {
    await fetch(`/api/admin/notices?id=${id}`, { method: "DELETE" });
    toast.success("মুছে ফেলা হয়েছে");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={createNotice}
        className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3"
      >
        <h2 className="font-bold text-[#0F3D6E]">নতুন নোটিশ / হোমপেজ ব্যানার</h2>
        <input
          required
          placeholder='শিরোনাম (যেমন: "আজ রাত ৯টায় লাইভ এক্সাম")'
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
        <textarea
          rows={2}
          placeholder="বিস্তারিত বার্তা (ঐচ্ছিক)"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <input
            type="checkbox"
            checked={isBanner}
            onChange={(e) => setIsBanner(e.target.checked)}
          />
          সবার উপরে টপ ব্যানার হিসেবে দেখান
        </label>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-sm"
        >
          নোটিশ প্রকাশ করুন
        </button>
      </form>

      <div className="space-y-2.5">
        {notices.map((n) => (
          <div
            key={n.id}
            className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-bold text-sm text-[#0F3D6E]">{n.title}</p>
              {n.body && <p className="text-xs text-slate-500">{n.body}</p>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleNotice(n)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  n.is_active
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-slate-50 border-slate-200 text-slate-500"
                }`}
              >
                {n.is_active ? "চালু" : "বন্ধ"}
              </button>
              <button
                type="button"
                onClick={() => removeNotice(n.id)}
                className="p-1.5 text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
