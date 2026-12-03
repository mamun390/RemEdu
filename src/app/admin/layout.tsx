import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { getCurrentUser, isStaffRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await getCurrentUser();
  if (!user) {
    redirect("/login?redirect=/admin");
  }
  if (!isStaffRole(user.role)) {
    redirect("/dashboard");
  }

  const isAdmin = user.role === "ADMIN";

  const navLinks = [
    { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard, show: true },
    { href: "/admin/courses", label: "কোর্স ও ক্লাস", icon: BookOpen, show: true },
    { href: "/admin/exams", label: "এক্সাম ও Excel", icon: ClipboardCheck, show: true },
    { href: "/admin/students", label: "স্টুডেন্ট ও এনরোল", icon: Users, show: isAdmin },
    { href: "/admin/notices", label: "নোটিশ", icon: Bell, show: isAdmin },
    { href: "/admin/settings", label: "সেটিংস", icon: Settings, show: isAdmin },
  ].filter((l) => l.show);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-[#0F3D6E] text-white sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2.5 font-bold">
              <div className="bg-white rounded-xl px-2 py-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="RemEdu" className="h-7 w-auto object-contain" />
              </div>
              <span>RemEdu CMS</span>
            </Link>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold text-sky-200">
              {isAdmin ? "Admin" : "Instructor"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
            >
              সাইট দেখুন
            </Link>
            <LogoutButton />
          </div>
        </div>

        {/* Mobile-friendly horizontal scrollable nav */}
        <div className="bg-[#0A2540] border-t border-white/10">
          <nav className="max-w-7xl mx-auto px-4 flex items-center gap-1 overflow-x-auto py-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-sky-100 hover:bg-white/10 hover:text-white whitespace-nowrap transition-colors"
                >
                  <Icon className="h-4 w-4 text-[#38B6FF]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
