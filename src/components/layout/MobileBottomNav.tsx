"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, Home, User } from "lucide-react";

export function MobileBottomNav({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathname = usePathname();

  // Hide bottom bar inside active exam runner so students aren't distracted
  if (pathname?.startsWith("/exam/")) return null;

  const items = [
    { href: "/", label: "হোম", icon: Home, match: pathname === "/" },
    {
      href: "/courses",
      label: "কোর্স",
      icon: BookOpen,
      match: pathname?.startsWith("/courses"),
    },
    {
      href: "/free-exams",
      label: "এক্সাম",
      icon: ClipboardCheck,
      match: pathname?.startsWith("/free-exams") || pathname?.startsWith("/results"),
    },
    {
      href: isLoggedIn ? "/dashboard" : "/login",
      label: "প্রোফাইল",
      icon: User,
      match:
        pathname?.startsWith("/dashboard") ||
        pathname?.startsWith("/profile") ||
        pathname?.startsWith("/login"),
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-sky-100 shadow-[0_-4px_20px_rgba(15,61,110,0.08)]">
      <div className="grid grid-cols-4 h-full">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors ${
                item.match
                  ? "text-[#0284C7] bg-sky-50/70"
                  : "text-slate-600 hover:text-[#0F3D6E]"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  item.match ? "text-[#38B6FF]" : "text-slate-500"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
