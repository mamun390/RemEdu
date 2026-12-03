import Link from "next/link";
import { MessageCircle, Send, Share2, Youtube } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/data";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";

export function SiteFooter({ settings }: { settings: PublicSiteSettings }) {
  const waPrimary = normalizeWhatsappNumber(settings.whatsapp_primary);
  const waBackup = normalizeWhatsappNumber(settings.whatsapp_backup);

  return (
    <footer className="bg-[#0A2540] text-slate-200 border-t border-sky-900/50 pb-20 md:pb-8 relative overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/ju-monuments.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-4xl max-h-72 object-contain object-bottom opacity-10"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.logo_url || "/logo.png"}
                alt={settings.site_name}
                className="h-8 w-auto object-contain"
              />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{settings.site_name}</h3>
              <p className="text-xs font-semibold text-[#38B6FF]">
                {settings.tagline}
              </p>
            </div>
          </div>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            জাহাঙ্গীরনগর বিশ্ববিদ্যালয় A এবং D ইউনিট ভর্তি প্রস্তুতি | জাবি বেইসড
            লজিক্যাল এক্সামের সাথে সেরা ক্লাস এবং হাই-ইয়েল্ড নোটস; জাহাঙ্গীরনগর
            বিশ্ববিদ্যালয়ের প্রশ্নের কমন উপযোগী হয়ে চান্সপ্রাপ্তির জন্য নিজেকে তৈরির
            প্ল্যাটফর্ম, RemEdu - Dreamers of JU।
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <a
              href={`https://wa.me/${waPrimary}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366]/15 text-[#4ADE80] border border-[#25D366]/30 text-xs font-semibold hover:bg-[#25D366]/25 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp: 0{waPrimary.replace(/^880/, "")}
            </a>
            <a
              href={settings.telegram_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#38B6FF]/15 text-[#38B6FF] border border-[#38B6FF]/30 text-xs font-semibold hover:bg-[#38B6FF]/25 transition-colors"
            >
              <Send className="h-4 w-4" />
              JU A &amp; D Telegram
            </a>
            <a
              href={settings.facebook_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 text-white border border-white/15 text-xs font-semibold hover:bg-white/20 transition-colors"
            >
              <Share2 className="h-4 w-4" />
              Facebook পেজ
            </a>
            <a
              href={settings.youtube_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 text-red-300 border border-red-500/30 text-xs font-semibold hover:bg-red-500/25 transition-colors"
            >
              <Youtube className="h-4 w-4" />
              YouTube চ্যানেল
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3">নেভিগেশন</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              <Link href="/" className="hover:text-[#38B6FF]">
                হোম
              </Link>
            </li>
            <li>
              <Link href="/courses" className="hover:text-[#38B6FF]">
                কোর্সসমূহ
              </Link>
            </li>
            <li>
              <Link href="/free-exams" className="hover:text-[#38B6FF]">
                ফ্রি এক্সাম
              </Link>
            </li>
            <li>
              <Link href="/results" className="hover:text-[#38B6FF]">
                আমার রেজাল্ট
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-[#38B6FF]">
                স্টুডেন্ট ড্যাশবোর্ড
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-3">যোগাযোগ ও সাপোর্ট</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              প্রাইমারি WhatsApp:{" "}
              <a
                href={`https://wa.me/${waPrimary}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#38B6FF] hover:underline"
              >
                0{waPrimary.replace(/^880/, "")}
              </a>
            </li>
            <li>
              ব্যাকআপ নম্বর:{" "}
              <a
                href={`https://wa.me/${waBackup}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#38B6FF] hover:underline"
              >
                0{waBackup.replace(/^880/, "")}
              </a>
            </li>
            <li>
              <a
                href={settings.telegram_url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#38B6FF]"
              >
                টেলিগ্রাম গ্রুপ: t.me/juaandd
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 pt-5 px-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {settings.tagline}. সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}
