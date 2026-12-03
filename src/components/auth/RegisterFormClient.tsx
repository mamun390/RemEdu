"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";

export interface RegisterCourseOption {
  id: string;
  title: string;
  fee_bdt: number;
  is_free: boolean;
}

interface Props {
  courses: RegisterCourseOption[];
  preselectedCourseId?: string;
  whatsappDisplay: string;
}

interface SubmittedReceipt {
  requestCode: string;
  courseTitle: string;
  feeBdt: number;
  isFree: boolean;
  phone: string;
  whatsappNumber: string;
  whatsappUrl: string;
}

export function RegisterFormClient({
  courses,
  preselectedCourseId,
  whatsappDisplay,
}: Props) {
  const [courseId, setCourseId] = useState<string>(
    preselectedCourseId && courses.some((c) => c.id === preselectedCourseId)
      ? preselectedCourseId
      : courses[0]?.id ?? ""
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [hscYear, setHscYear] = useState("");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedCourse = courses.find((c) => c.id === courseId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) {
      toast.error("অনুগ্রহ করে একটি কোর্স নির্বাচন করুন।");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          password,
          courseId,
          collegeName,
          hscYear,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "রিকোয়েস্ট পাঠানো যায়নি।");
        setLoading(false);
        return;
      }
      toast.success("রেজিস্ট্রেশন রিকোয়েস্ট জমা হয়েছে!");
      setReceipt(data);
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  const copyId = async () => {
    if (!receipt) return;
    await navigator.clipboard.writeText(receipt.requestCode);
    setCopied(true);
    toast.success("ID নম্বর কপি হয়েছে!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-sky-50/70 flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-sky-100 shadow-xl overflow-hidden">
        <div className="remedu-hero-gradient text-white p-6 text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="RemEdu"
                className="h-8 w-auto object-contain"
              />
            </div>
            <span className="text-2xl font-bold">RemEdu</span>
          </Link>
          <p className="text-xs text-sky-100">
            কোর্স নির্বাচন করে রেজিস্ট্রেশন রিকোয়েস্ট পাঠান
          </p>
        </div>

        {receipt ? (
          <div className="p-6 sm:p-8 space-y-5 text-center">
            <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-bold text-[#0F3D6E]">
                রেজিস্ট্রেশন রিকোয়েস্ট জমা হয়েছে!
              </h2>
              <p className="text-sm text-slate-600">
                কোর্স: <strong>{receipt.courseTitle}</strong> (
                {receipt.isFree ? "ফ্রি" : `৳${receipt.feeBdt}`})
              </p>
            </div>

            <div className="rounded-2xl bg-sky-50 border-2 border-[#38B6FF] p-4 space-y-2">
              <p className="text-xs font-bold text-[#0284C7] uppercase">
                আপনার Registration Request ID
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-wider text-[#0F3D6E]">
                  {receipt.requestCode}
                </span>
                <button
                  type="button"
                  onClick={copyId}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-xs font-bold text-[#0F3D6E] hover:bg-sky-100"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "কপিড" : "কপি"}
                </button>
              </div>
              <p className="text-xs text-slate-600">
                ফোন: <strong>{receipt.phone}</strong>
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 leading-relaxed text-left space-y-1.5">
              <p className="font-bold text-[#0F3D6E]">পরবর্তী ধাপ:</p>
              <p>
                ১. নিচের বাটনে ক্লিক করে WhatsApp (<strong>{receipt.whatsappNumber}</strong>)-এ আপনার{" "}
                <strong>ID নম্বর ({receipt.requestCode})</strong> পাঠান এবং পেমেন্ট সম্পন্ন করুন।
              </p>
              <p>
                ২. অ্যাডমিন আপনার ID ও পেমেন্ট মিলিয়ে <strong>Approve</strong> করার সাথে সাথে আপনি লগইন করে কোর্স ও সব ফিচার ব্যবহার করতে পারবেন।
              </p>
            </div>

            <a
              href={receipt.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm sm:text-base shadow-md transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              WhatsApp-এ ID ও পেমেন্ট পাঠান
            </a>

            <Link
              href="/login"
              className="block text-sm font-bold text-[#0284C7] hover:underline"
            >
              অ্যাপ্রুভ হওয়ার পর এখানে লগইন করুন →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
            {courses.length === 0 ? (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center text-sm font-semibold text-amber-800">
                এই মুহূর্তে কোনো কোর্স রেজিস্ট্রেশনের জন্য উন্মুক্ত নেই। অনুগ্রহ করে WhatsApp ({whatsappDisplay})-এ যোগাযোগ করুন।
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-[#0F3D6E]">
                    কোন কোর্সে ভর্তি হতে চান? *
                  </label>
                  <select
                    required
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border-2 border-sky-200 bg-sky-50/50 focus:outline-none focus:border-[#38B6FF] text-sm font-bold text-[#0F3D6E]"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} — {c.is_free ? "ফ্রি" : `৳${c.fee_bdt}`}
                      </option>
                    ))}
                  </select>
                  {selectedCourse && (
                    <p className="text-[11px] text-slate-500">
                      রেজিস্ট্রেশনের পর একটি ID নম্বর পাবেন — সেটি দিয়ে WhatsApp ({whatsappDisplay})-এ পেমেন্ট কনফার্ম করতে হবে।
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-bold text-[#0F3D6E]">
                    আপনার নাম *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: তানভীর আহমেদ"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#38B6FF] text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-bold text-[#0F3D6E]">
                    মোবাইল নম্বর *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="01XXXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#38B6FF] text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-bold text-[#0F3D6E]">
                    পাসওয়ার্ড *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#38B6FF] text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">
                      কলেজ (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      placeholder="নটর ডেম কলেজ"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#38B6FF] text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600">
                      HSC সাল (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      placeholder="2026"
                      value={hscYear}
                      onChange={(e) => setHscYear(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#38B6FF] text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-base shadow-sm transition-colors disabled:opacity-60"
                >
                  {loading
                    ? "রিকোয়েস্ট পাঠানো হচ্ছে..."
                    : "রেজিস্ট্রেশন রিকোয়েস্ট পাঠান"}
                </button>
              </>
            )}

            <p className="text-center text-sm text-slate-600 pt-1">
              ইতোমধ্যে অ্যাপ্রুভড অ্যাকাউন্ট আছে?{" "}
              <Link
                href="/login"
                className="font-bold text-[#0284C7] hover:underline"
              >
                লগইন করুন
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
