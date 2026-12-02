import Link from "next/link";
import { GraduationCap, LogIn, ShieldCheck, User } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { PublicSiteSettings } from "@/lib/data";

interface SiteHeaderProps {
  user: SessionUser | null;
  settings: PublicSiteSettings;
  activeNotice?: { id: string; title: string } | null;
}

export function SiteHeader({ user, settings, activeNotice }: SiteHeaderProps) {
  return (
    <>
      {activeNotice && (
        <div className="bg-[#0F3D6E] text-white text-xs sm:text-sm py-2 px-4 text-center font-medium">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2">
            <span className="inline-block px-2 py-0.5 rounded-full bg-[#38B6FF] text-[#0A2540] font-bold text-[11px]">
              নোটিশ
            </span>
            <span className="line-clamp-1">{activeNotice.title}</span>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#38B6FF] via-[#0284C7] to-[#0F3D6E]" />
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            {settings.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logo_url}
                alt={settings.site_name}
                className="h-9 w-auto object-contain rounded-lg"
              />
            ) : (
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#38B6FF] to-[#0F3D6E] flex items-center justify-center text-white shadow-sm">
                <GraduationCap className="h-6 w-6" />
              </div>
            )}
            <div className="leading-tight">
              <span className="text-xl font-bold text-[#0F3D6E] tracking-tight block">
                {settings.site_name}
              </span>
              <span className="text-[11px] font-medium text-[#0284C7] hidden sm:block">
                Dreamers of JU
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-[15px] font-semibold text-slate-700">
            <Link href="/" className="hover:text-[#0284C7] transition-colors">
              হোম
            </Link>
            <Link href="/courses" className="hover:text-[#0284C7] transition-colors">
              কোর্সসমূহ
            </Link>
            <Link href="/free-exams" className="hover:text-[#0284C7] transition-colors">
              ফ্রি এক্সাম
            </Link>
            <Link href="/results" className="hover:text-[#0284C7] transition-colors">
              আমার রেজাল্ট
            </Link>
            {user && (user.role === "ADMIN" || user.role === "INSTRUCTOR") && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-50 text-[#0F3D6E] border border-sky-200 hover:bg-sky-100 transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-[#38B6FF]" />
                অ্যাডমিন
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#38B6FF] hover:bg-[#0284C7] text-white font-semibold text-sm shadow-sm transition-colors"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F3D6E] hover:bg-[#0284C7] text-white font-semibold text-sm shadow-sm transition-colors"
              >
                <LogIn className="h-4 w-4" />
                লগইন
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
