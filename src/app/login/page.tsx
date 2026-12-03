"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Lock, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";

interface PendingRequestInfo {
  requestCode: string;
  status: string;
  courseTitle: string;
  phone: string;
  whatsappNumber: string;
  whatsappUrl: string;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const reason = searchParams.get("reason");

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingInfo, setPendingInfo] = useState<PendingRequestInfo | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPendingInfo(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.pendingRequest) {
          setPendingInfo(data.pendingRequest);
        }
        toast.error(data.error || "লগইন ব্যর্থ হয়েছে।");
        setLoading(false);
        return;
      }
      toast.success("স্বাগতম!");
      if (data.user?.role === "ADMIN" || data.user?.role === "INSTRUCTOR") {
        router.push(redirectTo === "/dashboard" ? "/admin" : redirectTo);
      } else {
        router.push(redirectTo);
      }
      router.refresh();
    } catch {
      toast.error("সার্ভারে সংযোগ করা যায়নি।");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sky-50/70 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-sky-100 shadow-xl overflow-hidden">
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
            অ্যাপ্রুভড ফোন নম্বর ও পাসওয়ার্ড দিয়ে লগইন করুন
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {reason === "device_limit" && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-semibold text-amber-800">
              অন্য একটি ডিভাইস থেকে লগইন হওয়ায় আপনার আগের সেশন বন্ধ হয়েছে।
            </div>
          )}

          {pendingInfo && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                আপনার রিকোয়েস্ট এখনো পেন্ডিং আছে
              </div>
              <p className="text-xs text-slate-700">
                কোর্স: <strong>{pendingInfo.courseTitle}</strong>
                <br />
                Registration ID:{" "}
                <strong className="text-[#0F3D6E] text-sm">
                  {pendingInfo.requestCode}
                </strong>
              </p>
              <a
                href={pendingInfo.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs shadow-xs"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp ({pendingInfo.whatsappNumber})-এ পেমেন্ট ও ID পাঠান
              </a>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-[#0F3D6E]">
              মোবাইল নম্বর
            </label>
            <div className="relative">
              <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                required
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#38B6FF] text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-[#0F3D6E]">
              পাসওয়ার্ড
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#38B6FF] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-base shadow-sm transition-colors disabled:opacity-60"
          >
            {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
          </button>

          <p className="text-center text-sm text-slate-600 pt-2">
            এখনো কোনো কোর্সে ভর্তি হননি?{" "}
            <Link
              href="/register"
              className="font-bold text-[#0284C7] hover:underline"
            >
              কোর্স রেজিস্ট্রেশন রিকোয়েস্ট করুন
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
