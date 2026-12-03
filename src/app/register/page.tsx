"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [hscYear, setHscYear] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, password, collegeName, hscYear }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "রেজিস্ট্রেশন ব্যর্থ হয়েছে।");
        setLoading(false);
        return;
      }
      toast.success("অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!");
      router.push(redirectTo);
      router.refresh();
    } catch {
      toast.error("নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন।");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sky-50/70 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-sky-100 shadow-xl overflow-hidden">
        <div className="remedu-hero-gradient text-white p-6 text-center space-y-1.5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="RemEdu" className="h-8 w-auto object-contain" />
            </div>
            <span className="text-2xl font-bold">RemEdu</span>
          </Link>
          <p className="text-xs text-sky-100">
            ফ্রি অ্যাকাউন্ট খুলুন — কোর্স ও এক্সামে অংশ নিন
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-3.5">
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
            <p className="text-[11px] text-slate-500">
              কোর্স কিনলে অ্যাডমিন এই নম্বরেই কোর্স এনরোল করে দেবেন।
            </p>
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
            className="w-full py-3.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-base shadow-sm transition-colors disabled:opacity-60 mt-2"
          >
            {loading ? "তৈরি হচ্ছে..." : "রেজিস্টার করুন"}
          </button>

          <p className="text-center text-sm text-slate-600 pt-1">
            ইতোমধ্যে অ্যাকাউন্ট আছে?{" "}
            <Link
              href={`/login?redirect=${encodeURIComponent(redirectTo)}`}
              className="font-bold text-[#0284C7] hover:underline"
            >
              লগইন করুন
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
