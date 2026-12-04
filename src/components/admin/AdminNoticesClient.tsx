"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Image as ImageIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface NoticeRow {
  id: string;
  title: string;
  body: string | null;
  is_banner: boolean;
  is_active: boolean;
}

interface PhotocardRow {
  id: string;
  title: string;
  subtitle: string | null;
  tag: string;
  image_url: string | null;
  link_url: string | null;
  is_active: boolean;
}

export function AdminNoticesClient({
  notices,
  photocards,
}: {
  notices: NoticeRow[];
  photocards: PhotocardRow[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isBanner, setIsBanner] = useState(true);

  const [pcTitle, setPcTitle] = useState("");
  const [pcSubtitle, setPcSubtitle] = useState("");
  const [pcTag, setPcTag] = useState("ডেইলি ফটোকার্ড");
  const [pcImageUrl, setPcImageUrl] = useState("");
  const [pcLinkUrl, setPcLinkUrl] = useState("/free-exams");
  const [editingNotice, setEditingNotice] = useState<NoticeRow | null>(null);
  const [editingPhotocard, setEditingPhotocard] = useState<PhotocardRow | null>(
    null
  );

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

  const createPhotocard = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/photocards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: pcTitle,
        subtitle: pcSubtitle,
        tag: pcTag,
        image_url: pcImageUrl || null,
        link_url: pcLinkUrl || "/free-exams",
      }),
    });
    if (res.ok) {
      toast.success("ডেইলি ফটোকার্ড যুক্ত হয়েছে!");
      setPcTitle("");
      setPcSubtitle("");
      setPcImageUrl("");
      router.refresh();
    } else {
      toast.error("যুক্ত করা যায়নি।");
    }
  };

  const togglePhotocard = async (p: PhotocardRow) => {
    await fetch("/api/admin/photocards", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, is_active: !p.is_active }),
    });
    router.refresh();
  };

  const removePhotocard = async (id: string) => {
    await fetch(`/api/admin/photocards?id=${id}`, { method: "DELETE" });
    toast.success("ফটোকার্ড মুছে ফেলা হয়েছে");
    router.refresh();
  };

  const saveNoticeEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNotice) return;
    const res = await fetch("/api/admin/notices", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingNotice),
    });
    if (res.ok) {
      toast.success("নোটিশ আপডেট হয়েছে!");
      setEditingNotice(null);
      router.refresh();
    } else {
      toast.error("আপডেট করা যায়নি।");
    }
  };

  const savePhotocardEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhotocard) return;
    const res = await fetch("/api/admin/photocards", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingPhotocard),
    });
    if (res.ok) {
      toast.success("ফটোকার্ড আপডেট হয়েছে!");
      setEditingPhotocard(null);
      router.refresh();
    } else {
      toast.error("আপডেট করা যায়নি।");
    }
  };

  return (
    <div className="space-y-10">
      {/* Notices Section */}
      <div className="space-y-4">
        <form
          onSubmit={createNotice}
          className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3"
        >
          <h2 className="font-bold text-[#0F3D6E]">
            নতুন নোটিশ / হোমপেজ ব্যানার
          </h2>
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
                  onClick={() => setEditingNotice(n)}
                  className="p-1.5 text-[#0284C7] hover:bg-sky-50 rounded-lg"
                  title="এডিট"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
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

      {/* Daily Photocards Section */}
      <div className="space-y-4">
        <form
          onSubmit={createPhotocard}
          className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5 space-y-3"
        >
          <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-[#0284C7]" />
            হোমপেজ ডেইলি ফটোকার্ড স্লাইডার যোগ করুন
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="ফটোকার্ড শিরোনাম *"
              value={pcTitle}
              onChange={(e) => setPcTitle(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            />
            <input
              placeholder="ট্যাগ (যেমন: ★ ডেইলি বায়োলজি)"
              value={pcTag}
              onChange={(e) => setPcTag(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            />
            <input
              placeholder="ফটোকার্ড ইমেজ URL (ঐচ্ছিক)"
              value={pcImageUrl}
              onChange={(e) => setPcImageUrl(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            />
            <input
              placeholder="লিঙ্ক (যেমন: /free-exams বা /courses)"
              value={pcLinkUrl}
              onChange={(e) => setPcLinkUrl(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="ফটোকার্ড বিবরণ (ইমেজ না দিলে সুন্দর কার্ড হিসেবে দেখাবে)"
            value={pcSubtitle}
            onChange={(e) => setPcSubtitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#0F3D6E] text-white font-bold text-sm"
          >
            ফটোকার্ড যোগ করুন
          </button>
        </form>

        <div className="space-y-2.5">
          {photocards.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3"
            >
              <div>
                <span className="text-[11px] font-bold text-[#0284C7]">
                  {p.tag}
                </span>
                <p className="font-bold text-sm text-[#0F3D6E]">{p.title}</p>
                {p.subtitle && (
                  <p className="text-xs text-slate-500">{p.subtitle}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingPhotocard(p)}
                  className="p-1.5 text-[#0284C7] hover:bg-sky-50 rounded-lg"
                  title="এডিট"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => togglePhotocard(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    p.is_active
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-slate-50 border-slate-200 text-slate-500"
                  }`}
                >
                  {p.is_active ? "চালু" : "বন্ধ"}
                </button>
                <button
                  type="button"
                  onClick={() => removePhotocard(p.id)}
                  className="p-1.5 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Notice Modal */}
      {editingNotice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveNoticeEdit}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">নোটিশ এডিট</h3>
            <input
              required
              value={editingNotice.title}
              onChange={(e) =>
                setEditingNotice({ ...editingNotice, title: e.target.value })
              }
              placeholder="শিরোনাম"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={3}
              value={editingNotice.body || ""}
              onChange={(e) =>
                setEditingNotice({
                  ...editingNotice,
                  body: e.target.value || null,
                })
              }
              placeholder="বিস্তারিত বার্তা"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={editingNotice.is_banner}
                onChange={(e) =>
                  setEditingNotice({
                    ...editingNotice,
                    is_banner: e.target.checked,
                  })
                }
              />
              টপ ব্যানার হিসেবে দেখান
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingNotice(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Photocard Modal */}
      {editingPhotocard && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={savePhotocardEdit}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">ফটোকার্ড এডিট</h3>
            <input
              required
              value={editingPhotocard.title}
              onChange={(e) =>
                setEditingPhotocard({
                  ...editingPhotocard,
                  title: e.target.value,
                })
              }
              placeholder="ফটোকার্ড শিরোনাম"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={editingPhotocard.tag}
              onChange={(e) =>
                setEditingPhotocard({
                  ...editingPhotocard,
                  tag: e.target.value,
                })
              }
              placeholder="ট্যাগ"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={editingPhotocard.image_url || ""}
              onChange={(e) =>
                setEditingPhotocard({
                  ...editingPhotocard,
                  image_url: e.target.value || null,
                })
              }
              placeholder="ইমেজ URL"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={editingPhotocard.link_url || ""}
              onChange={(e) =>
                setEditingPhotocard({
                  ...editingPhotocard,
                  link_url: e.target.value || null,
                })
              }
              placeholder="লিঙ্ক URL"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              rows={2}
              value={editingPhotocard.subtitle || ""}
              onChange={(e) =>
                setEditingPhotocard({
                  ...editingPhotocard,
                  subtitle: e.target.value || null,
                })
              }
              placeholder="বিবরণ"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPhotocard(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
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
