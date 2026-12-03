"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { PublicSiteSettings } from "@/lib/data";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: PublicSiteSettings;
}) {
  const router = useRouter();
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("সেটিংস সংরক্ষণ করা হয়েছে!");
        router.refresh();
      } else {
        toast.error("সেটিংস সেভ করা যায়নি।");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl bg-white border border-sky-100 p-6 max-w-2xl space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-[#0F3D6E]">সাইটের নাম</label>
          <input
            value={form.site_name}
            onChange={(e) => setForm({ ...form, site_name: e.target.value })}
            className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#0F3D6E]">ফুটার ট্যাগলাইন</label>
          <input
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#0F3D6E]">
            প্রাইমারি WhatsApp নম্বর
          </label>
          <input
            value={form.whatsapp_primary}
            onChange={(e) =>
              setForm({ ...form, whatsapp_primary: e.target.value })
            }
            className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#0F3D6E]">
            ব্যাকআপ WhatsApp নম্বর
          </label>
          <input
            value={form.whatsapp_backup}
            onChange={(e) =>
              setForm({ ...form, whatsapp_backup: e.target.value })
            }
            className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#0F3D6E]">Telegram গ্রুপ</label>
          <input
            value={form.telegram_url}
            onChange={(e) => setForm({ ...form, telegram_url: e.target.value })}
            className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#0F3D6E]">Facebook পেজ</label>
          <input
            value={form.facebook_url}
            onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
            className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#0F3D6E]">YouTube চ্যানেল</label>
          <input
            value={form.youtube_url}
            onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
            className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-[#0F3D6E]">
          লোগো ইমেজ URL (ঐচ্ছিক PNG/SVG)
        </label>
        <input
          placeholder="https://..."
          value={form.logo_url || ""}
          onChange={(e) => setForm({ ...form, logo_url: e.target.value || null })}
          className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
        />
      </div>

      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-sky-50 border border-sky-100 text-xs font-bold text-[#0F3D6E]">
        <input
          type="checkbox"
          checked={form.enforce_single_device}
          onChange={(e) =>
            setForm({ ...form, enforce_single_device: e.target.checked })
          }
        />
        এক ডিভাইসে লগইন সীমা চালু করুন (একই সাথে ২ ডিভাইস থেকে পেইড অ্যাকাউন্ট শেয়ার ঠেকাতে)
      </label>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm"
      >
        {saving ? "সেভ হচ্ছে..." : "সেটিংস সেভ করুন"}
      </button>
    </form>
  );
}
